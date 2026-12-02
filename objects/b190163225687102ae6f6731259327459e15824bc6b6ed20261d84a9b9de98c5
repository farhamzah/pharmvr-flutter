$ErrorActionPreference='Stop'
$root=$PSScriptRoot
$url='http://127.0.0.1:9017/lobby'
$entry=(Get-Content -Raw -LiteralPath (Join-Path $root 'release/MANIFEST.json') | ConvertFrom-Json).entry
function Read-Preview {
  try { (Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2).Content } catch { '' }
}
$page=Read-Preview
if(!$page){
  Start-Process -FilePath (Get-Command node -ErrorAction Stop).Source -WorkingDirectory $root -ArgumentList 'preview-server.cjs' -WindowStyle Hidden
  for($i=0;$i -lt 15 -and !$page;$i++){Start-Sleep -Milliseconds 350; $page=Read-Preview}
}
if(!$page.Contains($entry)){throw 'Port 9017 tidak menyajikan kandidat R03-F-R03-02-R02.'}
Start-Process $url

