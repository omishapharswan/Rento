Set-Location D:\omiii\Rento\backend
& .\.venv\Scripts\python.exe dump_contract.py
& .\.venv\Scripts\python.exe -m pytest tests\test_smoke_db.py -v -rs --tb=short
if ($LASTEXITCODE -eq 0) { Write-Host "SMOKE TEST PASSED" } else { Write-Host "SMOKE TEST FAILED" }
Set-Location D:\omiii\Rento
