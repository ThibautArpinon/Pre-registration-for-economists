# Pre-registration for Economists — local app

This repository helps to launch the Pre-registration for economists app locally.
The local app allows to fill in the templates elements and then generate an export (PDF, Word, HTML, Markdown, or JSON). The generated document can then be uploaded on a pre-registration repository (e.g., OSF, Zenodo, ResearchBox, or AEA RCT registry).


## Start the app

1. On GitHub, choose **Code → Download ZIP**. No GitHub account is needed for a public repository.
2. Extract the ZIP file.
3. Keep the **Preregistration App** folder next to the start files.
4. Double-click **Start.command** on macOS or **Start.cmd** on Windows.


### Python requirement

The app requires **Python 3.11 or later**. No extra Python packages are needed. The launcher checks for Python and may offer to install it for you. If that option is unavailable or does not work:

- **macOS:** download the current macOS installer from [Python.org](https://www.python.org/downloads/macos/), open the downloaded `.pkg` file, and follow the installer prompts.
- **Windows:** download the Python install manager or a Windows installer from [Python.org](https://www.python.org/downloads/windows/), run it, and follow the prompts.

After installation, double-click **Start.command** or **Start.cmd** again. The app runs locally in your browser and works offline.

Keep the terminal window open while you use the app. Projects are saved in the **Preregistration-projects** folder inside **Preregistration App**. Before closing the terminal, wait for the save confirmation, then press **Ctrl+C**.

If macOS blocks **Start.command**, control-click it and choose **Open**. If the browser does not open automatically, use the private local link printed in the terminal.

For detailed use and development notes, see [Preregistration App/README.md](Preregistration%20App/README.md). Licence information is in [LICENSE](LICENSE) and [TEMPLATE-LICENSE.md](TEMPLATE-LICENSE.md).
