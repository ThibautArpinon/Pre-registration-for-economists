# Pre-registration for Economists — local version

A browser-based editor for preregistering studies that use primary economic
data. It implements the conditional structure of Thibaut Arpinon’s
primary-data template and exports the completed protocol for review or
registration. [Working paper and templates](https://hal.science/hal-04943071)

## Start the local application

Download the repository using **Code → Download ZIP** and extract it. Keep the
`Preregistration App` folder alongside the start files. Double-click the root
`Start.command` on macOS or `Start.cmd` on Windows. The root launchers forward
to the app files in this folder.

Use a current web browser and **Python 3.11 or later**. The app uses the Python
standard library only; there are no packages to install. The launcher checks
for Python and may offer to install it. If that does not work, download Python
from the official site: the [macOS installers](https://www.python.org/downloads/macos/)
are `.pkg` files; for [Windows](https://www.python.org/downloads/windows/), use
the Python install manager or a Windows installer. Follow the installer
prompts, then double-click the root launcher again. The app works offline once
Python is installed.

1. Extract the application archive into a folder where you can write files.
2. On **macOS**, double-click **Start.command**. On **Windows**, double-click
   **Start.cmd**. The launcher prints the local address and opens your browser.
3. Keep the terminal open while you work. The default port is 8765. If the
   browser does not open, use the complete private link printed in the
   terminal. Its session key gives the current browser tab access to your
   draft files and changes each time you restart the local server.

If the launcher detects no Python installation, it offers the official Python.org
installer on macOS and Windows Package Manager when available on Windows.
Both routes verify package integrity. If you have an older version or decline the
offer, you can install a supported version manually from [Python.org](https://www.python.org/downloads/).
The launcher checks again every five seconds and continues when it detects
Python. Press **Ctrl+C** to cancel. On macOS, the installer may ask for your
approval in its own window. On a managed Windows device, use your institution’s
software distribution or the manual command if the launcher is blocked.

### Start manually or choose a project directory

The macOS launcher is a plain shell script and this archive is not notarized
by Apple. If Finder blocks the launcher, the commands below start the same
editor through the Python interpreter you already trust. See [Apple's
Gatekeeper guidance](https://support.apple.com/en-us/102445).

On macOS, open Terminal in the application folder. On Windows, open PowerShell
in the application folder.

```sh
# macOS
python3 serve.py
```

```powershell
# Windows
py -3 serve.py
```

To use a different storage folder, pass its path when starting the application.
Use the same path each time you want to open those projects.

```sh
python3 serve.py --projects-dir "/path/to/my/preregistrations"
```

For example, to save projects in **Research/Preregistrations** in your **Documents**
folder, run the command for your system.

```sh
# macOS
python3 serve.py --projects-dir "$HOME/Documents/Research/Preregistrations"
```

```powershell
# Windows
py -3 serve.py --projects-dir "$HOME\Documents\Research\Preregistrations"
```

If the default port is already in use, add `--port 8766` and open the new
private link printed in the terminal. Both options can be combined.

```sh
python3 serve.py --projects-dir "$HOME/Documents/Research/Preregistrations" --port 8766
```

```powershell
py -3 serve.py --projects-dir "$HOME\Documents\Research\Preregistrations" --port 8766
```

## Create, save, and reopen projects

- Select **Projects → New project** and enter a title under **Administrative information**. The editor saves automatically as you edit. Press **⌘S** on macOS or **Ctrl+S** on Windows to save immediately. Before closing the local application, wait for **Saved to project folder**.
- By default, the storage folder is **Preregistration-projects**, alongside the application folder. Each project has a subfolder named for its title and a file named **draft.json**. The application renames the folder when the title changes. Duplicate titles receive a numeric suffix, and characters forbidden in folder names are replaced.
- To resume work, relaunch the editor and select the project under **Projects**. The editor restores your last section. During a session, use **⌘Z / Ctrl+Z** to undo and **⇧⌘Z / Ctrl+Shift+Z** to redo.
- Keep the terminal open until you finish. Press **Ctrl+C** in the terminal after confirming that the draft has been saved.
- The hosted edition stores drafts in the current browser profile. Use **Download draft JSON** before clearing site data or changing browser or device.

### Transfer a draft from the previous version

If you saved drafts in the earlier standalone editor, open its original
`index.html` file path in the same browser profile. Select the draft and go to **Review and export →
Download draft JSON**. Start the local editor, then use **Projects → Import draft
JSON** to save a copy in the project directory.

## Complete and export a protocol

1. Work through the sections in order or jump to a section from the navigation. Follow-up questions appear according to your responses. Expand **Instructions** for question-level guidance and **Section instructions** for guidance that applies across questions. References in the instructions open in a new tab.
2. Under **References**, enter each work cited in the protocol and supply its DOI or URL where available. The publication export includes the template’s working-paper citation automatically.
3. Red indicates a question or section that has not been started. Orange indicates that information is missing. Green indicates that all applicable fields are complete. Missing explanations and justifications keep an answered question orange. The review indicator summarizes the protocol as a whole. Additional references are optional.
4. Open **Review and export** to review applicable unanswered questions and download a document at any stage, including from a blank project.
5. Under **Protocol preview**, use the page buttons to browse the PDF layout. Click the page or **Enlarge preview** to scroll through the document and zoom. Click outside the preview, use **Close preview**, or press **Escape** to return.

| Format | Purpose |
| --- | --- |
| Word | Editable A4 landscape document with native Word tables and paragraphs. Word repaginates after you edit the document. |
| PDF | Fixed A4 landscape layout matching the in-app preview. |
| HTML | Standalone, continuous document with the original table structure and editable text responses. |
| Markdown | Text version for review or reuse. |
| Protocol JSON | Structured version of applicable responses, including the template citation for downstream use. |
| Draft JSON | Editable copy, including responses retained in inactive branches. Import it to resume work. |

Word and PDF use the same table structure and shaded response fields as HTML.
Answers stay in their corresponding fields. Fields grow with the text and
continue in the same column if they reach a page break. Headings stay with the
first question and the template's conditional instructions stay together when
they fit. Question wording and response options come from a single template
schema used by the application and its exports.

To edit an HTML export, open the downloaded file in your browser and select
**Edit responses**, then **Save HTML copy**. HTML preserves each response in
one continuous field. Use the main editor to change choices or branching and
to save or resume the corresponding project.

To register a protocol on OSF, attach the completed PDF to a registration draft
and review the metadata before submission. [OSF registration guide](https://help.osf.io/article/330-create-a-preregistration)

## Cite the template

Cite Arpinon (2025), *Pre-registration for Economists: exhaustive templates for
primary and secondary data*, HAL working paper hal-04943071
([working paper](https://hal.science/hal-04943071)). GitHub reads
[`CITATION.cff`](CITATION.cff), and reference managers can import
[`template-citation.bib`](template-citation.bib). The protocol exports carry
the bibliographic entry. PDF embeds the source URI in XMP, Word includes it in
the document properties, and Protocol JSON exposes a structured template citation.

Citation counts depend on the indexing service and where the protocol or paper
is published. Cite the working paper in the reference list of any associated
publication. When a DOI registry supports related identifiers and the cited
work has a verified DOI, record the relationship as **Cites**. Keep the HAL
identifier where the publishing platform supports it.
[Google Scholar inclusion guidance](https://scholar.google.com/intl/en-US/scholar/inclusion.html) ·
[DataCite citation relationships](https://support.datacite.org/docs/contributing-citations-and-references)

## Development and GitHub release

- `src/schema.js` defines the primary-template questions, response fields, and branching rules. `src/instructions.js` contains its question and section instructions with linked citations. The local deviations and secondary-data editors use `src/schema-deviations.js` / `src/instructions-deviations.js` and `src/schema-secondary.js` / `src/instructions-secondary.js`.
- `src/protocol-layout.js` defines the shared form and `src/pdf-layout.js` records the original response-box sizes. `src/pagination.js` lays out pages, `src/pdf.js` produces PDF, `src/docx.js` creates editable Word tables, and `src/html.js` creates the continuous document. `src/storage.js` and `serve.py` implement local project storage.
- The public repository includes the template sources and generated local pages so that **Code → Download ZIP** yields a working app folder. Rebuild the pages from this folder with `python3 build.py` on macOS or `py -3 build.py` on Windows. The landing page is `index.html`, the primary-data editor is `app.html`, the deviations editor is `deviations.html`, and the secondary-data editor is `secondary.html`. Create an optional release bundle with `python3 package-local.py --version 1.0.0` or `py -3 package-local.py --version 1.0.0`; it writes a compact folder and ZIP under `dist/`. You can pass the original primary-data PDF to verify its source fingerprint. Regenerate the primary form definition with `node export-schema.cjs` and save its UTF-8 output to `schema.json`. Use `python -m unittest discover -s tests -p "test_*.py"` and `node --test tests/protocol.test.cjs` from this folder. Node.js is required only for JavaScript development and tests.
- The application code is distributed under the MIT license in [../LICENSE](../LICENSE). The template content is attributed under the terms described in [../TEMPLATE-LICENSE.md](../TEMPLATE-LICENSE.md) and [Template rights](TEMPLATE-RIGHTS.md). The repository includes CI for macOS, Windows, and Linux.

## Deploy the static edition

The VPS edition serves the landing page and the primary and deviations editors
as static files over HTTPS. It keeps draft editing, storage and document
generation in the browser. The local Python project API remains part of the
local edition. Start with [the VPS deployment guide](deployment/README.md) and
[the security and data protection notes](SECURITY.md).
