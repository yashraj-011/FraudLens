# FraudLens Full-Stack Architecture

## 1. System Overview
FraudLens is an incident-based cyber and financial fraud pattern recognition and safety recommendation platform. It operates on an explainable, privacy-preserving model:
- **Client Layer (React + Vite + Tailwind CSS)**: High-fidelity reproduction of the Figma reference UI, providing anonymous reporting workflows, interactive similarity comparisons, attack journey timeline analysis, and educational safety guidance.
- **Application Server Layer (Node.js + Express)**: Secure REST API responsible for request validation, privacy screening/PII redaction, explainable TF-IDF + multi-attribute incident similarity scoring, synthetic evaluation dataset generation, and moderation queue handling.
- **Data Persistence Layer (Supabase PostgreSQL)**: Normalized relational database schema with Row Level Security (RLS), private-by-default incident publication policies, and structured knowledge bases for fraud journeys and Indian emergency helplines.

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 19 + Vite + Tailwind CSS)"]
        UI[Figma-Accurate UI Components]
        Router[React Router 7]
        State[Incident & Session Context]
        APIClient[Axios REST API Client]
    end

    subgraph Server ["Backend (Node.js + Express)"]
        RouterAPI[REST Router & Controllers]
        Validation[Zod Request Validation]
        Redaction[PII Sanitizer & Privacy Screener]
        Matcher[TF-IDF + Attribute Similarity Engine]
        DBService[Supabase Data Access Layer]
    end

    subgraph Storage ["Database (Supabase PostgreSQL)"]
        IncidentsTable[incidents (private by default)]
        MatchesTable[incident_matches]
        KnowledgeBaseTable[fraud_knowledge_base]
        FeedbackTable[incident_feedback]
    end

    UI --> Router
    Router --> State
    State --> APIClient
    APIClient -->|HTTPS REST| RouterAPI
    RouterAPI --> Validation
    Validation --> Redaction
    Redaction --> Matcher
    Matcher --> DBService
    DBService --> IncidentsTable
    DBService --> MatchesTable
    DBService --> KnowledgeBaseTable
    DBService --> FeedbackTable
```

## 2. Component Design & Directory Structure
```
FraudLens/
├── figma-reference/       # Preserved original Figma Make React reference
├── frontend/              # Client application
│   ├── public/assets/
│   └── src/
│       ├── assets/        # SVG brand assets & icons
│       ├── components/    # Reusable UI widgets (Header, Charts, Cards, Timeline)
│       ├── layouts/       # AppShell (Sidebar, Topbar) and PublicLayout
│       ├── pages/         # 11 Discovered Screens
│       ├── routes/        # App routing configuration
│       ├── services/      # Axios API client integrations
│       ├── context/       # Incident & Session React context
│       ├── styles/        # Global styles preserving Figma CSS tokens
│       └── utils/         # Formatters & helpers
├── backend/               # REST API service
│   ├── src/
│   │   ├── config/        # Environment and Supabase client config
│   │   ├── controllers/   # Route handler controllers
│   │   ├── routes/        # Express route definitions
│   │   ├── services/      # Similarity engine, privacy sanitizer, incident service
│   │   ├── middleware/    # Rate limiting, error handler, security headers
│   │   ├── validators/    # Zod validation schemas
│   │   ├── utils/         # TF-IDF math, vector scoring, logging
│   │   └── app.js         # Express app entrypoint
│   └── package.json
├── database/              # Supabase PostgreSQL schema, migrations, seeds
│   ├── migrations/
│   ├── seeds/
│   └── schema.sql
├── docs/                  # Project documentation & comparison logs
└── README.md
```

## 3. Explainable Similarity Matching Algorithm
Instead of opaque or expensive external LLM calls, FraudLens uses a transparent, explainable multi-attribute matching algorithm:
1. **Category Filter & Gate**: High weight given to matching fraud categories (`UPI or Payment Fraud`, `Investment Scam`, `Phishing`, etc.).
2. **Text Similarity (TF-IDF + Cosine Similarity)**: Analyzes reported incident description, initial contact method, and resolution barriers.
3. **Structured Attribute Jaccard Matching**:
   - Platform similarity (`WhatsApp`, `Telegram`, `Instagram`, etc.)
   - Payment method match (`UPI`, `Wire Transfer`, `Crypto`, `Credit Card`, `None`)
   - Fraud techniques match (`Advance fee`, `Urgency`, `Fake portal`, `Impersonation`)
   - Journey stage overlap (`Unexpected contact`, `Initial returns`, `Blocked withdrawal`, etc.)
4. **Composite Score Formulation**:
   $$\text{Score} = w_{\text{cat}} \cdot S_{\text{cat}} + w_{\text{text}} \cdot S_{\text{text}} + w_{\text{attr}} \cdot S_{\text{attr}} + w_{\text{stages}} \cdot S_{\text{stages}}$$
   With weights: Category (0.25), Text TF-IDF (0.35), Attributes (0.20), Journey Stages (0.20).
5. **Transparency & Caveats**: Results explicitly inform users that similarity is not proof of identical criminal authorship, but rather a correlation of modus operandi.

