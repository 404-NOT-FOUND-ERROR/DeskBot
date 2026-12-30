# Run from PowerShell 7 after generating the exhibition with npm run models.
param([string]$Folder)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
if (-not $Folder) {
  $root = Split-Path -Parent $PSScriptRoot
  $version = (Get-Content -LiteralPath (Join-Path $root 'package.json') -Raw -Encoding utf8 | ConvertFrom-Json).version
  $Folder = Join-Path $root ('dist/Huishui-' + $version + '-models')
}
$directory = Get-Item -LiteralPath $Folder
if (-not $directory.PSIsContainer -or ($directory.Attributes -band [IO.FileAttributes]::ReparsePoint)) {throw 'Expected a local exhibit folder.'}
$dest = $directory.FullName + '.zip'
if ((Test-Path -LiteralPath $dest) -or (Test-Path -LiteralPath ($dest + '.sha256'))) {throw 'Use a new output name.'}
$inventory = 'SHA256SUMS.txt'
$manifest = Join-Path $directory.FullName $inventory
$files = [ordered]@{}
$files[$inventory] = (Get-FileHash -LiteralPath $manifest -Algorithm SHA256).Hash
foreach ($row in Get-Content -LiteralPath $manifest -Encoding utf8) {
  if ($row -notmatch '^([0-9a-f]{64})  ([\p{L}\p{N}_. -]+(?:/[\p{L}\p{N}_. -]+){0,2}\.(?:glb|json|txt|html))$') {throw 'Unexpected manifest record.'}
  $name = $Matches[2]
  if ($files.Contains($name) -or $name.Contains('..')) {throw "Ambiguous filename $name"}
  $files[$name] = $Matches[1]
}
$prefix = $directory.Name + '/'
$archive = [IO.Compression.ZipFile]::Open($dest,[IO.Compression.ZipArchiveMode]::Create,[Text.Encoding]::UTF8)
try {
  foreach ($name in $files.Keys) {
    $f = $directory
    foreach ($part in $name.Split('/')) {
      $f = Get-Item -LiteralPath (Join-Path $f.FullName $part)
      if ($f.Attributes -band [IO.FileAttributes]::ReparsePoint) {throw "Link refused $name"}
    }
    if ($f.PSIsContainer) {throw "Expected a file $name"}
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$f.FullName,$prefix+$name,[IO.Compression.CompressionLevel]::Optimal)
  }
} finally { $archive.Dispose() }
$check = [IO.Compression.ZipFile]::OpenRead($dest)
$hasher = [Security.Cryptography.SHA256]::Create()
try {
  if ($check.Entries.Count -ne $files.Count) {throw 'Entry count mismatch'}
  foreach ($name in $files.Keys) {
    $s = $check.GetEntry($prefix+$name).Open()
    try { $actual = [BitConverter]::ToString($hasher.ComputeHash($s)).Replace('-','') }
    finally { $s.Dispose() }
    if ($actual -ne $files[$name]) {throw "Archive mismatch $name"}
  }
} finally { $check.Dispose(); $hasher.Dispose() }
$digest = (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash
[IO.File]::WriteAllText($dest+'.sha256',$digest+'  '+[IO.Path]::GetFileName($dest)+[Environment]::NewLine)
Write-Output "$($files.Count) verified files, $((Get-Item -LiteralPath $dest).Length) bytes, $digest"
Write-Output $dest
