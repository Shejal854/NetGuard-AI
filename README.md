
# NetGuard AI

A context-aware firewall dashboard with real-time threat detection, ML-powered anomaly detection, automated email alerts, and threat heatmap visualization.

---

## Overview

NetGuard AI is a full-stack network security platform that lets administrators monitor live traffic, manage firewall rules across multiple dimensions (domain, IP, application, host), and detect anomalous behavior using a machine learning model. The system provides a real-time dashboard for visualizing threats, reviewing logs, and configuring automated alerts.

---

## Screenshots

### Dashboard
Overview of network security activity, blocked threats, severity statistics, and traffic trends.

![NetGuard AI Dashboard](Dashboard.png)

### Threat Monitoring
Monitor detected threats with severity levels, source IPs, protocols, ML anomaly scores, and blocking actions.

![Threat Monitoring](threatMonitor.png)

### Live Logs
Real-time network traffic logs showing allowed, blocked, and suspicious activities.

![Live Logs](livelogs.png)

### Threat Heatmap
Visualize threat activity patterns across different days and hours to identify peak attack periods.

![Threat Heatmap](heatmap.png)


## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, Chart.js, Socket.io-client |
| Backend | Node.js, Express, Socket.io |
| Database | MongoDB (Mongoose) |
| Machine Learning | Python, scikit-learn, Flask |
| Alerts | Nodemailer (Email) |
| Authentication | JWT |

---

## Features

- Real-time firewall rule management across domain, IP, application, and host levels
- ML-based anomaly detection using an Isolation Forest model
- Automated email alerts triggered on high and critical severity threats
- Threat heatmap visualization showing activity patterns by day and hour
- Live traffic monitoring and log streaming via Socket.io
- JWT-based authentication with role-based access control
- Centralized audit log system for tracking firewall activity

---

## Project Structure

```
netguard-ai/
├── frontend/      React.js dashboard
├── backend/       Node.js + Express API
└── ml/            Python anomaly detection service
```

---

## Getting Started

### Prerequisites

- Node.js v18 or higher
- Python 3.9 or higher
- MongoDB (local or cloud instance)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/netguard-ai.git
cd netguard-ai
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 3. ML service setup

```bash
cd ml
pip install -r requirements.txt
python app.py
```

### 4. Frontend setup

```bash
cd frontend
npm install
npm start
```

The dashboard will be available at `http://localhost:3000`.

---

## Environment Variables

Configure the following in `backend/.env`. See `backend/.env.example` for the full template.

| Variable | Description |
|----------|-------------|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `SMTP_HOST` / `SMTP_PORT` | SMTP server settings for email alerts |
| `SMTP_USER` / `SMTP_PASS` | Email account credentials (Gmail App Password recommended) |
| `ALERT_EMAIL_TO` | Recipient address for threat notifications |
| `ML_SERVICE_URL` | URL of the Python ML service |

---

## How It Works

1. Network traffic is monitored and simulated in real time through the backend's traffic engine.
2. Each packet is scored by the ML service to determine an anomaly likelihood.
3. Threats above a configured severity threshold trigger an email alert and are logged to the dashboard.
4. Administrators can view live logs, threat history, and a heatmap of activity, and manage firewall rules directly from the dashboard.

---

## License

This project is intended for educational and portfolio purposes.


