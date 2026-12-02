# File Index

- README.md: project overview
- PROJECT_NOTES.md: decisions and architecture notes
- REQUIREMENTS.md: feature tracking
- FILE_INDEX.md: list of files and their purpose
- DEVELOPMENT_LOG.md: completed and pending work
- .gitignore: files excluded from Git
- backend/schema.sql: PostgreSQL + PostGIS database schema (tables, enums, indexes, double-booking constraint)
- backend/requirements.txt: Python dependencies for backend and ML
- backend/app/main.py: FastAPI entry point with CORS and /health
- backend/app/core/config.py: environment settings
- backend/app/core/database.py: SQLAlchemy engine and session
- backend/.env.example: template for backend/.env (never commit .env)
