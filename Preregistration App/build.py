#!/usr/bin/env python3
"""Build the offline editor or the browser-only version of the pre-registration application."""
import argparse
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE_NAME = "PreregistrationTemplatePrimaryEconomicData_10042025.pdf"
SOURCE_SHA256 = "31605f23d87d5c95ec4a22dd2c5622624eb9523a26c171a0c90a5019ed7b82cb"
SCRIPTS = ("schema.js", "instructions.js", "citation.js", "model.js", "pdf-layout.js",
           "pagination.js", "protocol-layout.js", "pdf.js", "docx.js", "html.js", "preview.js", "storage.js", "app.js")
TEMPLATE_FILES = ("schema.js", "instructions.js", "pdf-layout.js", "protocol-layout.js")
DEVIATION_FILES = ("schema-deviations.js", "instructions-deviations.js")
SECONDARY_FILES = ("schema-secondary.js", "instructions-secondary.js")
FOLDER_MODE = "const folderMode = globalThis.location?.protocol === 'http:' && globalThis.location?.hostname === '127.0.0.1';"


def browser_script(directory, names):
    script = "\n".join((directory / name).read_text(encoding="utf-8") for name in names)
    script = script.replace(FOLDER_MODE, "const folderMode = false;")
    if "const folderMode = false;" not in script:
        raise ValueError("Could not disable the local project API in the hosted build.")
    return '"use strict";\n' + re.sub(r"</script", lambda match: match.group().replace("/", "\\/", 1), script,
                                         flags=re.IGNORECASE)


def browser_page(directory, script_name, page_transform=None):
    page = (directory / "page.html").read_text(encoding="utf-8")
    page = re.sub(r'\s*<p class="source-note header-attribution">.*?</p>', "", page, count=1, flags=re.DOTALL)
    if page_transform:
        page = page_transform(page)
    page = page.replace("<style>/* APP_STYLE */</style>", '<link rel="stylesheet" href="app.css">')
    page = re.sub(r"<script>[^<]*APP_SCRIPT[^<]*</script>",
                  '<script defer src="' + script_name + '"></script>', page)
    page = page.replace("<!-- HOSTED_PRIVACY -->", '<p><a href="privacy.html">Privacy and browser storage</a></p>')
    if "/* APP_" in page or "<style" in page or "<script>" in page:
        raise ValueError("Could not externalize all editor assets for the hosted build.")
    return page


def build(*, offline=None, website=None, source=None):
    if source and hashlib.sha256(source.read_bytes()).hexdigest() != SOURCE_SHA256:
        raise ValueError("The PDF differs from the source revision used for the form layout.")
    directory = ROOT / "src"
    missing = [name for name in TEMPLATE_FILES if not (directory / name).is_file()]
    if missing:
        raise ValueError("The template content package is required. See TEMPLATE-RIGHTS.md. Missing: " +
                         ", ".join(missing))
    script = "\n".join((directory / name).read_text(encoding="utf-8") for name in SCRIPTS)
    page = (directory / "page.html").read_text(encoding="utf-8")
    style = (directory / "style.css").read_text(encoding="utf-8")
    if website:
        primary_script = browser_script(directory, SCRIPTS)
        deviations_script = browser_script(directory, ("schema-deviations.js", "instructions-deviations.js", *SCRIPTS[2:]))
        primary_page = browser_page(directory, "app.js")
        deviations_page = browser_page(directory, "deviations.js", lambda value: value
            .replace("<title>Pre-registration · Primary economic data</title>",
                     "<title>Pre-registration · Deviations</title>")
            .replace("<strong>Pre-registration</strong><span>Primary economic data</span>",
                     "<strong>Pre-registration for Economists</strong><span>Deviations</span>")
            .replace("pre-registration template for primary data", "pre-registration template for deviations"))
        landing = (directory / "landing.html").read_text(encoding="utf-8")
        landing_style = re.search(r"<style>(.*?)</style>", landing, flags=re.DOTALL)
        landing_script = re.search(r"<script>(.*?)</script>", landing, flags=re.DOTALL)
        if not landing_style or not landing_script:
            raise ValueError("The landing page must contain its expected style and script blocks.")
        landing = landing.replace(landing_style.group(), '<link rel="stylesheet" href="landing.css">')
        landing = landing.replace(landing_script.group(), '<script defer src="landing.js"></script>')
        landing = landing.replace('href="app.html"', 'href="primary.html"')
        if "<style" in landing or "<script>" in landing:
            raise ValueError("Could not externalize all landing-page assets for the hosted build.")
        website.mkdir(parents=True, exist_ok=True)
        for name, content in {
            "index.html": landing,
            "primary.html": primary_page,
            "deviations.html": deviations_page,
            "app.css": style,
            "app.js": primary_script,
            "deviations.js": deviations_script,
            "landing.css": landing_style.group(1),
            "landing.js": landing_script.group(1),
        }.items():
            (website / name).write_text(content, encoding="utf-8")
    else:
        missing_deviations = [name for name in DEVIATION_FILES if not (directory / name).is_file()]
        if missing_deviations:
            raise ValueError("The local deviations template package is required. Missing: " + ", ".join(missing_deviations))
        missing_secondary = [name for name in SECONDARY_FILES if not (directory / name).is_file()]
        if missing_secondary:
            raise ValueError("The local secondary-data template package is required. Missing: " + ", ".join(missing_secondary))
        script = re.sub(r"</script", lambda match: match.group().replace("/", "\\/", 1), script, flags=re.IGNORECASE)
        page = re.sub(r'\s*<p class="source-note header-attribution">.*?</p>', "", page, count=1, flags=re.DOTALL)
        page = page.replace("/* APP_STYLE */", style).replace("/* APP_SCRIPT */", script)
        offline.write_text(page.replace("<!-- HOSTED_PRIVACY -->", ""), encoding="utf-8")
        deviation_scripts = ("schema-deviations.js", "instructions-deviations.js", *SCRIPTS[2:])
        deviation_script = "\n".join((directory / name).read_text(encoding="utf-8") for name in deviation_scripts)
        deviation_script = re.sub(r"</script", lambda match: match.group().replace("/", "\\/", 1), deviation_script, flags=re.IGNORECASE)
        deviation_page = (directory / "page.html").read_text(encoding="utf-8")
        deviation_page = re.sub(r'\s*<p class="source-note header-attribution">.*?</p>', "", deviation_page, count=1, flags=re.DOTALL)
        deviation_page = deviation_page.replace("<title>Pre-registration · Primary economic data</title>",
                                                "<title>Pre-registration · Deviations</title>")
        deviation_page = deviation_page.replace("<strong>Pre-registration</strong><span>Primary economic data</span>",
                                                "<strong>Pre-registration for Economists</strong><span>Deviations</span>")
        deviation_page = deviation_page.replace("pre-registration template for primary data",
                                                "pre-registration template for deviations")
        deviation_page = deviation_page.replace("/* APP_STYLE */", style).replace("/* APP_SCRIPT */", deviation_script)
        (ROOT / "deviations.html").write_text(deviation_page.replace("<!-- HOSTED_PRIVACY -->", ""), encoding="utf-8")
        secondary_scripts = ("schema-secondary.js", "instructions.js", "instructions-secondary.js", *SCRIPTS[2:])
        secondary_script = "\n".join((directory / name).read_text(encoding="utf-8") for name in secondary_scripts)
        secondary_script = re.sub(r"</script", lambda match: match.group().replace("/", "\\/", 1), secondary_script, flags=re.IGNORECASE)
        secondary_page = (directory / "page.html").read_text(encoding="utf-8")
        secondary_page = re.sub(r'\s*<p class="source-note header-attribution">.*?</p>', "", secondary_page, count=1, flags=re.DOTALL)
        secondary_page = secondary_page.replace("<title>Pre-registration · Primary economic data</title>",
                                                "<title>Pre-registration · Secondary economic data</title>")
        secondary_page = secondary_page.replace("<strong>Pre-registration</strong><span>Primary economic data</span>",
                                                "<strong>Pre-registration for Economists</strong><span>Secondary economic data</span>")
        secondary_page = secondary_page.replace("pre-registration template for primary data",
                                                "pre-registration template for secondary data")
        secondary_page = secondary_page.replace("/* APP_STYLE */", style).replace("/* APP_SCRIPT */", secondary_script)
        (ROOT / "secondary.html").write_text(secondary_page.replace("<!-- HOSTED_PRIVACY -->", ""), encoding="utf-8")
        landing = (directory / "landing.html").read_text(encoding="utf-8")
        (ROOT / "index.html").write_text(landing, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?", help="optional original PDF to verify")
    outputs = parser.add_mutually_exclusive_group()
    outputs.add_argument("--output", type=Path, help="write the primary-data editor page (default: app.html)")
    outputs.add_argument("--web-dir", type=Path, help="build static files in a local directory for testing")
    args = parser.parse_args()
    default_source = ROOT.parent / SOURCE_NAME
    source = args.source if args.source else default_source if default_source.is_file() else None
    try:
        build(offline=args.output or ROOT / "app.html", website=args.web_dir, source=source)
    except (OSError, ValueError) as error:
        parser.exit(1, f"[ERROR] {error}\n")


if __name__ == "__main__":
    main()
