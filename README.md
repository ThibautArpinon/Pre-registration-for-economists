# Pre-registration for Economists — local app

This repository helps to launch the Pre-registration for economists app locally.

The templates are available in the published article: [https://hal.science/hal-04943071](https://hal.science/hal-04943071). [This a temporary link to the unedited accepted version of the article. The link will be updated as the editorial process progresses.]

The local app allows to fill in the templates elements and then generate an export (PDF, Word, HTML, Markdown, or JSON). The generated document can then be uploaded on a pre-registration repository (e.g., OSF, Zenodo, ResearchBox, or AEA RCT registry).


## Start the app

### Option 1 — Download the files and open the launcher

1. On GitHub, choose **Code → Download ZIP**. No GitHub account is needed for a public repository.
2. Extract the ZIP file.
3. Keep the **Preregistration App** folder next to the start files.
4. On macOS, double-click **Start.command**. On Windows, double-click **Start.cmd**.

If macOS says it cannot verify that **Start.command** is free of malware, open **System Settings → Privacy & Security**, scroll to the Security section, and choose **Open Anyway** for **Start.command**. Confirm the prompt, then double-click **Start.command** again. Only do this for a copy downloaded from this repository. See [Apple's instructions](https://support.apple.com/en-us/102445).

If Windows displays **“Windows protected your PC”** or a Microsoft Defender SmartScreen warning when you open **Start.cmd**, select **More info → Run anyway**. Continue only if you downloaded the files from this repository. On a managed computer, your organization may disable this option; in that case, use the Windows Terminal instructions below or contact your IT administrator. See [Microsoft's SmartScreen guidance](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation).

### Option 2 — Clone and launch from Terminal (macOS)

This option downloads the project with Git and starts it from Terminal. It does not change or disable macOS security settings.

1. Open **Terminal**. You can find it with Spotlight: press **⌘ Space**, type `Terminal`, and press **Enter**.
2. Copy and paste this command, then press **Enter**:

   ```bash
   cd "$HOME" && git clone https://github.com/ThibautArpinon/Pre-registration-for-economists.git && cd "$HOME/Pre-registration-for-economists" && bash Start.command
   ```

   The command downloads the public repository into your home folder and launches the app. It does not use `sudo` or change macOS security settings. If macOS asks to install its Command Line Developer Tools so Git can run, follow the on-screen prompt. If Python is missing, the launcher may open the Python installer; follow its prompts.

3. Keep the Terminal window open while you use the app. The app opens in your browser; if it does not, use the local link printed in Terminal.

The clone command is for the first launch only. To launch the app again later, open Terminal and run:

```bash
cd "$HOME/Pre-registration-for-economists" && bash Start.command
```

If you already have a folder named **Pre-registration-for-economists** in your home folder, do not run the clone command again; use the launch command above. If you downloaded the ZIP instead, use Option 1.

If macOS still blocks the script when launched from Terminal, use the **Open Anyway** steps in Option 1. Running it from Terminal is an alternative launch method, not a way to disable or bypass macOS security checks.

### Option 3 — Clone and launch from Windows Terminal

This option downloads the project with Git and launches it from Windows Terminal. Git must be installed. If you do not have Git, use **Code → Download ZIP** and double-click **Start.cmd** as described in Option 1.

1. Open **Windows Terminal** from the Start menu. Choose a **PowerShell** tab.
2. Run these commands one at a time:

   ```powershell
   Set-Location $HOME
   git clone https://github.com/ThibautArpinon/Pre-registration-for-economists.git
   Set-Location "$HOME\Pre-registration-for-economists"
   .\Start.cmd
   ```

   The first command switches to your user folder, the second downloads the public repository, the third enters the app folder, and the last starts it. If Git reports that the folder already exists, skip the `git clone` command and run the other commands.

3. Keep the Windows Terminal window open while you use the app. It opens in your browser; if it does not, use the local link printed in the terminal.

To launch the app again later, open Windows Terminal and run:

```powershell
Set-Location "$HOME\Pre-registration-for-economists"
.\Start.cmd
```

The launcher checks for Python 3.11 or later and will guide you if it is missing. No extra Python packages are needed.


### Python requirement

The app requires **Python 3.11 or later**. No extra Python packages are needed. The launcher checks for Python and may offer to install it for you. If that option is unavailable or does not work:

- **macOS:** download the current macOS installer from [Python.org](https://www.python.org/downloads/macos/), open the downloaded `.pkg` file, and follow the installer prompts.
- **Windows:** download the Python install manager or a Windows installer from [Python.org](https://www.python.org/downloads/windows/), run it, and follow the prompts.

After installation, launch the app again using the method you chose above. The app runs locally in your browser and works offline.

Keep the terminal window open while you use the app. Projects are saved in the **Preregistration-projects** folder inside **Preregistration App**. Before closing the app, wait for the save confirmation, then press **Ctrl+C** in the Terminal window.

If the browser does not open automatically, use the private local link printed in the Terminal window.

For detailed use and development notes, see [Preregistration App/README.md](Preregistration%20App/README.md). Licence information is in [LICENSE](LICENSE) and [TEMPLATE-LICENSE.md](TEMPLATE-LICENSE.md).
