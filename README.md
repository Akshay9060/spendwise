# 💰 SpendWise — Full-Stack Expense Tracker

A personal finance web app with user authentication, expense CRUD, category charts, and Docker deployment.

<img width="490" height="650" alt="Screenshot 2026-12-09 162550" src="https://github.com/user-attachments/assets/7ad0df99-2a7e-4329-bb42-b019c33610da" />


## 🌐 Live Demo
**View the live app here:** [https://spendwise-3xyk.onrender.com] 

## ✨ Features
- 🔐 **User Authentication:** Secure registration and login with hashed passwords (Werkzeug).
- 💸 **Expense CRUD:** Add, edit, and delete expenses with real-time UI updates.
- 📊 **Interactive Charts:** Visualize spending by category (Doughnut chart) and monthly trends (Line chart) using Chart.js.
- 🛡️ **Security:** CSRF protection on all forms and API endpoints.
- 📱 **Responsive UI:** Clean, modern design that works on desktop and mobile.
- 🐳 **Dockerized:** Fully containerized for easy deployment with PostgreSQL.

## 🛠️ Tech Stack
- **Backend:** Python 3.11, Flask, SQLAlchemy, Flask-Login
- **Database:** PostgreSQL (Production) / SQLite (Local dev)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js
- **DevOps:** Docker, Docker Compose, Render (Deployment)
- **Security:** Password hashing, CSRF protection, session auth

## 🚀 Local Development

### 1. Clone the repository
```bash
git clone https://github.com/Akshay9060/spendwise.git
cd spendwise
