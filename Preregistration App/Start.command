#!/bin/bash
set -u
cd -- "$(dirname -- "$0")" || exit 1

find_python() {
    local candidate status
    existing_python=0
    for candidate in python3 python /opt/homebrew/bin/python3 /usr/local/bin/python3 \
        /opt/homebrew/bin/python3.14 /usr/local/bin/python3.14 \
        /Library/Frameworks/Python.framework/Versions/*/bin/python3 \
        "$HOME"/miniconda3/bin/python "$HOME"/anaconda3/bin/python \
        "$HOME"/.pyenv/shims/python3; do
        "$candidate" -E -s -c 'import sys; sys.exit(42) if not ((3, 11) <= sys.version_info[:2] < (4, 0)) else None; import ssl, http.server' >/dev/null 2>&1
        status=$?
        if [[ "$status" = 0 ]]; then
            python_cmd="$candidate"
            return 0
        elif [[ "$status" = 42 ]]; then
            existing_python=1
        fi
    done
    return 1
}

installer_dir=
trap 'if [[ -n "$installer_dir" ]]; then rm -f -- "$installer_dir/python.pkg"; rmdir -- "$installer_dir"; fi' EXIT
if ! find_python; then
    echo '[SETUP] Python 3.11 or later was not detected.'
    choice=n
    if [[ "$existing_python" = 1 ]]; then
        echo '[INFO] An older Python installation was detected. Install a supported version manually.'
    else
        read -r -p '[ACTION] Download and open the verified Python.org installer for macOS? [y/N] ' choice || exit 1
    fi
    if [[ "$choice" =~ ^[Yy]([Ee][Ss])?$ ]]; then
        installer_dir="$(mktemp -d)" || exit 1
        package="$installer_dir/python.pkg"
        echo '[SETUP] Downloading Python 3.14.10 from Python.org and verifying the package.'
        if /usr/bin/curl --disable --fail --silent --show-error --proto '=https' --tlsv1.2 --max-time 300 \
            https://www.python.org/ftp/python/3.14.10/python-3.14.10-macos11.pkg -o "$package" &&
           [[ "$(/usr/bin/shasum -a 256 "$package" | /usr/bin/cut -d ' ' -f 1)" = 286c7018aa2730f6747ca433dccdc2b31be45f078a9ea0ffa44d5f06368fd2d7 ]] &&
           /usr/sbin/spctl --assess --type install "$package"; then
            echo '[ACTION] Follow the prompts in the macOS Installer window.'
            /usr/bin/open -W "$package" || echo '[INFO] The installer could not be opened.'
        else
            echo '[INFO] Package download or verification failed. Automatic installation was skipped.'
        fi
    fi
    echo '[MANUAL] If needed, install Python from https://www.python.org/downloads/macos/.'
    echo '[WAIT] Checking for a compatible installation every 5 seconds. Press Ctrl+C to cancel.'
    until find_python; do sleep 5; done
fi
echo '[OK] Python is ready. This project has no third-party packages to install.'
script=serve.py
if [[ "${1:-}" = deploy ]]; then script=deploy.py; shift; fi
if [[ -z "$installer_dir" ]]; then exec "$python_cmd" -E -s "$script" "$@"; fi
"$python_cmd" -E -s "$script" "$@"
