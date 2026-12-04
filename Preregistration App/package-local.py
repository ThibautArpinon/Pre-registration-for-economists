#!/usr/bin/env python3
"""Build a ready-to-run ZIP package for a GitHub Release asset."""
import argparse
from pathlib import Path
import re
import shutil
from zipfile import ZIP_DEFLATED, ZipFile

from build import ROOT, build

PACKAGE_FILES = (
    "Start.command", "Start.cmd", "start.ps1",
    "serve.py", "index.html", "app.html", "deviations.html", "secondary.html",
)
ROOT_PACKAGE_FILES = ("LICENSE", "TEMPLATE-LICENSE.md")
QUICKSTART = """# Preregistration for Economists — local app

## Start the app

1. Extract this folder from the ZIP file.
2. Double-click **Start.command** on macOS or **Start.cmd** on Windows.
3. Keep the terminal window open while you use the app. Your browser should open automatically.

The app requires Python 3.11 or later and the standard library only; there are no extra packages to install. The launcher checks for Python and may offer to install it. If needed, download the macOS `.pkg` installer from https://www.python.org/downloads/macos/ or the Python install manager/Windows installer from https://www.python.org/downloads/windows/, follow the prompts, then launch again. The app works offline once Python is installed.

## Your projects

Projects are saved in the `Preregistration-projects` folder beside the app. Before closing the terminal, wait for the app to confirm that your project is saved. Then press **Ctrl+C** in the terminal.

If the browser does not open automatically, use the private local link printed in the terminal. Do not share that link while the app is running.

## Licences and attribution

The application software is under the MIT License (`LICENSE`). Template content is under the Creative Commons Attribution licence selected for the associated paper; see `TEMPLATE-LICENSE.md` for the attribution and licence details. The application adapts and formats the templates for an interactive preregistration workflow.
"""
VERSION = re.compile(r"[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]+)?\Z")


def package(version):
    if not VERSION.fullmatch(version):
        raise ValueError("Version must look like 1.0.0 or 1.0.0-rc1.")
    build(offline=ROOT / "app.html")
    missing = [name for name in PACKAGE_FILES if not (ROOT / name).is_file()]
    missing.extend(name for name in ROOT_PACKAGE_FILES if not (ROOT.parent / name).is_file())
    if missing:
        raise ValueError("The local distribution package is incomplete: " + ", ".join(missing))

    folder = "Preregistration-for-Economists-local-" + version
    output_dir = ROOT / "dist"
    package_dir = output_dir / folder
    output = output_dir / (folder + ".zip")
    output_dir.mkdir(parents=True, exist_ok=True)
    if package_dir.exists():
        shutil.rmtree(package_dir)
    package_dir.mkdir()
    (package_dir / "README.md").write_text(QUICKSTART, encoding="utf-8")
    for name in PACKAGE_FILES:
        shutil.copy2(ROOT / name, package_dir / name)
    for name in ROOT_PACKAGE_FILES:
        shutil.copy2(ROOT.parent / name, package_dir / name)
    with ZipFile(output, "w", ZIP_DEFLATED, compresslevel=9) as archive:
        for path in package_dir.iterdir():
            archive.write(path, folder + "/" + path.name)
    return output, package_dir


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", required=True, help="Release version, for example 1.0.0")
    args = parser.parse_args()
    try:
        archive, folder = package(args.version)
        print("[OK] Created ready-to-run folder " + str(folder))
        print("[OK] Created GitHub Release ZIP " + str(archive))
        print("[INFO] Upload this ZIP as an asset when drafting the GitHub Release.")
    except (OSError, ValueError) as error:
        parser.exit(1, "[ERROR] " + str(error) + "\n")


if __name__ == "__main__":
    main()
