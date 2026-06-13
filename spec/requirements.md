# Product Requirements - Xeno Mini CRM

## 1. Functional Requirements

### Data Ingestion
- [x] Ingest customer records (name, email, phone).
- [x] Ingest order records linked to customers.
- [x] Support metadata for behavioral attributes.

### Audience Segmentation
- [x] Create segments based on total spend, order frequency, and last purchase date.
- [x] **AI-Native:** Assist marketers in defining these filters using natural language hints.

### Campaign Management
- [x] Create campaigns targeting specific segments.
- [x] Support multiple channels: WhatsApp, SMS, Email, RCS.
- [x] **AI-Native:** Generate personalized message templates for the chosen segment.

### The Channel Loop (Mandatory)
- [x] **CRM Send:** Call an external stub API with communication details.
- [x] **Stub Logic:** Simulate delivery lifecycle (Delivered -> Opened -> Clicked).
- [x] **CRM Ingestion:** Receive asynchronous callbacks to update communication state.

### Performance Insights
- [x] Visualize campaign metrics: Sent, Delivered, Read, Clicked.
- [x] Track performance at both Campaign and Audience levels.

## 2. Non-Functional Requirements
- **Simplicity:** Clean, readable code and minimal dependencies.
- **Deliverability:** Must be hosted and accessible via a public URL.
- **AI Workflow:** The development process itself should be AI-assisted and documented.

## 3. Out of Scope
- Real messaging provider integration (Twilio, Gupshup, etc.).
- Sales pipeline management (Leads, Deals).
- Customer support tickets.
