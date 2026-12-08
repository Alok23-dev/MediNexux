# Installation, Execution & Deployment Guide

## 1. Prerequisites
- Python 3.11+ (verified on Python 3.13.1)
- Node.js 18+ (verified on Node v22.21.1)
- PostgreSQL 16+ (optional locally via SQLite fallback; required for production / Docker)

---

## 2. Backend & ML Setup

```powershell
# 1. Create and activate virtual environment
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Configure environment
Copy-Item .env.example .env
# Edit .env with your PostgreSQL password or use sqlite:///./multi_disease.db for instant local testing

# 4. Download real public datasets & run EDA
python ml/data/download_datasets.py
python ml/eda/run_eda.py

# 5. Train & evaluate all 4 models across all 5 diseases
python -m ml.training.train_models

# 6. Run ML/BioBERT/XAI & FastAPI Integration tests
pytest ml/tests/ backend/tests/ -v

# 7. Start FastAPI backend
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

FastAPI interactive OpenAPI/Swagger documentation is available at:
- `http://127.0.0.1:8000/docs`
- `http://127.0.0.1:8000/redoc`

---

## 3. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Access the application at `http://localhost:5173`.

### Demo Accounts (Seeded Automatically on First Backend Startup)
- **Demo Patient:** `patient@medai.local` / `PatientDemo@123`
- **Demo Doctor:** `doctor@medai.local` / `DoctorDemo@123`

---

## 4. PostgreSQL & Alembic Migrations

To connect your local PostgreSQL instance:
1. Create database `multi_disease_db`:
   ```sql
   CREATE DATABASE multi_disease_db;
   ```
2. Update `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL=postgresql+psycopg2://postgres:<YOUR_PASSWORD>@localhost:5432/multi_disease_db
   ```
3. Run Alembic or start FastAPI (`create_all` initializes tables on startup).

---

## 5. Docker Deployment

```powershell
cd docker
docker compose up --build -d
```
- Frontend: `http://localhost:80`
- Backend API: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`
