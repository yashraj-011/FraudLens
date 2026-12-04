# FraudLens REST API Documentation

Base URL: `http://localhost:5000/api`

## Health & Discovery
- **`GET /api/health`**
  - **Description**: Returns server health, timestamp, and database connectivity status.
  - **Response 200**:
    ```json
    {
      "status": "ok",
      "timestamp": "2026-11-19T03:00:00.000Z",
      "database": "connected"
    }
    ```

- **`GET /api/fraud-types`**
  - **Description**: Returns all supported fraud categories, counts of sample records, and associated metadata.

## Incident Reporting & Management
- **`POST /api/incidents`**
  - **Description**: Submit a new anonymous or authenticated fraud incident report.
  - **Request Body**:
    ```json
    {
      "title": "Trading group with blocked withdrawal",
      "fraud_category": "Investment Scam",
      "incident_date": "2025-03-08",
      "platform": "WhatsApp",
      "loss_range": "₹20,000 - ₹50,000",
      "start_description": "Contacted via WhatsApp group offering stock tips...",
      "progression_description": "Small initial returns were shown on screen...",
      "conclusion_description": "Withdrawal was locked unless tax fee paid...",
      "actions_taken": "Contacted bank helpline",
      "category_questions": {
        "initial_returns": "Yes",
        "additional_investment": "Yes",
        "withdrawal_blocked": "Yes"
      },
      "is_anonymous": true,
      "consent_to_share": true,
      "session_token": "usr_session_abc123"
    }
    ```
  - **Response 201**:
    ```json
    {
      "success": true,
      "data": {
        "id": "e4b2d5a1-...",
        "public_reference": "FL-25-X7K9",
        "message": "Incident reported successfully and privacy-screened.",
        "matches_count": 3,
        "highest_similarity": 87
      }
    }
    ```

- **`GET /api/incidents`**
  - **Description**: Browse public, privacy-screened incidents with search and filter parameters.
  - **Query Params**: `search`, `category`, `platform`, `outcome`, `page`, `limit`

- **`GET /api/incidents/:id`**
  - **Description**: Get single incident details (public or authorized by session token).

- **`GET /api/incidents/:id/matches`**
  - **Description**: Run explainable matching engine against eligible incidents for a given report.
  - **Response 200**:
    ```json
    {
      "incident_reference": "FL-25-X7K9",
      "highest_score": 87,
      "matching_attributes": ["WhatsApp contact", "Initial profits", "Blocked withdrawal"],
      "differing_attributes": ["No release fee reported"],
      "matches": [
        {
          "id": "FL-240184",
          "score": 91,
          "category": "Investment Scam",
          "platform": "WhatsApp",
          "summary": "Contacted through a messaging group with an offer...",
          "stages": ["WhatsApp contact", "Initial profits", "More funds requested", "Withdrawal blocked"],
          "outcome": "₹48,000 reported loss"
        }
      ]
    }
    ```

## Knowledge Base, Journey & Safety Guidance
- **`GET /api/knowledge-base/journeys/:category`**
  - **Description**: Retrieves attack journey progression stages for specified category (e.g. Investment Scam 6 stages, Sextortion 5 stages).

- **`GET /api/knowledge-base/patterns`**
  - **Description**: Retrieves curated fraud pattern library with warning signs and technique tags.

- **`GET /api/safety/:category`**
  - **Description**: Retrieves prioritized 4-step emergency action plan and Indian official cybercrime resources (1930, cybercrime.gov.in).

## Moderation & Admin
- **`GET /api/admin/incidents`**
  - **Description**: Retrieves review queue for moderators with automated flags (duplicate signals, sensitive PII detected).
- **`PATCH /api/admin/incidents/:id`**
  - **Description**: Update publication status (`published`, `hidden`, `pending`) or redaction status.

