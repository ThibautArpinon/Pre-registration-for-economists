import io
import json
from types import SimpleNamespace
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from serve import EditorRequest, ProjectStore, directory_name


def draft(project_id, title, timestamp="2026-11-30T12:00:00.000Z"):
    return {"id": project_id, "title": title, "updatedAt": timestamp, "step": "administrative",
            "answers": {"timeline": {"choice": "yes", "values": {"detail": "Year 1"}}}, "references": []}


class ProjectStoreTests(unittest.TestCase):
    def test_save_rename_restart_and_import(self):
        with tempfile.TemporaryDirectory() as scratch:
            root = Path(scratch) / "Preregistration-projects"
            store = ProjectStore(root)
            first = draft("project-1", "Évaluation des politiques")
            self.assertEqual(store.save(first), first["title"])
            saved = root / first["title"] / "draft.json"
            payload = json.loads(saved.read_text())
            self.assertEqual(payload["format"], "preregistration-draft")
            self.assertEqual(payload["project"], first)

            second = draft("project-2", first["title"])
            self.assertEqual(store.save(second), first["title"] + " (2)")
            later = draft("project-1", "Study protocol", "2026-11-30T12:10:00.000Z")
            self.assertEqual(store.save(later), "Study protocol")
            self.assertFalse(saved.exists())
            self.assertEqual({p["id"]: p for p in ProjectStore(root).list()},
                             {p["id"]: p for p in [later, second]})
            with self.assertRaisesRegex(ValueError, "newer copy"):
                store.save(first)

    def test_folder_names_and_unrelated_data(self):
        with tempfile.TemporaryDirectory() as scratch:
            root = Path(scratch) / "Projects"
            store = ProjectStore(root)
            (root / "Study").mkdir()
            other = root / "Study" / "notes.txt"
            other.write_text("existing file")
            self.assertEqual(store.save(draft("project-3", "Study")), "Study (2)")
            self.assertEqual(other.read_text(), "existing file")
            self.assertEqual(directory_name("../"), "Untitled project")
            self.assertEqual(directory_name("Café: protocol/test?"), "Café protocol test")
            self.assertEqual(directory_name("COM1"), "Project COM1")


    def test_http_endpoint_serves_editor_and_roundtrips_drafts(self):
        class MemoryConnection:
            def __init__(self, message):
                self.source = io.BytesIO(message)
                self.result = bytearray()

            def makefile(self, mode, *args):
                if mode == "rb":
                    return self.source
                raise ValueError(mode)

            def sendall(self, data):
                self.result.extend(data)

        with tempfile.TemporaryDirectory() as scratch:
            root = Path(scratch) / "Projects"
            server = SimpleNamespace(store=ProjectStore(root), server_port=8765, token="test-token")

            def request(method, path, data=None, origin=None, token="test-token", fetch_site=None):
                body = json.dumps(data).encode() if data is not None else b""
                headers = [f"{method} {path} HTTP/1.1", "Host: 127.0.0.1:8765",
                           "Content-Type: application/json",
                           f"Content-Length: {len(body)}"]
                if token:
                    headers.append(f"X-Preregistration-Token: {token}")
                if fetch_site:
                    headers.append(f"Sec-Fetch-Site: {fetch_site}")
                if origin:
                    headers.append(f"Origin: {origin}")
                sender = MemoryConnection(("\r\n".join(headers) + "\r\n\r\n").encode() + body)
                EditorRequest(sender, ("127.0.0.1", 0), server)
                header, output = bytes(sender.result).split(b"\r\n\r\n", 1)
                return int(header.split()[1]), output

            app = Path(scratch) / "app"
            app.mkdir()
            (app / "index.html").write_text('<html lang="en"><title>Editor</title></html>', encoding="utf-8")
            with patch("serve.APP", app):
                status, html = request("GET", "/")
            self.assertEqual(status, 200)
            self.assertIn(b'<html lang="en">', html)
            project = draft("project-local", "Field experiment")
            self.assertEqual(request("PUT", "/api/projects/project-local", project)[0], 200)
            self.assertTrue((root / "Field experiment" / "draft.json").is_file())
            server.store = ProjectStore(root)
            self.assertEqual(request("GET", "/api/projects", token="")[0], 403)
            self.assertEqual(request("GET", "/api/projects", token="wrong")[0], 403)
            self.assertEqual(request("GET", "/api/projects", fetch_site="cross-site")[0], 403)
            status, payload = request("GET", "/api/projects", fetch_site="same-origin")
            self.assertEqual(status, 200)
            self.assertEqual(json.loads(payload)["projects"], [project])
            self.assertEqual(request("PUT", "/api/projects/project-local", project, "https://another-origin.example")[0], 403)


if __name__ == "__main__":
    unittest.main()
