param(
    [switch] $StageOnly
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$stage = Join-Path ([IO.Path]::GetTempPath()) ('artex-portfolio-' + [guid]::NewGuid().ToString('N'))
$release = Join-Path $repo 'release'
$version = 'v1.0.0'
New-Item -ItemType Directory -Path $stage | Out-Null
$fonts = New-Item -ItemType Directory -Path (Join-Path $stage 'fonts')

foreach ($asset in @('index.html', 'styles.css', 'demo.js', 'README.md', 'NOTICE.md', 'RELEASE.md')) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $asset) -Destination $stage
}
Copy-Item -LiteralPath (Join-Path $repo 'LICENSE') -Destination $stage
Copy-Item -LiteralPath (Join-Path $repo 'web/LICENSE') -Destination (Join-Path $stage 'WEB-LICENSE')
$reports = New-Item -ItemType Directory -Path (Join-Path $stage 'docs/examples') -Force
Copy-Item -LiteralPath (Join-Path $repo 'docs/examples/vulnerability-report-th.md') -Destination $reports.FullName
Copy-Item -LiteralPath (Join-Path $repo 'docs/defensive-reporting-policy-th.md') -Destination $reports.Parent.FullName
foreach ($fontFile in @('LICENSE', 'noto-sans-thai-thai-wght-normal.woff2')) {
    Copy-Item -LiteralPath (Join-Path $repo "web/public/fonts/noto-sans-thai/$fontFile") -Destination $fonts.FullName
}

$sourceZip = Join-Path $stage 'source.zip'
$sourceEntries = Get-ChildItem -LiteralPath $stage | Select-Object -ExpandProperty FullName
Compress-Archive -LiteralPath $sourceEntries -DestinationPath $sourceZip

if ($StageOnly) {
    Write-Output $stage
    return
}

$screenshots = New-Item -ItemType Directory -Path (Join-Path $stage 'screenshots')
foreach ($file in @('dashboard-th.png', 'report-th.png', 'demo-th.png')) {
    Copy-Item -LiteralPath (Join-Path $repo "docs/screenshots/$file") -Destination $screenshots.FullName
}
New-Item -ItemType Directory -Path $release -Force | Out-Null
$destination = Join-Path $release "artex-defensive-portfolio-$version.zip"
$releaseEntries = Get-ChildItem -LiteralPath $stage | Select-Object -ExpandProperty FullName
Compress-Archive -LiteralPath $releaseEntries -DestinationPath $destination -Force
Write-Output $destination
