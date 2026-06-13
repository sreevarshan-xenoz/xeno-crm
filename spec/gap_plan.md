# Gap Analysis & Implementation Plan — Xeno Mini CRM

> Generated: June 10, 2026
> Based on comparison between `spec/` requirements and actual codebase state.

---

## 1. Executive Summary

The project has a **strong architectural scaffold** (two-service callback loop, AI-assisted segmentation, campaign orchestration) but has **critical gaps in end-to-end connectivity**. The core loop works in isolation but **cannot be demonstrated through the UI** because segments cannot be saved and stats cannot be seen after a campaign launch.

**Priority order:** Fix the demo-ability gaps first, then add the missing AI features.

---

## 2. Gap Inventory

### 🔴 Critical (blocks end-to-end demo)

| # | Gap | File(s) | Root Cause |
|---|---|---|---|
| G1 | **Segments can't be saved from UI** | `frontend/components/SegmentBuilder.tsx`, `backend/main.py` | SegmentBuilder previews segments but has no "Save Segment" button. `POST /segments` exists on backend but frontend never calls it. |
| G2 | **CampaignStats not wired into CampaignManager** | `frontend/components/CampaignManager.tsx`, `frontend/components/CampaignStats.tsx` | CampaignStats component exists but is never rendered. User can't see campaign performance after launch. |
| G3 | **Background task session bug** | `backend/campaign_router.py` | `orchestrate_send()` receives a `session` from the FastAPI dependency generator. By the time the background task executes, the session may be closed. Must create a new session inside the task. |

### 🟡 High (missing required features)

| # | Gap | File(s) | Root Cause |
|---|---|---|---|
| G4 | **No data ingestion API** | `backend/main.py` | `POST /customers` and `POST /orders` listed in `api_spec.md` but never implemented. Only seed script + GET endpoints exist. |
| G5 | **AI message drafting not built** | `backend/ai_router.py`, `frontend/components/CampaignManager.tsx` | `POST /campaigns/{id}/generate-message` listed in `api_spec.md` but not implemented. CampaignManager has no "AI Draft" button. |
| G6 | **Recency filter is a no-op** | `backend/segment_engine.py` | `last_order_days_gt` filter has a bare `pass`. Segment queries by recency don't work. |

### 🟢 Medium (polish & correctness)

| # | Gap | File(s) | Root Cause |
|---|---|---|---|
| G7 | **Status enum mismatch** | `backend/models.py`, `stub-service/main.py` | Models define `OPENED` but stub never emits it. The simulation lifecycle should include `OPENED`. |
| G8 | **Hardcoded localhost URLs** | All frontend components | `http://localhost:8000` hardcoded in fetch calls. Won't work in production/deployment. |

---

## 3. Implementation Plan (Ordered)

### Phase A: Backend Fixes (G3, G4, G5, G6, G7)

#### A1 — Fix session handling in campaign_router.py
- **Problem:** `orchestrate_send()` receives a `Session` object from FastAPI's `Depends(get_session)`. Background tasks run after the response is sent, and the session generator may have been garbage-collected.
- **Fix:** Create a new `Session(engine)` inside the background task function instead of accepting it as a parameter.
- **Files:** `backend/campaign_router.py`

#### A2 — Add data ingestion endpoints
- Add `POST /customers` (single/bulk customer creation)
- Add `POST /orders` (order creation linked to customer ID)
- **Files:** `backend/main.py`

#### A3 — Add AI message draft endpoint
- Add `POST /campaigns/{id}/generate-message` to `ai_router.py`
- Accept segment context + channel, return AI-generated copy
- **Files:** `backend/ai_router.py`

#### A4 — Fix recency filter
- Implement `last_order_days_gt` (and add `last_order_days_lt`) filter logic
- Query: customers whose most recent order is older than N days
- **Files:** `backend/segment_engine.py`

#### A5 — Fix OPENED status in stub
- Update `stub-service/main.py` to include `OPENED` in the simulation lifecycle
- Reconcile order: SENT → DELIVERED → OPENED → READ → CLICKED
- **Files:** `stub-service/main.py`

### Phase B: Frontend Fixes (G1, G2, G5, G8)

#### B1 — Save Segment button
- Add "Save Segment" button + name input to SegmentBuilder
- Call `POST /segments` with the current filters
- Navigate to CampaignManager or show success toast
- **Files:** `frontend/components/SegmentBuilder.tsx`

#### B2 — AI Draft Message button in CampaignManager
- Add "AI Draft" button next to message template textarea
- Call `POST /campaigns/{id}/generate-message` (or a stateless endpoint)
- Fill in the template textarea with the result
- **Files:** `frontend/components/CampaignManager.tsx`

#### B3 — Wire CampaignStats into CampaignManager
- After launching a campaign, render CampaignStats with the campaign ID
- Show stats below the campaign list or as a side panel
- **Files:** `frontend/components/CampaignManager.tsx`

#### B4 — Replace hardcoded localhost
- Create an API base URL constant/config
- Use env var `NEXT_PUBLIC_API_URL` with fallback
- Update all fetch calls across components
- **Files:** `frontend/components/CampaignManager.tsx`, `frontend/components/CampaignStats.tsx`, `frontend/components/SegmentBuilder.tsx`

---

## 4. End-to-End Demo Flow (Post-Fix)

```
1. User opens app → sees SegmentBuilder with customers loaded
2. User types "High spenders" → clicks "Generate Segment" → AI returns filters
3. User sees filtered customers → enters segment name → clicks "Save Segment"
4. User navigates to Campaign Manager → selects saved segment
5. User selects channel (WhatsApp) → clicks "AI Draft Message" → copy appears
6. User clicks "Launch Campaign" → campaign status shows SENDING
7. Stats dashboard appears → auto-polls every 2 seconds
8. Stub service simulates delivery → callbacks arrive → stats update live
```

---

## 5. Scale & Tradeoff Notes (for interview)

**What was consciously deferred:**
- Job queue (Celery/BullMQ) — simple `BackgroundTasks` is fine for take-home scope
- Real provider integration — explicitly out of scope per brief
- Role-based auth — unnecessary for a marketer-facing demo
- Complex journey orchestration — single-campaign send is the right scope

**What would change at scale:**
- Segment execution would move to a read replica with materialized views
- Campaign sends would use a distributed queue with retry/dead-letter semantics
- Event ingestion would use idempotency keys to handle duplicate callbacks
- Analytics would be pre-aggregated in a columnar store (ClickHouse/TinyBird)
