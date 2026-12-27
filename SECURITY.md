# Security Before Pushing

## Configure the application

Set these environment variables in the deployment platform; do not commit their values:

- `DJANGO_SECRET_KEY`: a unique, high-entropy secret for this deployment.
- `DJANGO_DEBUG`: set to `false` in production (the default).
- `DJANGO_ALLOWED_HOSTS`: comma-separated hostnames served by the deployment.
- `DJANGO_CSRF_TRUSTED_ORIGINS`: comma-separated full origins, including `https://`, when needed.
- `DJANGO_EMAIL_BACKEND`: optional; production defaults to SMTP, local development defaults to console output.

For local development, set `DJANGO_DEBUG=true`. Django generates a temporary secret if `DJANGO_SECRET_KEY` is not set. Set a stable local key if you need sessions to survive server restarts.

Production settings redirect HTTP to HTTPS, enable secure session and CSRF cookies, and enable one-year HSTS. HSTS subdomain inclusion and browser preload are intentionally not enabled by default; enable them only after confirming every affected hostname is HTTPS-only. If TLS terminates at a reverse proxy, configure Django's trusted proxy setting only when that proxy strips untrusted forwarded headers.

## Before the first push

1. Initialize Git and inspect `git status --short` and `git ls-files` before pushing. Confirm `.env`, `db.sqlite3`, `venv/`, `node_modules/`, and any uploaded/private files are not staged.
2. Search the complete commit history for credentials. If a secret was committed, rotate it; deleting it in a later commit does not remove it from history.
3. Run `python manage.py check --deploy` with production environment variables configured.
4. Enable GitHub secret scanning and push protection for the repository.