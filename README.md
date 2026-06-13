# Xeno Mini CRM - AI-Native Campaign Orchestrator

This is an AI-native Mini CRM built for the Xeno Engineering Take-Home Assignment. It helps consumer brands segment shoppers using AI and run personalized campaigns across WhatsApp, SMS, Email, and RCS.

## 🚀 Features

- **AI-Native Segmentation:** Use natural language to define customer segments (e.g., "High spenders from Mumbai").
- **AI-Assisted Campaigns:** Generate personalized message templates for different segments and channels.
- **Two-Service Loop:** A CRM core that orchestrates sends and a separate Stub Service that simulates asynchronous delivery callbacks.
- **Live Performance Dashboard:** Real-time funnel metrics tracking Sent, Delivered, Read, and Clicked events.

## 🛠️ Tech Stack

- **Backend:** FastAPI (Python) + SQLModel (SQLAlchemy)
- **Database:** PostgreSQL
- **Frontend:** Next.js + Tailwind CSS + Lucide React
- **AI Engine:** OpenAI GPT-4o

## 📦 Project Structure

```text
/backend          # Core CRM API
/stub-service     # Simulated Channel Provider
/frontend         # Marketer Dashboard
/spec             # Technical Specifications & Documentation
```

## 🚥 Getting Started

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python scripts/seed_data.py  # Seed mock shoppers and orders
uvicorn main:app --reload --port 8000
```

### 2. Channel Stub Setup
```bash
cd stub-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🏗️ Architecture: The Loop
1. **CRM** sends a payload to **Stub Service** via `POST /send`.
2. **Stub Service** acknowledges and processes asynchronously.
3. **Stub Service** waits a simulated delay, then calls **CRM** via `POST /webhook/receipt`.
4. **CRM** updates stats and the UI reflects changes live.

## 📄 License
MIT
