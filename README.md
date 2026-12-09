# 💰 SpendWise — Full-Stack Expense Tracker

A personal finance web app with user authentication, expense CRUD,
category charts, and Docker deployment.

## Tech Stack
- **Backend:** Python, Flask, SQLAlchemy, Flask-Login
- **Database:** SQLite (dev) / PostgreSQL (Docker)
- **Frontend:** HTML, CSS, JavaScript, Chart.js
- **DevOps:** Docker, Docker Compose
- **Security:** Password hashing, CSRF protection, session auth

## Local Run (SQLite)

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python run.py