# System Design - Xeno Mini CRM

## High-Level Architecture
The system consists of three main components acting in a loop:

1. **CRM Application (FastAPI + React):** The core intelligence layer.
2. **PostgreSQL Database:** The persistent store for shoppers, orders, and logs.
3. **Channel Stub Service:** An isolated service simulating messaging providers.

```mermaid
graph TD
    A[Marketer UI] -->|Manage| B[CRM API]
    B -->|Query/Store| C[(PostgreSQL)]
    B -->|AI Request| D[OpenAI GPT-4o]
    B -->|Send Campaign| E[Channel Stub]
    E -->|Simulate Delay| F[Background Task]
    F -->|Async Callback| B[CRM Receipt API]
```

## AI Integration Points
- **Segment Suggester:** A "Classic UI" filter bar with a "Suggest via AI" button. It maps natural language (e.g., "Frequent shoppers") into a structured JSON filter.
- **Message Drafter:** A "Generate Content" button in the campaign creator. It uses customer metadata and channel constraints to create personalized copy.

## Scaling Strategy (Take-Home Assumptions)
- **Current Scope:** Single-instance FastAPI, synchronous database writes, simple background tasks.
- **Production Scale:** Distributed workers (Celery/RabbitMQ) for campaign execution, read-replicas for segmentation queries, and a dedicated analytics engine (Snowflake/ClickHouse) for tracking performance.

## Reliability & Fault Tolerance
- **Idempotency:** The `/webhook/receipt` endpoint will handle duplicate status updates based on a unique message ID.
- **Retries:** In a production environment, the Channel Stub would implement exponential backoff if the CRM callback URL is unreachable.
