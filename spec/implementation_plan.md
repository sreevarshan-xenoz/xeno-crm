# Implementation Plan (Final) - Xeno Mini CRM

## Goal
Build and deploy a functional, AI-native Mini CRM with a FastAPI backend and a React/Next.js frontend.

## Architecture
- **Backend:** FastAPI + PostgreSQL + SQLModel
- **Frontend:** Next.js + Tailwind CSS
- **AI:** OpenAI GPT-4o for segment generation and message drafting
- **Channel Loop:** Dedicated Stub Service with async callbacks

## Phased Build
1. **Infrastructure:** Docker Compose for local PG, basic FastAPI boilerplate.
2. **Data Layer:** Schema implementation and "AI-Seeder" for mock data.
3. **Segmentation:** Filter UI + AI intent-to-filter bridge.
4. **Campaigns:** Template drafting + Send integration.
5. **The Callback Loop:** Implementing the Channel Stub and CRM Receipt API.
6. **Dashboard:** Basic analytics and performance tracking.
7. **Deployment:** Hosted live product.
