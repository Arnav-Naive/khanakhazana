# Khana Khazana (Django + Tailwind CSS v4)

A clean, beginner-friendly **Django 6.1.4** restaurant website styled with **Tailwind CSS v4.3.5** via `@tailwindcss/cli`.

It uses **zero database models or auth** so you can quickly understand how Django URLs, views, templates, `GET` query filters, `POST` + CSRF forms, static files, and a tiny vanilla JS `localStorage` cart fit together.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Django `6.1.4` (Python 3.13) |
| Config / Secrets | `python-dotenv` `1.2.5` + `.env` |
| Styling | Tailwind CSS `4.3.5` + `@tailwindcss/cli` |
| Data (demo) | Plain Python module (`core/data.py`) — 14 Indian dishes (`₹`), 3 demo orders |
| Cart (demo) | Vanilla JS (`core/static/core/js/cart.js`) using browser `localStorage` |
| Font | Google Fonts (`Pacifico` with `Brush Script MT`, `cursive` fallback) |

---

## Project Structure

```text
khanakhazanaDJ/
├── manage.py                       # Django CLI entry point
├── requirements.txt                # Python dependencies (Django, python-dotenv)
├── package.json                    # npm scripts (dev / build) & Tailwind v4 devDependencies
├── package-lock.json               # Locked npm versions
├── .env                            # Local secrets (gitignored — never commit)
├── .env.example                    # Safe template for env variables
├── .gitignore                      # Excludes .env, venv/, node_modules/, db.sqlite3, etc.
├── SECURITY.md                     # Pre-push security checklist
├── khanakhazana/                   # Project configuration package
│   ├── settings.py                 # Env loading, installed apps, middleware, static config
│   ├── urls.py                     # Root URL router (admin + includes core.urls)
│   └── wsgi.py / asgi.py           # Production entry points
└── core/                           # Main Django app
    ├── apps.py                     # AppConfig ("core")
    ├── data.py                     # Static menu dishes, categories & sample tracking orders
    ├── urls.py                     # 6 routes: home, menu, tracking, reservation, contact, cart
    ├── views.py                    # Simple GET/POST views passing context to templates
    ├── static/core/
    │   ├── css/
    │   │   ├── input.css           # Tailwind v4 source CSS (edit this!)
    │   │   └── main.css            # Compiled output CSS served by Django (do NOT hand-edit)
    │   ├── js/
    │   │   └── cart.js             # localStorage cart, navbar badge sync, toast & bill math
    │   └── images/                 # Optional image assets
    └── templates/core/
        ├── base.html               # Shared HTML shell (head, main.css, navbar, footer, cart.js)
        ├── home.html               # Hero, highlights, category chips & 4 signature dishes
        ├── menu.html               # Full 14-dish menu with ?q=, ?category=, and ?veg=1 filters
        ├── cart.html               # localStorage cart page with qty controls & demo checkout
        ├── tracking.html           # Order lookup via ?order=KK-1001 (4-step progress tracker)
        ├── reservation.html        # Table booking POST form with {% csrf_token %}
        ├── contact.html            # Contact POST form with {% csrf_token %}
        └── components/
            ├── navbar.html         # Reusable responsive header with search & live cart badge
            └── dish_card.html      # Reusable dish card included by home.html and menu.html
```

---

## Pages & What Each One Teaches

| Route | URL Name | Template | Django / Web Concept Shown |
| --- | --- | --- | --- |
| `/` | `home` | `home.html` | Template inheritance, list filtering, `{% include ... with dish=dish %}` |
| `/menu/` | `menu` | `menu.html` | `GET` query params (`?q=`, `?category=`, `?veg=1`) & empty states |
| `/tracking/` | `tracking` | `tracking.html` | Dictionary lookup via `GET ?order=KK-1001` (`KK-1001`, `KK-1002`, `KK-1003`) |
| `/reservation/` | `reservation` | `reservation.html` | `POST` form handling with `{% csrf_token %}` & confirmation banner |
| `/contact/` | `contact` | `contact.html` | `POST` form handling with `{% csrf_token %}` |
| `/cart/` | `cart` | `cart.html` | Client-side state in `localStorage`, live navbar badge, GST & delivery fee math |

---

## Request–Response Flow

```mermaid
flowchart LR
    Browser["Browser<br/>GET /menu/?category=mains&veg=1"] --> RootURL["khanakhazana/urls.py<br/>include('core.urls')"]
    RootURL --> AppURL["core/urls.py<br/>path('menu/', menu, name='menu')"]
    AppURL --> View["core/views.py<br/>menu(request)"]
    View --> Data["core/data.py<br/>DISHES & CATEGORIES"]
    View --> MenuTpl["menu.html extends base.html<br/>includes dish_card.html & navbar.html"]
    MenuTpl --> HTML["Rendered HTML"]
    HTML --> Assets["GET /static/core/css/main.css<br/>GET /static/core/js/cart.js"]
    Assets --> Finder["AppDirectoriesFinder<br/>core/static/core/..."]
```

Key takeaways for revision:
- **`khanakhazana/urls.py`** delegates root traffic `""` to `core.urls`.
- **`core/urls.py`** maps URL paths to functions in **`core/views.py`** and assigns each a `name` so templates use `{% url 'menu' %}` instead of hardcoded strings.
- **`core/views.py`** reads `request.GET` (search/filter/tracking) or `request.POST` (reservation/contact) and calls `render(request, template_name, context)`.
- **`base.html`** wraps every page via `{% extends "core/base.html" %}`, injects `navbar.html`, loads compiled `main.css`, and loads `cart.js` with `defer`.
- **No database needed yet** — once you're ready to graduate from static demo data, replace `core/data.py` with models in `core/models.py`, run `makemigrations` + `migrate`, and register them in `core/admin.py`.

---

## Environment Variables Setup

`khanakhazana/settings.py` loads `.env` relative to `BASE_DIR`:

```python
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `DJANGO_DEBUG` | `false` | Set `true` locally (`1`, `true`, `yes` accepted). Disables HTTPS-only redirects & secure cookies in dev. |
| `DJANGO_SECRET_KEY` | Auto-generated in dev; required in prod | Cryptographic signing key for sessions & CSRF tokens. |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1,[::1]` | Comma-separated hostnames in production. |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | `""` | Comma-separated `https://...` origins for production POST requests. |
| `DJANGO_EMAIL_BACKEND` | Console (dev) / SMTP (prod) | Optional email backend override. |

Create your local `.env`:

```powershell
Copy-Item .env.example .env
```

---

## Local Setup & Run Commands

### 1. Python Environment (venv / conda note)

- This machine's existing `venv/` was built from **Anaconda Python 3.13** (`C:\Users\fatin\anaconda3\python.exe`). On another machine or restricted shell, recreate `venv` using your standard Python installation.
- **Standard venv (Windows PowerShell):**
  ```powershell
  python -m venv venv
  .\venv\Scripts\Activate.ps1
  pip install -r requirements.txt
  ```
- **If using Conda:**
  ```powershell
  conda activate <your-env-name>
  pip install -r requirements.txt
  ```

### 2. Environment File & Node Dependencies

```powershell
Copy-Item .env.example .env
npm install
```

### 3. Run Both Dev Processes (Two Terminals)

**Terminal 1 — Tailwind CSS v4 watcher:**
```powershell
npm run dev
```

**Terminal 2 — Django dev server:**
```powershell
python manage.py runserver
```

Open `http://127.0.0.1:8000/`.

### One-Off Production CSS Build

```powershell
npm run build
```

### Quick Verification Commands

```powershell
python manage.py check
python manage.py findstatic core/css/main.css
```

---

## How Tailwind CSS v4 + `@tailwindcss/cli` Works With Django

1. **`core/static/core/css/input.css`** is the source entry file:
   ```css
   @import "tailwindcss";
   @source "../../../templates";
   @source "../js";

   @theme {
     --color-cream: #f6ebd2;
     --color-cream-soft: #fbf6ea;
     --color-cream-page: #fdfaf3;
     --color-cream-border: #ead7ad;
     --color-saffron: #c25600;
     --color-saffron-hover: #a64600;
     --color-saffron-badge: #c2410c;
     --font-brand: "Pacifico", "Brush Script MT", cursive;
   }
   ```
   - `@source` paths are resolved relative to `input.css`, so both HTML templates and `cart.js` classes are always scanned even if the CLI runs from another directory.
   - `@theme` tokens become Tailwind utilities (`bg-cream`, `text-saffron`, `border-cream-border`, `font-brand`, etc.) automatically.
2. **`npm run dev`** runs:
   `tailwindcss -i ./core/static/core/css/input.css -o ./core/static/core/css/main.css --watch`
   Every time you save a template, JS file, or `input.css`, Tailwind regenerates `main.css` in milliseconds.
3. **Django serves `main.css`** via `django.contrib.staticfiles` + `AppDirectoriesFinder` (because `"core"` is in `INSTALLED_APPS`). No `STATICFILES_DIRS` is needed for app-level `core/static/` files — you only need `STATICFILES_DIRS` for a project-root `static/` folder.
4. `STATIC_URL = "/static/"` (leading slash) ensures nested routes like `/menu/` still request `/static/core/css/main.css`. `STATIC_ROOT = BASE_DIR / "staticfiles"` prepares `collectstatic` for deployment.

### Tailwind CSS v4 vs v3 (Quick Revision)

| Feature | Tailwind v3 | Tailwind v4 (this repo) |
| --- | --- | --- |
| Config file | `tailwind.config.js` | CSS-first (`@theme` inside `input.css`) |
| Directives | `@tailwind base; @tailwind components; @tailwind utilities;` | Single `@import "tailwindcss";` |
| Content paths | `content: [...]` array in JS | Auto-detection + optional `@source` |
| CLI package | Built into `tailwindcss` | Separate `@tailwindcss/cli` package |
| Engine | PostCSS / JS scanner | Fast Rust Oxide engine |

### Avoiding Stale CSS

- Keep `npm run dev` running while editing templates, or run `npm run build` once after changes.
- Hard-refresh (`Ctrl+Shift+R`) if the browser caches an older `main.css`.
- Verify Django serves the right file with `python manage.py findstatic core/css/main.css`.

---

## Pre-Push Checklist (GitHub Safety)

Before pushing to `https://github.com/Arnav-Naive/khanakhazana.git`:

- [ ] Confirm `.env`, `venv/`, `node_modules/`, `db.sqlite3`, and `staticfiles/` are ignored (`git status --ignored --short`).
- [ ] Run `python manage.py check` (and `python manage.py check --deploy` with production env vars before deploying).
- [ ] Review [SECURITY.md](SECURITY.md).

---

## Natural Next Steps (When You're Ready for Full-Stack)

1. Move `DISHES` and `DEMO_ORDERS` from `core/data.py` into Django models (`core/models.py`) and manage them in Django Admin.
2. Save `reservation` and `contact` form submissions to SQLite instead of echoing them on-screen.
3. Replace browser `localStorage` in `cart.js` with Django sessions (`request.session["cart"]`) so carts and real checkout orders live on the server.
4. Add `core/static/core/images/` dish photography to replace the clean SVG placeholders in `dish_card.html`.
