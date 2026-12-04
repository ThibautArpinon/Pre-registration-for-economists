#!/usr/bin/env python3
"""Run the local preregistration editor and store each project in its own folder."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
import re
import secrets
import tempfile
import threading
import unicodedata
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

APP = Path(__file__).resolve().parent
PROJECTS = APP.parent / "Preregistration-projects"
HOST = "127.0.0.1"
PORT = 8765
DRAFT_NAME = "draft.json"
ID = re.compile(r"[A-Za-z0-9-]{1,100}\Z")
PORTABLE_FORMAT = {"format": "preregistration-draft", "version": 1,
                   "template": {"id": "primary-economic-data", "version": "10042025"}}
SUPPORTED_TEMPLATES = {"primary-economic-data": "10042025", "deviations": "10042025-deviations",
                       "secondary-economic-data": "10042025-secondary"}
MAX_REQUEST = 16 * 1024 * 1024
INVALID_NAME = re.compile(r'[<>:"/\\|?*\x00-\x1f\x7f]+')
RESERVED_NAME = re.compile(r"(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)", re.I)


def directory_name(title):
    name = unicodedata.normalize("NFC", title)
    name = re.sub(r"\s+", " ", INVALID_NAME.sub(" ", name)).strip(" .")
    name = name.encode("utf-8", errors="ignore")[:152].decode("utf-8", errors="ignore").rstrip(" .")
    if not name:
        return "Untitled project"
    if RESERVED_NAME.match(name):
        return f"Project {name}"
    return name


def write_draft_atomic(path, draft):
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent,
                                     prefix=".draft-", suffix=".tmp", delete=False) as output:
        temporary = Path(output.name)
        try:
            json.dump(draft, output, indent=2, ensure_ascii=True, allow_nan=False)
            output.write("\n")
            output.flush()
            os.fsync(output.fileno())
        except BaseException:
            temporary.unlink(missing_ok=True)
            raise
    try:
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


class ProjectStore:
    def __init__(self, root):
        self.root = root
        self.root.mkdir(parents=True, exist_ok=True)
        self.lock = threading.Lock()

    def _projects(self, template_id="primary-economic-data"):
        records = {}
        for folder in self.root.iterdir():
            if folder.is_symlink() or not folder.is_dir():
                continue
            draft_path = folder / DRAFT_NAME
            if draft_path.is_symlink() or not draft_path.is_file():
                continue
            try:
                draft = json.loads(draft_path.read_text(encoding="utf-8"))
                project = draft["project"]
                template = draft.get("template", PORTABLE_FORMAT["template"])
                if (draft.get("format") == PORTABLE_FORMAT["format"] and template.get("id") == template_id
                        and template.get("version") == SUPPORTED_TEMPLATES.get(template_id) and ID.fullmatch(project["id"])):
                    existing = records.get(project["id"])
                    if not existing or project.get("updatedAt", "") > existing[1].get("updatedAt", ""):
                        records[project["id"]] = (folder, project)
            except (OSError, ValueError, KeyError, TypeError, AttributeError):
                continue
        return records

    def list(self, template_id="primary-economic-data"):
        with self.lock:
            return [project for _, project in self._projects(template_id).values()]

    def save(self, project, template=None):
        template = template or PORTABLE_FORMAT["template"]
        template_id = template.get("id") if isinstance(template, dict) else None
        if template_id not in SUPPORTED_TEMPLATES or template.get("version") != SUPPORTED_TEMPLATES[template_id]:
            raise ValueError("This template version is not supported by the local project store.")
        with self.lock:
            previous = self._projects(template_id).get(project["id"])
            old_folder = previous[0] if previous else None
            if previous and previous[1]["updatedAt"] > project["updatedAt"]:
                raise ValueError("A newer copy of this project exists on disk.")
            base = directory_name(project["title"])
            target = self.root / base
            suffix = 2
            while target != old_folder and (target.exists() or target.is_symlink()):
                if old_folder and not target.is_symlink() and target.samefile(old_folder):
                    break  # A capitalization-only rename on a case-insensitive volume.
                target = self.root / f"{base} ({suffix})"
                suffix += 1

            if old_folder:
                # Commit the draft before attempting a folder rename so the latest edit is recoverable.
                write_draft_atomic(old_folder / DRAFT_NAME, {**PORTABLE_FORMAT, "template": template, "project": project})
                if old_folder != target:
                    old_folder.rename(target)
            else:
                target.mkdir(mode=0o700)
                try:
                    write_draft_atomic(target / DRAFT_NAME, {**PORTABLE_FORMAT, "template": template, "project": project})
                except BaseException:
                    target.rmdir()
                    raise
            return target.name


class EditorServer(ThreadingHTTPServer):
    def __init__(self, port, store):
        super().__init__((HOST, port), EditorRequest)
        self.store = store
        self.token = secrets.token_urlsafe(32)

    def get_request(self):
        connection, address = super().get_request()
        connection.settimeout(15)
        return connection, address


class EditorRequest(BaseHTTPRequestHandler):
    def _reply(self, status, body, content_type):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Frame-Options", "DENY")
        policy = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
        if content_type.startswith("text/html"):
            for name in ("script", "style"):
                tag = name.encode("ascii")
                inline = re.search(rb"<" + tag + rb">(.*?)</" + tag + rb">", body, re.DOTALL)
                if inline:
                    source = inline[1].replace(b"\r\n", b"\n").replace(b"\r", b"\n")
                    digest = base64.b64encode(hashlib.sha256(source).digest()).decode("ascii")
                    policy += f"; {name}-src 'sha256-{digest}'"
            policy += "; img-src 'self' data:; connect-src 'self'"
        self.send_header("Content-Security-Policy", policy)
        self.end_headers()
        self.wfile.write(body)

    def _json(self, status, payload):
        self._reply(status, json.dumps(payload).encode("utf-8"), "application/json; charset=utf-8")

    def _local(self):
        authority = f"{HOST}:{self.server.server_port}"
        origin = self.headers.get("Origin")
        return self.headers.get("Host") == authority and (not origin or origin == f"http://{authority}")

    def _editor_api(self):
        token = self.headers.get("X-Preregistration-Token", "")
        return (self._local() and self.headers.get("Sec-Fetch-Site") in (None, "same-origin")
                and token.isascii() and secrets.compare_digest(token, self.server.token))

    def do_GET(self):
        if not self._local():
            self._json(403, {"error": "This application accepts requests only at its local address."})
        elif self.path in ("/", "/index.html"):
            self._reply(200, (APP / "index.html").read_bytes(), "text/html; charset=utf-8")
        elif self.path == "/app.html":
            self._reply(200, (APP / "app.html").read_bytes(), "text/html; charset=utf-8")
        elif self.path == "/deviations.html":
            self._reply(200, (APP / "deviations.html").read_bytes(), "text/html; charset=utf-8")
        elif self.path == "/secondary.html":
            self._reply(200, (APP / "secondary.html").read_bytes(), "text/html; charset=utf-8")
        elif urlsplit(self.path).path == "/api/projects":
            if not self._editor_api():
                self._json(403, {"error": "Open the private editor link printed in the terminal."})
                return
            try:
                template_id = parse_qs(urlsplit(self.path).query).get("template", ["primary-economic-data"])[0]
                if template_id not in SUPPORTED_TEMPLATES:
                    self._json(400, {"error": "Unknown preregistration template."})
                    return
                self._json(200, {"projects": self.server.store.list(template_id), "directory": str(self.server.store.root)})
            except OSError:
                self._json(500, {"error": "The project directory could not be read."})
        else:
            self._json(404, {"error": "Not found."})

    def do_PUT(self):
        if not self._editor_api():
            self._json(403, {"error": "This request did not originate in the local editor."})
            return
        project_id = self.path.removeprefix("/api/projects/")
        if not self.path.startswith("/api/projects/") or not ID.fullmatch(project_id):
            self._json(404, {"error": "Unknown project identifier."})
            return
        if self.headers.get_content_type() != "application/json":
            self._json(415, {"error": "Expected a JSON draft."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_REQUEST:
                self._json(413, {"error": "This draft exceeds the local request limit."})
                return
            payload = json.loads(self.rfile.read(length))
            template = payload.get("template") if isinstance(payload, dict) and "project" in payload else PORTABLE_FORMAT["template"]
            project = payload.get("project") if isinstance(payload, dict) and "project" in payload else payload
            if not (isinstance(project, dict) and project.get("id") == project_id
                    and isinstance(project.get("title"), str) and isinstance(project.get("step"), str)
                    and isinstance(project.get("updatedAt"), str) and isinstance(project.get("answers"), dict)
                    and isinstance(project.get("references"), list)):
                raise ValueError("Invalid draft.")
        except (ValueError, UnicodeDecodeError):
            self._json(400, {"error": "The draft could not be read."})
            return
        try:
            folder = self.server.store.save(project, template)
        except ValueError as error:
            self._json(409, {"error": str(error)})
        except OSError:
            self._json(500, {"error": "The project folder could not be updated. Check the project directory."})
        else:
            self._json(200, {"folder": folder})

    def log_message(self, format, *args):
        if len(args) < 2 or args[1] not in ("200", "404"):
            super().log_message(format, *args)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=PORT)
    parser.add_argument("--projects-dir", type=Path, default=PROJECTS)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    try:
        if not all((APP / name).is_file() for name in ("index.html", "app.html", "deviations.html", "secondary.html")):
            from build import build
            print("[BUILD] Preparing the offline editor.", flush=True)
            build(offline=APP / "app.html")
        store = ProjectStore(args.projects_dir.expanduser().resolve())
        with EditorServer(args.port, store) as server:
            url = f"http://{HOST}:{server.server_port}/#editor={server.token}"
            print(f"[READY] Open the private editor link: {url}\n[STORAGE] Project directory: {store.root}\n[INFO] Keep this terminal open. Press Ctrl+C to stop.", flush=True)
            if not args.no_browser:
                webbrowser.open(url)
            server.serve_forever()
    except KeyboardInterrupt:
        print("\n[STOPPED] The local editor is closed.", flush=True)
    except (OSError, ValueError) as error:
        parser.exit(1, f"Could not start the local editor: {error}\n")


if __name__ == "__main__":
    main()
