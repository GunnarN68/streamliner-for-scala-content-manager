[CmdletBinding()]
param(
    [string]$OutputDirectory
)

$ErrorActionPreference = 'Stop'
$repoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if (-not $OutputDirectory) {
    $OutputDirectory = Join-Path $repoRoot 'dist'
}
$outputPath = [System.IO.Path]::GetFullPath($OutputDirectory)
$manifest = Get-Content -LiteralPath (Join-Path $repoRoot 'manifest.json') -Raw | ConvertFrom-Json
$version = [string]$manifest.version
if ($version -notmatch '^\d+(\.\d+){0,3}$') {
    throw "Invalid Chrome extension version: $version"
}

$source = Get-Content -LiteralPath (Join-Path $repoRoot 'streamliner.user.js') -Raw
$escapedVersion = [regex]::Escape($version)
if ($source -notmatch "(?m)^// @version\s+$escapedVersion\s*$" -or
    $source -notmatch "(?m)^\s*var VERSION = '$escapedVersion';\s*$") {
    throw 'The userscript and manifest versions do not agree.'
}
if ($source -match '(?m)^// @(homepageURL|supportURL|downloadURL|updateURL)\s+.*pcherna') {
    throw 'The userscript still has an operational link to the upstream repository.'
}

$files = @(
    'manifest.json',
    'streamliner.user.js',
    'popup.html',
    'popup.js',
    'icons/icon16.png',
    'icons/icon32.png',
    'icons/icon48.png',
    'icons/icon128.png',
    'README.md',
    'LICENSE'
)
foreach ($relativePath in $files) {
    if (-not (Test-Path -LiteralPath (Join-Path $repoRoot $relativePath) -PathType Leaf)) {
        throw "Missing package file: $relativePath"
    }
}
$installTemplate = Join-Path $repoRoot 'packaging/INSTALL.md'
if (-not (Test-Path -LiteralPath $installTemplate -PathType Leaf)) {
    throw 'Missing installation guide template.'
}

New-Item -ItemType Directory -Path $outputPath -Force | Out-Null
$packageName = "Streamliner-$version"
$zipPath = Join-Path $outputPath "$packageName.zip"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zipStream = [System.IO.File]::Open($zipPath, [System.IO.FileMode]::Create)
try {
    $archive = [System.IO.Compression.ZipArchive]::new(
        $zipStream, [System.IO.Compression.ZipArchiveMode]::Create, $false)
    try {
        foreach ($relativePath in $files) {
            $entryPath = "$packageName/$relativePath"
            $entry = $archive.CreateEntry($entryPath, [System.IO.Compression.CompressionLevel]::Optimal)
            $inputStream = [System.IO.File]::OpenRead((Join-Path $repoRoot $relativePath))
            try {
                $entryStream = $entry.Open()
                try { $inputStream.CopyTo($entryStream) }
                finally { $entryStream.Dispose() }
            }
            finally { $inputStream.Dispose() }
        }

        $installText = (Get-Content -LiteralPath $installTemplate -Raw -Encoding UTF8).Replace('{{VERSION}}', $version)
        $installBytes = [System.Text.UTF8Encoding]::new($false).GetBytes($installText)
        $entry = $archive.CreateEntry("$packageName/INSTALL.md", [System.IO.Compression.CompressionLevel]::Optimal)
        $entryStream = $entry.Open()
        try { $entryStream.Write($installBytes, 0, $installBytes.Length) }
        finally { $entryStream.Dispose() }
    }
    finally { $archive.Dispose() }
}
finally { $zipStream.Dispose() }

$zip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
try {
    $actual = @($zip.Entries | ForEach-Object { $_.FullName } | Sort-Object)
    $expected = @($files + 'INSTALL.md' | ForEach-Object { "$packageName/$_" } | Sort-Object)
    if (($actual -join "`n") -ne ($expected -join "`n")) {
        throw 'Package contents differ from the expected file list.'
    }
}
finally { $zip.Dispose() }

Write-Output $zipPath
