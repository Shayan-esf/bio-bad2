[CmdletBinding()]
param(
    [string]$JavaHome = 'C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot',
    [string]$AndroidSdk,
    [string]$SdkManager = 'D:\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat',
    [string]$SdkArchives,
    [string]$ServerUrl = 'https://bio.delbandcare.com:9443',
    [switch]$UseSyncedBundle
)

$ErrorActionPreference = 'Stop'

try {
    $parsedServerUrl = [Uri]$ServerUrl
    if (!$parsedServerUrl.IsAbsoluteUri -or $parsedServerUrl.Scheme -ne 'https' -or !$parsedServerUrl.Host) {
        throw 'The server URL must be an absolute HTTPS URL.'
    }
    $ServerUrl = $parsedServerUrl.GetLeftPart([UriPartial]::Authority)
} catch {
    throw "Invalid server URL '$ServerUrl'. Pass an HTTPS origin, for example https://bio.delbandcare.com:9443."
}

if (!$AndroidSdk) {
    $projectSdk = Join-Path (Split-Path $PSScriptRoot -Parent) 'android\.gradle\biopad-sdk'
    if (Test-Path (Join-Path $projectSdk 'build-tools\34.0.0\apksigner.bat')) {
        $AndroidSdk = $projectSdk
    } else {
        $AndroidSdk = 'C:\Android'
    }
}

function Invoke-BuildStep {
    param([string]$Program, [string[]]$Arguments)

    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Program exited with code $LASTEXITCODE."
    }
}

if (!(Test-Path (Join-Path $JavaHome 'bin\javac.exe'))) {
    throw "JDK 21 was not found at $JavaHome. Pass its location with -JavaHome."
}

$env:JAVA_HOME = $JavaHome
$env:ANDROID_HOME = $AndroidSdk
$env:ANDROID_SDK_ROOT = $AndroidSdk
$env:VITE_MOBILE = '1'
$env:VITE_SERVER_URL = $ServerUrl

$requiredSdkPackages = @{
    'platforms;android-35' = 'platforms\android-35\android.jar'
    'build-tools;34.0.0' = 'build-tools\34.0.0\aapt2.exe'
}
$archiveNames = @{
    'platforms;android-35' = 'platform-35_r02.zip'
    'build-tools;34.0.0' = 'build-tools_r34-windows.zip'
}
$missingSdkPackages = @($requiredSdkPackages.Keys | Where-Object {
    !(Test-Path (Join-Path $AndroidSdk $requiredSdkPackages[$_]))
})

if ($missingSdkPackages.Count -gt 0) {
    if ($SdkArchives) {
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        foreach ($package in $missingSdkPackages) {
            $zip = Join-Path $SdkArchives $archiveNames[$package]
            if (!(Test-Path -LiteralPath $zip -PathType Leaf)) {
                $baseName = [IO.Path]::GetFileNameWithoutExtension($archiveNames[$package])
                $duplicateName = '^' + [regex]::Escape($baseName) + '(?:_\d+| \(\d+\))\.zip$'
                $matches = @(Get-ChildItem -LiteralPath $SdkArchives -File -Filter "$baseName*.zip" |
                    Where-Object { $_.Name -match $duplicateName })
                if ($matches.Count -ne 1) {
                    throw "Expected one matching SDK ZIP for $zip. Found $($matches.Count) files with a download suffix."
                }
                $zip = $matches[0].FullName
            }
            $stage = Join-Path ([IO.Path]::GetTempPath()) ('biopad-sdk-' + [guid]::NewGuid())
            try {
                [IO.Compression.ZipFile]::ExtractToDirectory((Get-Item -LiteralPath $zip).FullName, $stage)
                $requiredFile = Split-Path $requiredSdkPackages[$package] -Leaf
                $packageRoot = @(Get-ChildItem -LiteralPath $stage -Directory | Where-Object {
                    (Test-Path (Join-Path $_.FullName $requiredFile)) -and
                    (Test-Path (Join-Path $_.FullName 'source.properties'))
                })
                if ($packageRoot.Count -ne 1) {
                    throw "Unexpected SDK ZIP layout: $zip"
                }
                $destination = Join-Path $AndroidSdk (Split-Path $requiredSdkPackages[$package] -Parent)
                New-Item -ItemType Directory -Path $destination -Force | Out-Null
                Get-ChildItem -LiteralPath $packageRoot[0].FullName -Force |
                    Copy-Item -Destination $destination -Recurse -Force
            } finally {
                $resolvedStage = Resolve-Path -LiteralPath $stage -ErrorAction SilentlyContinue
                if ($resolvedStage -and $resolvedStage.Path -eq [IO.Path]::GetFullPath($stage)) {
                    Remove-Item -LiteralPath $resolvedStage.Path -Recurse -Force
                }
            }
        }
    } else {
        if (!(Test-Path $SdkManager)) {
            throw 'Pass -SdkManager or supply the official Android SDK ZIPs with -SdkArchives.'
        }
        try {
            Invoke-BuildStep $SdkManager (@("--sdk_root=$AndroidSdk") + $missingSdkPackages)
        } catch {
            throw "SDK Manager could not install $($missingSdkPackages -join ', '). If the repository is unreachable, download the official ZIPs and rerun with -SdkArchives. $($_.Exception.Message)"
        }
    }
    foreach ($package in $missingSdkPackages) {
        if (!(Test-Path (Join-Path $AndroidSdk $requiredSdkPackages[$package]))) {
            throw "Android SDK package $package is still missing. Check the SDK Manager output."
        }
    }
}

Push-Location (Join-Path $PSScriptRoot '..')
try {
    if (!$UseSyncedBundle) {
        if (!(Test-Path '.\node_modules\.bin\cap.cmd')) {
            Invoke-BuildStep npm.cmd @('ci')
        }
        Invoke-BuildStep node @('scripts/generate-png-icons.mjs')
        Invoke-BuildStep npm.cmd @('run', 'build')
        Invoke-BuildStep node @('../scripts/catalogue/stage-media.mjs', 'dist')
        Invoke-BuildStep '.\node_modules\.bin\cap.cmd' @('sync', 'android')
    }
    if (!(Test-Path '.\android\app\src\main\assets\public\index.html')) {
        throw 'Android assets are missing. Run the script without -UseSyncedBundle.'
    }
    $fixedServerInBundle = $false
    $passwordLoginInBundle = $false
    foreach ($asset in Get-ChildItem '.\android\app\src\main\assets\public\assets' -Filter '*.js' -File -ErrorAction SilentlyContinue) {
        $source = [IO.File]::ReadAllText($asset.FullName)
        $fixedServerInBundle = $fixedServerInBundle -or $source.Contains($ServerUrl)
        $passwordLoginInBundle = $passwordLoginInBundle -or $source.Contains('/api/login/password/mobile')
        if ($fixedServerInBundle -and $passwordLoginInBundle) { break }
    }
    if (!$fixedServerInBundle) {
        throw "The synced mobile bundle is not pinned to $ServerUrl. Rebuild without -UseSyncedBundle, or pass the matching -ServerUrl."
    }
    if (!$passwordLoginInBundle) {
        throw 'The synced mobile bundle does not support direct BioPad password login. Rebuild without -UseSyncedBundle.'
    }
    Invoke-BuildStep node @('scripts/check-mobile-bundle.mjs')
    Invoke-BuildStep '.\android\gradlew.bat' @('-p', 'android', ':app:assembleDebug')

    $apk = Get-Item '.\android\app\build\outputs\apk\debug\app-debug.apk'
    $apkSigner = Join-Path $AndroidSdk 'build-tools\34.0.0\apksigner.bat'
    Invoke-BuildStep $apkSigner @('verify', $apk.FullName)
    Write-Output $apk.FullName
} finally {
    Pop-Location
}
