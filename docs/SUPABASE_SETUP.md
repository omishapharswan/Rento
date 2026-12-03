# Supabase setup

1. Create a project (region Mumbai). Save the database password. Turn off the Data API if offered.
2. SQL Editor: run backend/schema.sql once.
3. Connect > Session pooler: copy the URI (port 5432).
4. PowerShell: D:\Rento\scripts\setup_db.ps1

Outputs: backend/.env (never commit), docs/DB_ACTUAL_SCHEMA.txt (column and enum dump).

Admin role (SQL Editor): update users set role='admin' where email='...';
