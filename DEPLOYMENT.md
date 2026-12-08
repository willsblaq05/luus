# Luus Interiors Deployment

## Services

- FastAPI: Render Web Service
- PostgreSQL: Neon
- Frontend: Cloudflare Pages
- Images: Cloudflare R2

## Neon PostgreSQL

1. Create a PostgreSQL database and a dedicated application role.
2. Set `DATABASE_URL` on Render using the psycopg URL format:
   `postgresql+psycopg://USER:PASSWORD@HOST/DATABASE?sslmode=require`
3. URL-encode password special characters.
4. Never use a PostgreSQL superuser as the application role.

## Render API

Use [render.yaml](./render.yaml) as the Blueprint starting point.

Required environment variables:

- `DATABASE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SECRET_KEY`
- `CORS_ORIGINS`
- `ENVIRONMENT=production`

Optional R2 variables:

- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `R2_PUBLIC_BASE_URL`

Set `CORS_ORIGINS` to the exact Cloudflare Pages origin, with no trailing slash.

Deploy migrations before serving traffic:

```powershell
cd backend
..\.venv\Scripts\python.exe -m alembic upgrade head
```

Provision the initial administrator once:

```powershell
cd backend
..\.venv\Scripts\python.exe provision_admin.py
```

The provisioner reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`, hashes the password with PBKDF2, and creates or activates the administrator.

## Cloudflare R2

1. Create an R2 bucket.
2. Create an API token with read/write access limited to that bucket.
3. Configure the Render R2 environment variables.
4. For public delivery, create an R2 custom/public bucket domain or configure a public custom domain.
5. Set `R2_PUBLIC_BASE_URL` to the origin and do not include a trailing slash.

The backend may remain in local-upload fallback mode until R2 variables are configured.

## Cloudflare Pages

Set the frontend build variables:

- `VITE_API_URL=https://<render-api-host>`
- `VITE_SITE_URL=https://<pages-domain>`

Build command: `npm run build`

Output directory: `dist`

Configure the static host to route unknown paths to `index.html` for React Router.

Because the frontend and API use different origins, production authentication requires:

- HTTPS on both services
- Exact frontend origin in `CORS_ORIGINS`
- Cross-origin credentials enabled
- `ENVIRONMENT=production`
- `Secure=True` and `SameSite=None` cookies

## Verification

After deployment:

1. Open `/api/health`.
2. Run `alembic current` and confirm `0004_testimonials`.
3. Provision the administrator.
4. Sign in at `/admin`.
5. Verify a project publish/unpublish action.
6. Verify public project and testimonial endpoints.
7. Verify image upload against R2.
8. Confirm browser cookies are HTTP-only and CSRF-protected.

## Backups and recovery

- Enable Neon point-in-time recovery or scheduled backups.
- Export R2 objects or enable an appropriate bucket backup strategy.
- Back up environment variable configuration separately through the hosting providers.
- Test migration downgrade and restoration in a staging database before production recovery.
