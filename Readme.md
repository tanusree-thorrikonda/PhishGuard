# 🛡️ PhishGuard – Static URL Threat Analysis Platform

## 📌 Project Overview

PhishGuard is a web-based phishing URL detection platform designed to analyze suspicious URLs using static URL analysis and heuristic techniques.

It examines URL structures, domain patterns, and potential phishing indicators to estimate the risk associated with a given URL without visiting the destination website.

## 🎯 Problem Statement

Phishing attacks use deceptive URLs to trick users into sharing sensitive information. Many users cannot easily distinguish legitimate websites from malicious links.

PhishGuard aims to provide a simple interface that helps users assess suspicious URLs before visiting them.

## 🎯 Objectives

- Identify potentially suspicious URLs.
- Analyze URL structures and domain patterns.
- Calculate heuristic-based risk scores.
- Classify URLs according to risk levels.
- Maintain scan history.
- Display scan statistics through a dashboard.

## ✨ Key Features

1. **URL Scanner:** Accepts URLs for static analysis.
2. **Risk Score:** Generates a score out of 100.
3. **Risk Classification:** Displays Low, Medium, or High Risk.
4. **Phishing Indicators:** Identifies suspicious URL characteristics.
5. **Scan History:** Stores and displays previous scan results.
6. **Dashboard:** Displays scan statistics and risk summaries.
7. **Safety Recommendations:** Provides guidance based on scan results.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React | Frontend development |
| JavaScript | Frontend functionality |
| Tailwind CSS | User interface styling |
| Python | Backend programming |
| Flask | REST API development |
| SQLite | Database management |
| Git & GitHub | Version control and collaboration |
| Postman | API testing |

## 🏗️ System Architecture

PhishGuard follows a frontend-backend architecture.

1. User enters a URL in the React frontend.
2. Frontend sends the URL to the Flask backend.
3. Backend performs static heuristic analysis.
4. Risk score and indicators are generated.
5. Scan results are stored in SQLite.
6. Results are returned to the frontend.
7. Users can view scan history and dashboard statistics.

## 📂 Project Structure

```text
PhishGuard/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── models/
│   ├── app.py
│   ├── requirements.txt
│   └── database.db
│
├── screenshots/
│
└── README.md
```

*Note: Adjust the structure above to match the actual folders and filenames in your repository.*

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/tanusree-thorrikonda/PhishGuard.git
cd PhishGuard
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python app.py
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in your terminal.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/scan` | Analyze a submitted URL |
| GET | `/api/history` | Retrieve previous scan records |
| GET | `/api/stats` | Retrieve dashboard statistics |

## 📸 Application Screenshots

Add your actual application screenshots inside the `screens