# Supabase Database Design

## 1. Schema Overview & Relational Model
The database is designed with PostgreSQL on Supabase, strictly adhering to principles of privacy by design, least privilege, and normalized schema structure.

```mermaid
erDiagram
    INCIDENTS ||--o{ INCIDENT_MATCHES : "has matches"
    INCIDENTS ||--o{ INCIDENT_FEEDBACK : "receives"
    FRAUD_KNOWLEDGE_BASE ||--o{ INCIDENTS : "categorizes"

    INCIDENTS {
        uuid id PK
        string public_reference UK
        string session_token
        string fraud_category
        string title
        text description
        text sanitized_description
        date incident_date
        string contact_channel
        string platform
        jsonb fraud_techniques
        string payment_method
        string loss_range
        jsonb fraud_journey_stages
        jsonb warning_signs
        string source_type
        string verification_status
        string publication_status
        boolean is_anonymous
        boolean consent_to_share
        timestamp created_at
        timestamp updated_at
    }

    INCIDENT_MATCHES {
        uuid id PK
        uuid incident_id FK
        uuid matched_incident_id FK
        float similarity_score
        jsonb matching_features
        jsonb differing_features
        timestamp created_at
    }

    FRAUD_KNOWLEDGE_BASE {
        uuid id PK
        string fraud_category
        string stage_name
        int stage_order
        text stage_description
        string warning_sign
        text recommendation
        string official_resource_name
        string official_resource_url
        timestamp updated_at
    }

    INCIDENT_FEEDBACK {
        uuid id PK
        uuid incident_id FK
        string feedback_type
        text comment
        timestamp created_at
    }
```

## 2. Row Level Security (RLS) & Privacy Model
1. **Private by Default**:
   - Every newly reported incident has `publication_status = 'private'` and `verification_status = 'unverified'`.
   - The user who submitted the report can retrieve it using their unique, unpredictable `public_reference` (e.g., `FL-25-X7K9`) combined with their local `session_token`.
2. **Public Incident Browsing**:
   - Anonymous or public users can only query records where `publication_status = 'published'`.
   - Only `sanitized_description` (with emails, phone numbers, and full bank accounts scrubbed) is exposed publicly.
3. **Admin Moderation**:
   - Moderation actions require service-role authentication (accessed solely through the Node.js backend). Service-role keys are never exposed to the frontend.

## 3. Indexing Strategy
- `CREATE INDEX idx_incidents_category ON incidents(fraud_category);`
- `CREATE INDEX idx_incidents_publication ON incidents(publication_status);`
- `CREATE INDEX idx_incidents_public_ref ON incidents(public_reference);`
- `CREATE INDEX idx_matches_incident_id ON incident_matches(incident_id);`
- `CREATE INDEX idx_kb_category ON fraud_knowledge_base(fraud_category);`

