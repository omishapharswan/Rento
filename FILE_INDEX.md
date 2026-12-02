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
- frontend/src/types/index.ts: Shop and Vehicle types
- frontend/src/lib/mockData.ts: sample shops until backend is ready
- frontend/src/lib/api.ts: axios client and getShops()
- frontend/src/components/ShopCard.tsx: shop card component
- frontend/src/app/page.tsx: home page with search and filter
