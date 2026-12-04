import base64
from io import BytesIO
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import deploy
from deployment import remote


CONFIG = {
    "domain": "prereg.example.org", "host": "2001:db8::1", "port": 22, "user": "deploy",
    "acme_email": "host@example.org", "operator": "Research & teaching", "privacy_email": "dpo@example.org",
    "privacy_details": "The notice escapes <script> and other markup.",
}
RIGHTS = {
    "source_sha256": deploy.SOURCE_SHA256, "rights_holder": "Test fixture",
    "license_or_permission": "Fixture", "evidence_reference": "Test fixture",
    "public_notice": "Fixture attribution & <note>", "public_redistribution": True,
}


class DeploymentTests(unittest.TestCase):
    def test_domain_and_ssh_inputs_are_validated(self):
        deploy.check_config(CONFIG)
        for key, value in (("domain", "bad.example\nimport other"), ("domain", "a..example.org"),
                           ("host", "-oProxyCommand"), ("user", "root"), ("port", False),
                           ("acme_email", "address@sample.org # proxy")):
            with self.subTest(key=key), self.assertRaises(ValueError):
                deploy.check_config({**CONFIG, key: value})
        caddy = deploy.render_caddy(CONFIG)
        self.assertIn("prereg.example.org {", caddy)
        self.assertIn("https://acme-v02.api.letsencrypt.org/directory", caddy)
        self.assertIn("connect-src 'none'", caddy)
        self.assertNotIn("reverse_proxy", caddy)
        self.assertNotIn("<script>", deploy.privacy_page(CONFIG))

    def test_public_release_requires_confirmed_rights_for_exact_revision(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "rights.json"
            with self.assertRaises(ValueError):
                deploy.confirmed_rights(path)
            for record in ({**RIGHTS, "source_sha256": "wrong"}, {**RIGHTS, "public_redistribution": False},
                           {**RIGHTS, "public_notice": ""}):
                path.write_text(json.dumps(record), encoding="utf-8")
                with self.assertRaises(ValueError):
                    deploy.confirmed_rights(path)
            path.write_text(json.dumps(RIGHTS), encoding="utf-8")
            self.assertEqual(deploy.confirmed_rights(path), RIGHTS)

    @unittest.skipUnless((deploy.ROOT / "src" / "instructions.js").is_file(), "template package unavailable")
    def test_release_bundle_is_static_allowlisted_and_has_attribution(self):
        raw, checksums = deploy.bundle(CONFIG, RIGHTS)
        files = {name: base64.b64decode(blob) for name, blob in json.loads(raw).items()}
        self.assertEqual(set(files), remote.FILES)
        self.assertEqual(checksums, {name: remote.digest(data) for name, data in files.items()})
        self.assertIn(b"const folderMode = false;", files["app.js"])
        self.assertIn(b"const folderMode = false;", files["deviations.js"])
        self.assertIn(b"Fixture attribution &amp; &lt;note&gt;", files["index.html"])
        self.assertIn(b'<script defer src="landing.js"></script>', files["index.html"])
        self.assertIn(b'href="primary.html"', files["index.html"])
        self.assertIn(b'href="deviations.html"', files["index.html"])
        self.assertIn(b'<script defer src="app.js"></script>', files["primary.html"])
        self.assertIn(b'<script defer src="deviations.js"></script>', files["deviations.html"])
        self.assertNotIn(b"<script>", files["privacy.html"])

    @unittest.skipUnless(os.name == "posix" and os.getuid() != 0, "requires a non-root POSIX account")
    def test_remote_release_is_replaced_and_can_be_rolled_back(self):
        def publish(site, files):
            encoded = json.dumps({name: base64.b64encode(value).decode() for name, value in files.items()})
            with patch.object(remote.sys, "stdin", type("Input", (), {"buffer": BytesIO(encoded.encode())})):
                return remote.manage(site, "publish")
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            first = publish(site, {name: b"first" for name in remote.FILES})["current"]
            self.assertEqual((site / "current" / "index.html").read_bytes(), b"first")
            with self.assertRaises(ValueError):
                publish(site, {name: b"private" for name in remote.FILES | {"draft.json"}})
            second = publish(site, {name: b"second" for name in remote.FILES})["current"]
            self.assertNotEqual(first, second)
            with self.assertRaises(ValueError):
                remote.manage(site, "rollback", "not-current")
            self.assertEqual(remote.manage(site, "rollback", second), {"old": second, "current": first})
            self.assertEqual((site / "current" / "app.js").read_bytes(), b"first")

    def test_https_probe_requires_expected_files_policy_and_routes(self):
        content = {name: name.encode() for name in remote.FILES}
        checksums = {name: remote.digest(body) for name, body in content.items()}
        release = remote.release_id(checksums)
        headers = {**deploy.HEADERS, "Content-Security-Policy":
                   "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; "
                   "object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
        calls = []

        def fetch(url, expected_status=200, *, method="GET"):
            calls.append((url, expected_status, method))
            name = url.rsplit("/", 1)[-1]
            if expected_status == 308:
                return b"", {"Location": "https://prereg.example.org/"}
            if name == "release.json":
                return json.dumps({"release": release, "sha256": checksums}).encode(), {}
            return content.get(name or "index.html", b""), headers

        with patch.object(deploy, "get", fetch):
            deploy.verify_site(CONFIG, release, checksums)
            self.assertIn(("https://prereg.example.org/api/projects", 404, "GET"), calls)
            self.assertIn(("https://prereg.example.org/", 405, "POST"), calls)
            headers["Content-Security-Policy"] += "; script-src 'unsafe-inline'"
            with self.assertRaises(ValueError):
                deploy.verify_site(CONFIG, release, checksums)
