$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:PYLAUNCHER_ALLOW_INSTALL = $null
$env:PYTHON_MANAGER_AUTOMATIC_INSTALL = 'false'

function Find-Python {
    $script:OlderPython = $false
    foreach ($scope in 'Machine', 'User') {
        $pathEntries = [Environment]::GetEnvironmentVariable('Path', $scope)
        if ($pathEntries) {
            $paths = ($env:Path + ';' + [Environment]::ExpandEnvironmentVariables($pathEntries)) -split ';'
            $env:Path = ($paths | Select-Object -Unique) -join ';'
        }
    }
    $registryPaths = foreach ($root in 'HKCU:\Software\Python\PythonCore', 'HKLM:\Software\Python\PythonCore', 'HKLM:\Software\WOW6432Node\Python\PythonCore') {
        foreach ($version in Get-ChildItem -LiteralPath $root -ErrorAction SilentlyContinue) {
            $key = Get-Item -LiteralPath ($version.PSPath + '\InstallPath') -ErrorAction SilentlyContinue
            if ($key) {
                $executable = $key.GetValue('ExecutablePath')
                if ($executable) { $executable }
                elseif ($key.GetValue('')) { Join-Path ($key.GetValue('')) 'python.exe' }
            }
        }
    }
    $applications = @(Get-Command py.exe, python.exe, python3.exe -All -CommandType Application -ErrorAction SilentlyContinue)
    $candidates = @($applications | ForEach-Object Source | Where-Object { $_ -notmatch '\\WindowsApps\\' }) +
        @($registryPaths) +
        @(Get-ChildItem -Path "$env:LocalAppData\Programs\Python\Python*\python.exe" -ErrorAction SilentlyContinue |
            ForEach-Object FullName) +
        @(Get-ChildItem -Path "$env:LocalAppData\Python\pythoncore-*\python.exe" -ErrorAction SilentlyContinue |
            ForEach-Object FullName)
    foreach ($candidate in ($candidates | Select-Object -Unique)) {
        if (!$candidate -or !(Test-Path -LiteralPath $candidate -PathType Leaf)) { continue }
        $flags = @()
        if ([IO.Path]::GetFileName($candidate) -eq 'py.exe') { $flags = @('-3') }
        try {
            $code = '"import sys; sys.exit(42) if not ((3, 11) <= sys.version_info[:2] < (4, 0)) else None; import ssl, http.server"'
            $probe = Start-Process -FilePath $candidate -ArgumentList ($flags + @('-E', '-s', '-c', $code)) -WindowStyle Hidden -Wait -PassThru
        } catch {
            continue
        }
        if ($probe.ExitCode -eq 0) { return @{ Path = $candidate; Flags = $flags } }
        if ($probe.ExitCode -eq 42) { $script:OlderPython = $true }
    }
}

$python = Find-Python
if (!$python) {
    Write-Host '[SETUP] Python 3.11 or later was not detected.'
    $winget = Get-Command winget.exe -ErrorAction SilentlyContinue -CommandType Application
    if ($OlderPython) {
        Write-Host '[INFO] An older Python installation was detected. Install a supported version manually.'
    } elseif ($winget) {
        $answer = Read-Host '[ACTION] Install Python 3.14 for this user with Windows Package Manager? [y/N]'
        if ($answer -match '^y(es)?$') {
            Write-Host '[SETUP] Windows Package Manager will verify the downloaded installer.'
            & $winget.Source install --id Python.Python.3.14 --source winget --exact --scope user
            if ($LASTEXITCODE -ne 0) { Write-Host '[INFO] Windows Package Manager did not complete the installation.' }
        }
    } else {
        Write-Host '[INFO] Windows Package Manager is unavailable.'
    }
    Write-Host '[MANUAL] If needed, install Python from https://www.python.org/downloads/windows/.'
    Write-Host '[WAIT] Checking for a compatible installation every 5 seconds. Press Ctrl+C to cancel.'
    while (!($python = Find-Python)) { Start-Sleep -Seconds 5 }
}

Write-Host '[OK] Python is ready. This project has no third-party packages to install.'
$script = 'serve.py'
$arguments = @($args)
if ($arguments.Count -gt 0 -and $arguments[0] -eq 'deploy') {
    $script = 'deploy.py'
    $arguments = @($arguments | Select-Object -Skip 1)
}
$flags = $python.Flags
& $python.Path @flags -E -s $script @arguments
exit $LASTEXITCODE
