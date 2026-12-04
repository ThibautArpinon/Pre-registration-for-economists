"""Install and switch a checked static release over the deployment user's SSH connection."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import sys
import tempfile

FILES = {"index.html", "primary.html", "deviations.html", "app.js", "deviations.js",
         "app.css", "landing.css", "landing.js", "privacy.html"}
RELEASE = re.compile(r"[a-f0-9]{64}\Z")
DOMAIN = re.compile(r"[a-z0-9][a-z0-9.-]+\.[a-z][a-z0-9]+\Z")
MAX_BUNDLE = 8 * 1024 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


def release_id(checksums):
    return digest(json.dumps(checksums, sort_keys=True).encode("ascii"))


def current(site, name):
    link = site / name
    if not link.is_symlink():
        if link.exists():
            raise ValueError(f"{name} must be a release symlink")
        return ""
    target = os.readlink(link)
    release = target.removeprefix("releases/")
    path = site / target
    if target != f"releases/{release}" or not RELEASE.fullmatch(release) or path.is_symlink() or not path.is_dir():
        raise ValueError(f"Invalid target for {name}")
    return release


def switch(site, name, release):
    link = site / name
    if release:
        with tempfile.TemporaryDirectory(dir=site) as directory:
            candidate = Path(directory) / "link"
            candidate.symlink_to(f"releases/{release}")
            candidate.replace(link)
    else:
        link.unlink(missing_ok=True)


def install(site, payload):
    if set(payload) != FILES:
        raise ValueError("Unexpected deployment files")
    files = {name: base64.b64decode(value, validate=True) for name, value in payload.items()}
    checksums = {name: digest(contents) for name, contents in files.items()}
    release = release_id(checksums)
    manifest = json.dumps({"release": release, "sha256": checksums}, sort_keys=True).encode("ascii") + b"\n"
    releases = site / "releases"
    releases.mkdir(mode=0o755, exist_ok=True)
    if releases.is_symlink():
        raise ValueError("Release directory must not be a symlink")
    destination = releases / release
    if destination.exists():
        if destination.is_symlink() or set(item.name for item in destination.iterdir()) != FILES | {"release.json"}:
            raise ValueError("Stored release has unexpected files")
        for name, contents in {**files, "release.json": manifest}.items():
            path = destination / name
            if path.is_symlink() or path.read_bytes() != contents:
                raise ValueError("Stored release failed integrity check")
        return release

    with tempfile.TemporaryDirectory(dir=releases) as directory:
        prepared = Path(directory) / "release"
        prepared.mkdir(mode=0o755)
        for name, contents in {**files, "release.json": manifest}.items():
            path = prepared / name
            path.write_bytes(contents)
            path.chmod(0o644)
        prepared.rename(destination)
    return release


def manage(site, command, argument=""):
    import fcntl  # Release switching runs on the Linux VPS.
    if not site.is_dir() or site.is_symlink() or site.stat().st_uid != os.getuid() or os.getuid() == 0:
        raise ValueError("Run as the non-root deployment account after VPS provisioning")
    os.umask(0o022)
    with (site / ".lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        before, previous = current(site, "current"), current(site, "previous")
        if command == "publish":
            payload = sys.stdin.buffer.read(MAX_BUNDLE + 1)
            if len(payload) > MAX_BUNDLE:
                raise ValueError("Deployment payload exceeds the size limit")
            after = install(site, json.loads(payload))
            if after != before:
                switch(site, "previous", before)
                switch(site, "current", after)
        elif command == "rollback":
            if argument and before != argument:
                raise ValueError("Active release changed. No rollback was applied.")
            after = previous
            if not after and not argument:
                raise ValueError("There is no previous release.")
            switch(site, "current", after)
            switch(site, "previous", before)
        else:
            raise ValueError("Unknown remote operation")
        return {"old": before, "current": after}


if __name__ == "__main__":
    try:
        domain, command, *args = sys.argv[1:]
        if not DOMAIN.fullmatch(domain) or ".." in domain:
            raise ValueError("Invalid domain")
        path = Path("/srv/preregistration") / domain / "site"
        print(json.dumps(manage(path, command, *args)))
    except (OSError, ValueError, TypeError) as error:
        print(f"[VPS] {error}", file=sys.stderr)
        sys.exit(1)
