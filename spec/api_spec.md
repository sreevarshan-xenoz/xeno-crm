# API Specifications - Xeno Mini CRM

## CRM Service (Core)

### 1. Data Ingestion
- `POST /customers`: Bulk or single ingestion of shoppers.
- `POST /orders`: Ingestion of order events.

### 2. Segmentation
- `GET /segments`: List segments.
- `POST /segments`: Create a segment (filters can be provided manually or via AI assist).
- `POST /segments/ai-suggest`: AI endpoint that takes natural language and returns structured JSON filters.

### 3. Campaigns
- `POST /campaigns`: Create a campaign draft.
- `POST /campaigns/{id}/generate-message`: AI endpoint to draft message copy based on segment context.
- `POST /campaigns/{id}/send`: Triggers the send process to the Channel Stub.

### 4. Webhooks
- `POST /webhook/receipt`: Endpoint for the Channel Stub to call back with status updates.

---

## Channel Stub Service

### 1. Delivery
- `POST /send`: Receives communication details.
    - Payload: `{ "to": "...", "message": "...", "channel": "...", "callback_url": "...", "metadata": "..." }`
    - Response: `202 Accepted` (Processes asynchronously).

### 2. Simulation Logic
The Stub Service will:
1. Receive request.
2. Wait a random interval (2s - 10s).
3. Call `callback_url` with a simulated event (e.g., `READ` at `T+5s`).
