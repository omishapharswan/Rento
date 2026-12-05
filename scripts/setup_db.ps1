$env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User") + ";C:\Program Files\Git\cmd;C:\Program Files\nodejs"
$ErrorActionPreference = "Continue"
$root = "D:\omiii\Rento"
$backend = "$root\backend"
$py = "$backend\.venv\Scripts\python.exe"

function Hide-Secrets($text) { $text -replace 'postgres(ql)?(\+\w+)?://\S+', '[DATABASE_URL hidden]' }

function Find-BackendScript($name) {
  foreach ($p in @("$backend\$name", "$backend\scripts\$name", "$root\scripts\$name")) {
    if (Test-Path -LiteralPath $p) { return $p }
  }
  return $null
}

function Invoke-Safe($path) {
  $out = & $py $path 2>&1 | ForEach-Object { "$_" } | Out-String
  $code = $LASTEXITCODE
  Write-Host (Hide-Secrets $out)
  return $code
}

Set-Location $root
if (git ls-files backend/.env) { Write-Host "STOP: backend/.env is tracked by git. Run: git rm --cached backend/.env"; exit 1 }
git check-ignore -q backend/.env
if ($LASTEXITCODE -ne 0) { Add-Content -LiteralPath "$root\.gitignore" -Value "`nbackend/.env" }

& $py "$root\scripts\write_env.py"
if ($LASTEXITCODE -ne 0) { Write-Host "STOP: .env not written"; exit 1 }

Set-Location $backend
$env:PYTHONPATH = $backend
$out = & $py -c "import app.main" 2>&1 | ForEach-Object { "$_" } | Out-String
if ($LASTEXITCODE -ne 0) {
  if ($out -match "extra_forbidden|Extra inputs are not permitted") {
    Write-Host "STOP: a settings class rejects extra .env keys. Paste app\core\config.py and app\services\payments.py to me."
  } else {
    Write-Host "STOP: app import failed with the new .env"
    $out -split "`n" | Where-Object { $_ -match "^[\w\.]*(Error|Exception)\b" } | ForEach-Object { Write-Host (Hide-Secrets $_) }
  }
  exit 1
}

$checkDb = Find-BackendScript "check_db.py"
if ($checkDb) {
  if ((Invoke-Safe $checkDb) -ne 0) { Write-Host "STOP: check_db.py failed"; exit 1 }
} else { Write-Host "WARNING: check_db.py not found" }

& $py "$backend\check_schema.py"
if ($LASTEXITCODE -ne 0) { Write-Host "STOP: schema check failed"; exit 1 }

& $py "$backend\check_schema.py" --has-demo
$demo = $LASTEXITCODE
if ($demo -eq 0) { Write-Host "Demo data already present - seed skipped" }
elseif ($demo -eq 3) {
  $seed = Find-BackendScript "seed_demo.py"
  if (-not $seed) { Write-Host "STOP: seed_demo.py not found"; exit 1 }
  if ((Invoke-Safe $seed) -ne 0) { Write-Host "STOP: seed failed (likely a model/schema mismatch). Send me the output."; exit 1 }
  & $py "$backend\check_schema.py" --has-demo
  if ($LASTEXITCODE -ne 0) { Write-Host "STOP: seed ran but demo owner not found"; exit 1 }
} else { Write-Host "STOP: could not check demo data"; exit 1 }

Set-Location $root
Write-Host "Supabase setup finished"
