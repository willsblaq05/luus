# Luus Interiors

A website concept for Luus Interiors, organized as a separate frontend and backend.

## Project layout

- `frontend/` — Vite + React + TypeScript website, assets, and frontend scripts
- `backend/` — FastAPI application, database, uploads, and seed data

The frontend includes a private content manager at `/admin` for creating, editing, and deleting projects and catalogue items, including image uploads. The home and portfolio pages load project content from the backend API. The public `/catalogue` section lists available furniture and décor items and links to WhatsApp enquiries. Run both services for portfolio, catalogue, and admin access.

## Completion phases

1. **Content foundation — complete:** PostgreSQL, Alembic, project API, and seeded portfolio.
2. **Admin — complete:** authenticated project/product CRUD and image uploads.
3. **Public catalogue — implemented:** listing, filters, item details, and WhatsApp enquiries. Add catalogue items through `/admin` to populate it.
4. **Launch handoff — pending client inputs:** confirm the real domain, approve project names/categories/copy and image use, and provide final contact details before deployment.

## Frontend

```powershell
cd frontend
npm install
npm run dev
npm run build
```

Open `http://localhost:5173/admin` to manage content.

## Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
alembic upgrade head
python seed.py
python -m pytest
uvicorn app.main:app --reload --port 8001
```

The API runs at `http://localhost:8001`; interactive docs are at `/docs`, and `/api/health` checks API and database readiness. PostgreSQL is required in every environment. Configure `DATABASE_URL` with a PostgreSQL URL such as `postgresql+psycopg://luus_app:password@127.0.0.1:5432/luus`. Alembic owns schema changes; create a revision with `alembic revision --autogenerate -m "describe change"`, review it, then apply with `alembic upgrade head`. The frontend reads `VITE_API_URL` if set, otherwise it uses `http://localhost:8001`.

Set unique `ADMIN_PASSWORD` and `SECRET_KEY` values before deployment. `backend/.env.example` lists supported settings, including environment, logging, and connection-pool controls. If connecting to a PostgreSQL database whose tables were created outside Alembic, back it up and inspect its schema before migrating; it may need `alembic stamp head` instead of `alembic upgrade head`.

For local setup, create a dedicated `luus_app` login and `luus` database in PostgreSQL, then put that role's URL-encoded password in `DATABASE_URL` in `backend/.env`. Do not use the PostgreSQL superuser for the application.

Before deployment, set `VITE_API_URL` to the deployed API origin and `VITE_SITE_URL` to the final public domain in `frontend/.env`. The production build applies the site URL to the canonical tag, Open Graph image, robots file, and sitemap. Set `CORS_ORIGINS` in `backend/.env` to the deployed frontend origin, run Alembic migrations during release, and use persistent storage for PostgreSQL backups and uploaded images. Configure the static host to serve `index.html` for client-side routes.

For hosting configuration, see [DEPLOYMENT.md](./DEPLOYMENT.md). Live deployment has not been performed.
