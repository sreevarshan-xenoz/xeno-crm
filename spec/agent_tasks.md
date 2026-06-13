# Agent Execution Checklist: Xeno Mini CRM

This file serves as the source of truth for autonomous agents. **Follow steps sequentially.** Do not skip validation.

## Phase 1: Foundation & Infrastructure
- [x] **Step 1.1:** Create project root structure:
    - `/backend` (FastAPI CRM)
    - `/frontend` (Next.js)
    - `/stub-service` (FastAPI Channel Stub)
    - `/shared` (Common types/schemas if applicable)
- [x] **Step 1.2:** Initialize Backend:
    - Setup `main.py`, `models.py`, `database.py`.
    - Configure SQLModel/SQLAlchemy connection to PostgreSQL.
- [x] **Step 1.3:** Initialize Stub Service:
    - Create a lean FastAPI app with a `/send` endpoint.
- [x] **Step 1.4:** Initialize Frontend:
    - Scaffold Next.js project with Tailwind CSS and `lucide-react`.

## Phase 2: Data & AI Seeding
- [x] **Step 2.1:** Implement Database Models based on `spec/database_schema.md`.
- [x] **Step 2.2:** Create `scripts/seed_data.py`:
    - Use AI to generate 100+ realistic shoppers and 500+ orders.
    - Script must populate `customers` and `orders` tables.
- [x] **Step 2.3:** Verify data ingestion via simple `GET` endpoints.

## Phase 3: AI-Assisted Segmentation
- [x] **Step 3.1:** Create Backend Segment logic:
    - Implement a filter engine that parses JSON rules into SQL queries.
- [x] **Step 3.2:** Implement AI Route `POST /segments/ai-suggest`:
    - Prompt GPT-4o to return a structured filter JSON from a string like "high spenders".
- [x] **Step 3.3:** Build Frontend Segment View:
    - Table of customers with a "Filter" bar.
    - "AI Help" button that calls the backend suggester.

## Phase 4: Campaign Loop (The Heart)
- [x] **Step 4.1:** Build Campaign UI:
    - Select Segment -> Select Channel -> "AI Draft Message" -> Review -> Send.
- [x] **Step 4.2:** Implement CRM Send Logic:
    - Iterate through segment, call Stub Service `POST /send` for each.
- [x] **Step 4.3:** Implement Stub Service Loop:
    - Use `BackgroundTasks` to wait 2-5 seconds.
    - Randomly pick a status (DELIVERED/READ/CLICKED).
    - Call CRM `POST /webhook/receipt`.
- [x] **Step 4.4:** Implement CRM Receipt Handler:
    - Update `CommunicationLog` status and `last_event_at`.

## Phase 5: Dashboard & Performance
- [x] **Step 5.1:** Aggregate Metrics:
    - Backend route to calculate counts (Sent, Delivered, Opened, etc.) per campaign.
- [x] **Step 5.2:** Build Stats UI:
    - Funnel visualization or simple card metrics.
- [x] **Step 5.3:** Final E2E Test:
    - Run a campaign and watch metrics update live as callbacks arrive.

## Phase 6: Deployment & Handover
- [x] **Step 6.1:** Add a `README.md` with setup instructions.
- [x] **Step 6.2:** Final check against `spec/requirements.md`.
