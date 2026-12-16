# Baut GameCity und startet den Testserver neu (erreichbar unter http://<LAN-IP>:3000).
# Aufruf: powershell -ExecutionPolicy Bypass -File .\update-testserver.ps1
param([int]$Port = 3000)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build fehlgeschlagen - Server bleibt unverandert.' }

$listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
if ($listener) {
  $procId = $listener.OwningProcess
  $chain = @()
  $cur = Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue
  for ($i = 0; $i -lt 4 -and $cur; $i++) {
    if ($cur.CommandLine -match 'server\.ts|npm-cli\.js') { $chain += $cur.ProcessId }
    $cur = Get-CimInstance Win32_Process -Filter "ProcessId=$($cur.ParentProcessId)" -ErrorAction SilentlyContinue
  }
  foreach ($target in $chain) { Stop-Process -Id $target -Force -ErrorAction SilentlyContinue }
  for ($i = 0; $i -lt 20; $i++) {
    if (-not (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)) { break }
    Start-Sleep -Milliseconds 250
  }
}

$env:HOST = '0.0.0.0'
$env:PORT = "$Port"
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npm start' -WorkingDirectory $PSScriptRoot -WindowStyle Hidden

for ($i = 0; $i -lt 40; $i++) {
  Start-Sleep -Milliseconds 500
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:$Port/" -TimeoutSec 3 -UseBasicParsing
    $bundle = ([regex]::Matches($r.Content, 'assets/index-[A-Za-z0-9_-]+\.js') | ForEach-Object { $_.Value }) -join ', '
    Write-Output "Server lauft auf Port $Port mit $bundle"
    exit 0
  } catch { }
}
throw "Server antwortet nicht auf Port $Port."
