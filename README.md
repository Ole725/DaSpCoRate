# DaSpCoRate – Dance Sport Competition Rating

**DaSpCoRate** ist eine mobile-first Webanwendung zur Digitalisierung von Trainingswettkämpfen im Tanzsport. Trainer können Paare verwalten, Trainingseinheiten (Sessions) anlegen und Bewertungen über mehrere Runden live erfassen; Paare sehen ihre Trainingshistorie, Rundenstile und Leistungsentwicklung ein.

## Tech-Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, `react-router-dom` 7, `axios`, `recharts`, `react-hot-toast`
- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2.1, Pydantic 2, PyMySQL, `bcrypt`, `PyJWT`, `fastapi-mail`
- **Datenbank:** **MySQL 8.4 LTS** (`caching_sha2_password`, `utf8mb4_0900_ai_ci`)
- **Infrastruktur:** Docker / Docker Compose (lokal), Google Cloud Run + Cloud SQL (`europe-west3` Backend/DB, `europe-west4` Frontend mit kostenlosen Domain-Mappings)

## Lokaler Start

### Voraussetzungen
- Docker mit Docker Compose (`docker compose version`)
- Eine `.env`-Datei im Projekt-Root (Werte **ohne** umschließende Anführungszeichen für Docker `--env-file`)

### Mit Docker Compose starten
```bash
docker compose up --build
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **Swagger UI (nur lokal aktiv):** http://localhost:8000/docs

### Ersten Admin anlegen
```bash
docker exec -it daspcorate-backend python scripts/create_admin.py --email admin@example.com --password 'dein-passwort'
```

## Tests (Backend)
```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt pytest
pytest -q tests/test_api_smoke.py
```

## Wichtige Hinweise
- **Session-Dauer:** `ACCESS_TOKEN_EXPIRE_MINUTES=180` (3 Stunden – ausreichend für ein komplettes Training).
- **Pagination:** Trainer laden im Live-Werten nur die aktuelle Session (ohne Zeilen-Limit); Paare laden zuerst die letzten 10 vollständigen Trainings und laden weitere beim Scrollen nach (`GET /api/v1/ratings/me/sessions`).
- **Dokumentation in Produktion:** `/docs`, `/redoc` und `/api/v1/openapi.json` werden in Cloud Run automatisch deaktiviert (`ENABLE_DOCS=False`).

## Lizenz
MIT-Lizenz – siehe [LICENSE.md](LICENSE.md).
