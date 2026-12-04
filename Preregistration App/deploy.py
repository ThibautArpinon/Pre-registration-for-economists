#!/usr/bin/env python3
"""Configure, validate and deploy the static edition to a dedicated Linux VPS over SSH."""
import argparse
import base64
import html
import ipaddress
import json
from pathlib import Path
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, build_opener

from build import ROOT, SOURCE_SHA256, build
from deployment.remote import FILES, MAX_BUNDLE, RELEASE, digest, release_id

DIRECTORY = ROOT / "deployment"
CONFIG = DIRECTORY / "config.json"
RIGHTS = ROOT / "template-rights.json"
LABEL = r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
DOMAIN = re.compile(rf"(?:{LABEL}\.)+{LABEL}\Z")
USER = re.compile(r"[a-z_][a-z0-9_-]{0,30}\Z")
EMAIL = re.compile(r"[a-zA-Z0-9_.+%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}\Z")
HEADERS = {
    "Strict-Transport-Security": "max-age=31536000",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cache-Control": "no-store",
}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def log(message):
    print(message, flush=True)


def check_config(config):
    for key in ("domain", "host", "user", "acme_email", "operator", "privacy_email", "privacy_details"):
        value = config.get(key)
        if not isinstance(value, str) or not value.strip() or len(value) > 4000 or any(ord(char) < 32 for char in value):
            raise ValueError(f"Invalid or missing setting: {key}")
    if len(config["domain"]) > 253 or not DOMAIN.fullmatch(config["domain"]) or not config["domain"].split(".")[-1][0].isalpha():
        raise ValueError("Enter a public DNS name (for example prereg.example.org), without https:// or a path.")
    if not USER.fullmatch(config["user"]) or config["user"] == "root":
        raise ValueError("A dedicated non-root deployment user is required.")
    try:
        # A DNS name, SSH name or plain IPv4/IPv6 address is accepted.
        ipaddress.ip_address(config["host"])
    except ValueError:
        if not re.fullmatch(rf"{LABEL}(?:\.{LABEL})*\Z", config["host"]) or len(config["host"]) > 253:
            raise ValueError("Invalid SSH hostname or address.") from None
    if type(config.get("port")) is not int or not 1 <= config["port"] <= 65535:
        raise ValueError("SSH port must be between 1 and 65535.")
    if any(not EMAIL.fullmatch(config[key]) for key in ("acme_email", "privacy_email")):
        raise ValueError("Enter a valid email address.")


def configure():
    existing = json.loads(CONFIG.read_text(encoding="utf-8")) if CONFIG.exists() else {}
    log("[SETUP] Values are saved on this computer. Provide an institutional privacy contact and approved operating details.")
    questions = (
        ("domain", "Public DNS name"), ("host", "VPS SSH hostname or IP address"),
        ("user", "Dedicated SSH deployment user"), ("port", "SSH port"),
        ("acme_email", "Let's Encrypt contact email"), ("operator", "Legal name of the site operator"),
        ("privacy_email", "Public institutional privacy contact email"),
        ("privacy_details", "Approved notice text covering hosting, log retention, applicable legal basis and rights"),
    )
    config = {}
    for key, question in questions:
        default = existing.get(key, 22 if key == "port" else "")
        reply = input(f"[ACTION] {question}" + (f" [{default}]" if default else "") + ": ").strip()
        config[key] = reply or default
    config["domain"] = config["domain"].lower()
    config["host"] = config["host"].lower()
    config["port"] = int(config["port"])
    check_config(config)
    CONFIG.write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    operator_dir = DIRECTORY / "operator"
    operator_dir.mkdir(exist_ok=True)
    caddy = render_caddy(config)
    (operator_dir / "Caddyfile").write_text(caddy, encoding="utf-8")
    (operator_dir / "privacy.html").write_text(privacy_page(config), encoding="utf-8")
    log("[OK] Configuration saved. Review deployment/operator/ and follow deployment/README.md for the first VPS setup.")


def render_caddy(config):
    return ((DIRECTORY / "Caddyfile.template").read_text(encoding="utf-8")
            .replace("@DOMAIN@", config["domain"]).replace("@EMAIL@", config["acme_email"]))


def privacy_page(config):
    operator, email, details = (html.escape(config[key], quote=True)
                                for key in ("operator", "privacy_email", "privacy_details"))
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Privacy and browser storage</title><link rel="stylesheet" href="app.css"></head>
<body><main>
<h1>Privacy and browser storage</h1>
<p>Site operator: {operator}. Privacy contact: <a href="mailto:{email}">{email}</a>.</p>
<p>The editor stores drafts in this browser profile. It does not send draft text to the
VPS or upload it to a registry. Export a draft JSON file before clearing this site's data if
you want to resume your work. Clearing site data removes drafts for this domain from this browser.</p>
<p>The VPS receives ordinary web connection data when you load these pages. External references open
on their respective sites. Files you download or share are managed by you.</p>
<p>{details}</p>
<p><a href="/">Return to the editor</a></p>
</main></body></html>
"""


def confirmed_rights(path=RIGHTS):
    if not path.is_file():
        raise ValueError("Public release requires documented authorization for the adapted template. See TEMPLATE-RIGHTS.md.")
    notice = json.loads(path.read_text(encoding="utf-8"))
    fields = ("rights_holder", "license_or_permission", "evidence_reference", "public_notice")
    if (notice.get("source_sha256") != SOURCE_SHA256 or notice.get("public_redistribution") is not True
            or not all(isinstance(notice.get(key), str) and 0 < len(notice[key].strip()) <= 4000 for key in fields)):
        raise ValueError("Template authorization is incomplete or does not match the source revision. See TEMPLATE-RIGHTS.md.")
    return notice


def bundle(config, rights):
    with tempfile.TemporaryDirectory(prefix="prereg-static-") as folder:
        website = Path(folder)
        build(website=website)
        (website / "privacy.html").write_text(privacy_page(config), encoding="utf-8")
        page = website / "index.html"
        page.write_text(page.read_text(encoding="utf-8").replace(
            "</footer>", '<p class="source-note">' + html.escape(rights["public_notice"]) + "</p></footer>"),
            encoding="utf-8")
        for script_name in ("app.js", "deviations.js"):
            script = website / script_name
            original = script.read_text(encoding="utf-8")
            placeholder = 'const TEMPLATE_REUSE_NOTICE = "";'
            if placeholder not in original:
                raise ValueError(f"The web build is missing its template reuse notice in {script_name}.")
            script.write_text(original.replace(placeholder,
                              "const TEMPLATE_REUSE_NOTICE = " + json.dumps(rights["public_notice"]) + ";",
                              1), encoding="utf-8")
        landing = website / "index.html"
        landing_html = landing.read_text(encoding="utf-8").replace(
            "</footer>", '<p><a href="privacy.html">Privacy and browser storage</a></p>' +
            '<p class="source-note">' + html.escape(rights["public_notice"]) + "</p></footer>")
        landing.write_text(landing_html, encoding="utf-8")
        files = {path.name: path.read_bytes() for path in website.iterdir()}
    if set(files) != FILES:
        raise ValueError("The static build produced unexpected files.")
    page = files["index.html"]
    if (b'<script defer src="landing.js"></script>' not in page or b"<style" in page or
            b"href=\"primary.html\"" not in page or b"href=\"deviations.html\"" not in page or
            b"const folderMode = false;" not in files["app.js"] or
            b"const folderMode = false;" not in files["deviations.js"] or
            b'<script defer src="app.js"></script>' not in files["primary.html"] or
            b'<script defer src="deviations.js"></script>' not in files["deviations.html"] or b"<form" in page):
        raise ValueError("The web build must use external assets and browser-only storage.")
    asset_checksums = {name: digest(raw) for name, raw in files.items()}
    payload = json.dumps({name: base64.b64encode(raw).decode("ascii") for name, raw in files.items()}).encode("ascii")
    if len(payload) > MAX_BUNDLE:
        raise ValueError("The static build exceeds the deployment size limit.")
    return payload, asset_checksums


def local_checks():
    log("[CHECK] Running local Python tests.")
    subprocess.run([sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "test_*.py"], cwd=ROOT, check=True)
    node = shutil.which("node")
    suite = ROOT / "tests" / "protocol.test.cjs"
    if node and suite.is_file():
        build(offline=ROOT / "index.html")
        log("[CHECK] Running the browser-model and export tests.")
        subprocess.run([node, "--test", str(suite)], cwd=ROOT, check=True)
    else:
        log("[INFO] Browser-model tests require Node.js and the full template test suite. Python checks completed.")


def ssh(config, operation, *, payload=b"", expected=""):
    remote = (DIRECTORY / "remote.py").read_text(encoding="utf-8")
    command = shlex.join(["/usr/bin/python3", "-I", "-c", remote, config["domain"], operation, expected])
    result = subprocess.run(
        ["ssh", "-T", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes", "-o", "ForwardAgent=no",
         "-o", "ClearAllForwardings=yes", "-o", "ConnectTimeout=15", "-p", str(config["port"]), "-l",
         config["user"], "--", config["host"], command],
        input=payload, stdout=subprocess.PIPE, check=True, timeout=90,
    )
    return json.loads(result.stdout)


def get(url, expected_status=200, *, method="GET"):
    from urllib.request import Request

    try:
        response = build_opener(NoRedirect()).open(Request(url, method=method), timeout=12)
    except HTTPError as error:
        response = error
    with response:
        if response.code != expected_status:
            raise ValueError(f"{url} returned HTTP {response.code}; expected {expected_status}.")
        content = response.read(MAX_BUNDLE + 1)
        if len(content) > MAX_BUNDLE:
            raise ValueError(f"{url} exceeded the probe size limit.")
        return content, response.headers


def verify_site(config, expected, checksums=None):
    domain = config["domain"]
    root = f"https://{domain}"
    manifest, _ = get(root + "/release.json")
    report = json.loads(manifest)
    if report.get("release") != expected or not RELEASE.fullmatch(expected):
        raise ValueError("The HTTPS site returned a different release.")
    deployed = report["sha256"]
    if set(deployed) != FILES or release_id(deployed) != expected or (checksums is not None and checksums != deployed):
        raise ValueError("The HTTPS release manifest does not match the file checksums.")
    for name in sorted(FILES):
        body, headers = get(root + "/" if name == "index.html" else root + "/" + name)
        if digest(body) != deployed[name]:
            raise ValueError(f"The HTTPS checksum for {name} differs from the release manifest.")
        if name == "index.html":
            csp = headers.get("Content-Security-Policy", "")
            policy = {item.strip() for item in csp.split(";")}
            required = {"default-src 'none'", "script-src 'self'", "style-src 'self'", "connect-src 'none'",
                        "object-src 'none'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'"}
            if (not required.issubset(policy) or "'unsafe" in csp or
                    any(headers.get(key) != value for key, value in HEADERS.items())):
                raise ValueError("Required security headers are missing or differ from the expected policy.")
    _, redirect = get(f"http://{domain}/", 308)
    if redirect.get("Location") != root + "/":
        raise ValueError("The HTTP redirect does not point to this site's HTTPS origin.")
    for path in ("/api/projects", "/serve.py", "/draft.json", "/.git/config", "/app.html", "/secondary.html"):
        get(root + path, 404)
    get(root + "/", 405, method="POST")


def verify_with_retries(config, release, checksums=None):
    for attempt in range(3):
        try:
            verify_site(config, release, checksums)
            return
        except (OSError, ValueError, KeyError) as error:
            if attempt == 2:
                raise
            log(f"[WAIT] HTTPS check {attempt + 1}/3 failed ({error}). Retrying in 5 seconds.")
            time.sleep(5)


def publish(config, yes):
    rights = confirmed_rights()
    local_checks()
    payload, checksums = bundle(config, rights)
    expected = release_id(checksums)
    if not yes and input(f"[ACTION] Publish to https://{config['domain']}/? Type publish to continue: ").strip() != "publish":
        log("[STOPPED] Nothing was uploaded.")
        return
    log(f"[DEPLOY] Sending {len(FILES)} static files over SSH.")
    report = ssh(config, "publish", payload=payload)
    try:
        if report["current"] != expected:
            raise ValueError("VPS release identifier did not match the local bundle.")
        log("[CHECK] Checking public HTTPS, security headers, methods, routes and file checksums.")
        verify_with_retries(config, expected, checksums)
    except (OSError, ValueError, KeyError, KeyboardInterrupt):
        if report.get("old") != report.get("current"):
            restored = ssh(config, "rollback", expected=report["current"])
            log(f"[ROLLBACK] Active release: {restored['current'] or '(none)'}.")
            if restored["current"]:
                verify_with_retries(config, restored["current"])
        raise
    log(f"[OK] Published and verified https://{config['domain']}/ ({expected[:12]}).")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["configure", "check", "publish", "rollback"])
    parser.add_argument("--yes", action="store_true", help="skip the confirmation for publish or rollback")
    args = parser.parse_args()
    try:
        if args.command == "configure":
            configure()
        elif args.command == "check":
            local_checks()
        else:
            if not CONFIG.exists():
                raise ValueError("Run deploy.py configure first.")
            config = json.loads(CONFIG.read_text(encoding="utf-8"))
            check_config(config)
            if args.command == "publish":
                publish(config, args.yes)
            elif args.yes or input("[ACTION] Restore the previous release? Type rollback: ").strip() == "rollback":
                report = ssh(config, "rollback")
                verify_with_retries(config, report["current"])
                log(f"[OK] Restored and verified {report['current'][:12]}.")
    except (OSError, ValueError, KeyError, EOFError, subprocess.SubprocessError) as error:
        parser.exit(1, f"[ERROR] {error}\n")
    except KeyboardInterrupt:
        parser.exit(130, "\n[STOPPED] Cancelled. Check the active release if a transfer was in progress.\n")


if __name__ == "__main__":
    main()
