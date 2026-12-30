param([string]$Name = 'S17-Huishui-4.0.0-Windows')
$ErrorActionPreference = 'Stop'
if ($Name -notmatch '^[\w.-]+$') { throw 'Use a simple package name.' }
$root = (Get-Item -LiteralPath (Join-Path $PSScriptRoot '..')).FullName
$dist = Join-Path $root 'dist'
[void][IO.Directory]::CreateDirectory($dist)
$out = Join-Path $dist ($Name+'.zip')
if (Test-Path -LiteralPath $out) { throw 'That archive already exists. Choose a new package name.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$includeFiles = @('.gitignore','README.md','package.json')
$files = @($includeFiles | ForEach-Object { Get-Item -LiteralPath (Join-Path $root $_) })
$files += @(Get-ChildItem -LiteralPath $root -File -Filter '*.cmd')
foreach ($dir in 'src','web','scripts','profiles','test','docs','examples','reports') {
  $files += @(Get-ChildItem -LiteralPath (Join-Path $root $dir) -Recurse -File)
}
$prefix = 'S17-Huishui-3D/'
$entries = [ordered]@{}
$zip = [IO.Compression.ZipFile]::Open($out,[IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($f in $files | Sort-Object FullName) {
    $rel = $f.FullName.Substring($root.Length+1).Replace('\','/')
    if ($rel -match '(^|/)(data|dist|node_modules|\.env|private)(/|$)|\.(sqlite.*|log|tmp|bak)$') {throw "Unexpected file $rel"}
    if ($f.Attributes -band [IO.FileAttributes]::ReparsePoint) {throw "Link refused: $rel"}
    $path=$prefix+$rel
    $level=if ($f.Extension -in '.png','.jpg','.mp4','.webp','.glb','.zip','.bin') {[IO.Compression.CompressionLevel]::NoCompression} else {[IO.Compression.CompressionLevel]::Optimal}
    $entries[$path]=(Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$f.FullName,$path,$level)
  }
}finally{ $zip.Dispose() }
$verify = [IO.Compression.ZipFile]::OpenRead($out)
$hasher = [Security.Cryptography.SHA256]::Create()
try {
  if ($verify.Entries.Count -ne $entries.Count) {throw 'Count mismatch'}
  foreach ($entry in $verify.Entries) {
    $stream = $entry.Open()
    try{$hash=([BitConverter]::ToString($hasher.ComputeHash($stream))).Replace('-','')}
    finally{$stream.Dispose()}
    if ($entries[$entry.FullName] -ne $hash) {throw "File mismatch: $($entry.FullName)"}
  }
}finally{$verify.Dispose();$hasher.Dispose()}
$archiveHash = (Get-FileHash -LiteralPath $out -Algorithm SHA256).Hash
[IO.File]::WriteAllText(($out+'.sha256'),$archiveHash+'  '+[IO.Path]::GetFileName($out)+[Environment]::NewLine)
Write-Output "$($entries.Count) verified files, $((Get-Item -LiteralPath $out).Length) bytes, $archiveHash"
Write-Output $out
