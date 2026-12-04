# Testing

- Unit tests: cd backend; .\.venv\Scripts\python.exe -m pytest tests -q
- DB smoke test: .\scripts\run_smoke.ps1
- The smoke test runs only when DATABASE_URL is set. It writes temporary smoke.* users to that database and deletes them afterwards.
- Leftover rows: cd backend; .\.venv\Scripts\python.exe cleanup_smoke_data.py
- Request fields: docs/API_CONTRACT.txt
