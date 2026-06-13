# Database Schema - Xeno Mini CRM

## Overview
This document defines the PostgreSQL schema for the Xeno Mini CRM. We use `SQLModel` (SQLAlchemy + Pydantic) for our ORM.

## Tables

### 1. Customers
Stores the shopper profile.
- `id`: UUID (Primary Key)
- `name`: String
- `email`: String (Unique)
- `phone`: String
- `metadata`: JSONB (For dynamic behavioral traits like `last_visit_category`)
- `created_at`: DateTime

### 2. Orders
Stores purchase history for behavioral segmentation.
- `id`: UUID (Primary Key)
- `customer_id`: UUID (Foreign Key -> Customers.id)
- `amount`: Float
- `items`: JSONB (List of items purchased)
- `created_at`: DateTime

### 3. Segments
Definitions for target audiences.
- `id`: UUID (Primary Key)
- `name`: String
- `filters`: JSONB (Structured rules, e.g., `{"min_orders": 2, "total_spend_gt": 1000}`)
- `created_at`: DateTime

### 4. Campaigns
Marketing initiatives targeting a segment.
- `id`: UUID (Primary Key)
- `name`: String
- `segment_id`: UUID (Foreign Key -> Segments.id)
- `channel`: Enum (WHATSAPP, SMS, EMAIL, RCS)
- `message_template`: Text
- `status`: Enum (DRAFT, SENDING, COMPLETED)
- `created_at`: DateTime

### 5. CommunicationLogs
The record of each individual message and its simulated lifecycle.
- `id`: UUID (Primary Key)
- `campaign_id`: UUID (Foreign Key -> Campaigns.id)
- `customer_id`: UUID (Foreign Key -> Customers.id)
- `status`: Enum (SENT, DELIVERED, FAILED, OPENED, READ, CLICKED)
- `last_event_at`: DateTime
- `metadata`: JSONB (For provider-specific IDs if needed)
