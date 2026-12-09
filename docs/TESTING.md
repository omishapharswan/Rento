# Testing

- Backend unit and API tests: `cd backend && python -m pytest -q`
- DB smoke test (Windows): `.\scripts\run_smoke.ps1`. Runs only when DATABASE_URL is set; it creates temporary smoke.* users and deletes them afterwards.
- Leftover smoke rows: `cd backend && python cleanup_smoke_data.py`
- Frontend: `cd frontend && npm run lint && npm run typecheck && npm run build`
- Request fields for every endpoint: `docs/API_CONTRACT.txt` (regenerate with `python backend/dump_contract.py`)

Manual end-to-end check: log in as the demo renter and request a booking, log in as the demo shop and accept it, then open the admin overview (range "Today") and confirm the booking and success counts went up.
