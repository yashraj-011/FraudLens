# FraudLens — Financial & Cyber Fraud Pattern Intelligence Platform

FraudLens is an incident-based cyber and financial fraud pattern recognition, incident reporting, and safety recommendation platform. It enables individuals to report fraud incidents anonymously, discover similar reported experiences through explainable attribute matching, understand recurring scam journey stages, and receive actionable safety recommendations (including official Indian reporting channels like 1930 and cybercrime.gov.in).

> **Source of Truth**: Built with 100% fidelity from the original Figma reference design (`figma-reference/`).

---

## 1. Project Architecture

```
FraudLens/
├── figma-reference/          # Original Figma Make React design reference (preserved)
├── frontend/                 # React 19 + Vite + Tailwind CSS v4 Client
│   ├── public/               # Static assets & favicon
│   └── src/
│       ├── assets/           # Brand marks & vector icons
│       ├── components/       # Reusable UI components (Icon, Button, Brand, Header)
│       ├── layouts/          # AppShell (Sidebar, Topbar) & Public layout
│       ├── pages/            # 11 Discovered Screens (Landing, Overview, Report, etc.)
│       ├── routes/           # React Router 7 route definitions
│       ├── services/         # Axios API service integrations
│       ├── context/          # Incident & Session context
│       ├── styles/           # CSS design tokens & responsive styling
│       └── utils/            # Helper utilities
├── backend/                  # Node.js + Express REST API
│   ├── src/
│   │   ├── config/           # Environment & Supabase config
│   │   ├── controllers/      # Incident, Stats, & Knowledge controllers
│   │   ├── routes/           # Express router endpoints
│   │   ├── services/         # IncidentService & Matching engine
│   │   ├── middleware/       # Rate limiting, Error handler, Helmet
│   │   ├── validators/       # Zod input validation schemas
│   │   ├── utils/            # PII sanitizer & TF-IDF similarity engine
│   │   ├── tests/            # Unit & Integration test suites
│   │   ├── app.js            # Express application setup
│   │   └── server.js         # HTTP server entrypoint
│   └── package.json
├── database/                 # Supabase PostgreSQL database
│   ├── migrations/           # Versioned SQL migrations
│   ├── seeds/                # Knowledge base & synthetic incident datasets
│   └── schema.sql            # Complete database DDL schema with RLS
├── docs/                     # Comprehensive project documentation
│   ├── figma-design-analysis.md  # Detailed analysis of Figma source of truth
│   ├── architecture.md           # System architecture & similarity algorithms
│   ├── database-design.md        # Relational ERD & RLS policies
│   ├── api-documentation.md      # REST API endpoints & payload specifications
│   └── design-comparison.md      # Screen-by-screen visual fidelity comparison
├── .env.example              # Environment variables template
├── .gitignore
└── README.md
```

---

## 2. Key Features

1. **High-Fidelity Figma Implementation**:
   - Reproduces all 11 design screens: Public Landing, Fraud Intelligence Overview, Guided Incident Reporting, Similar Incidents Matcher, Fraud Journey Mapping, Pattern Library, Safety Center, Fraud Trends Analytics, My Reports, Settings, and Moderation Admin Queue.
   - Retains original Navy/Cyan aesthetic (`#07111f`, `#1769e0`, `#16c8d8`), typography (Manrope & Inter), card dimensions, shadows, and SVG icons.
2. **Anonymous Incident Reporting**:
   - 4-step guided reporting workflow with category selection, narrative sequences, conditional category questions, and privacy toggles.
   - Generates unpredictable reference tracking IDs (`FL-25-XXXX`).
3. **Explainable Similarity Matching Engine**:
   - Combines TF-IDF vector cosine similarity for incident narratives with multi-attribute Jaccard similarity across category, platform, contact channel, payment method, techniques, and journey stages.
   - Transparently highlights shared characteristics and differing attributes.
4. **Automated PII Redaction & Privacy Screening**:
   - Server-side sanitizer scrubs phone numbers, emails, credit cards, Aadhaar/PAN, and secrets before storage or publication.
   - Private-by-default publication policy; user reports remain private until cleared by moderators.
5. **Attack Journey Mapping & Education**:
   - Chronological stage progression maps (e.g. Investment Scam 6 stages, Sextortion 5 stages) with common warning signs and real victim quotes.
6. **Actionable Safety & Indian Official Resources**:
   - Emergency guidance notice, category-specific 4-step action plans, one-touch Cybercrime Helpline `1930` dialing, and National Cyber Crime Reporting Portal (`cybercrime.gov.in`) links.

---

## 3. Quickstart & Setup Instructions

### Prerequisites
- Node.js (v18+ or v22+)
- npm or pnpm

### Backend Setup
1. Open a terminal and navigate to `backend`:
   ```bash
   cd backend
   ```
2. Copy environment template:
   ```bash
   cp ../.env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run tests:
   ```bash
   npm test
   ```
5. Start the API server:
   ```bash
   npm start
   # Server runs on http://localhost:5000
   ```

### Frontend Setup
1. In a new terminal, navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   # App runs on http://localhost:5173
   ```
4. Or build for production:
   ```bash
   npm run build
   ```

---

## 4. Database Setup (Supabase PostgreSQL)
1. In your Supabase project dashboard, open the **SQL Editor**.
2. Run `database/schema.sql` to generate all tables (`incidents`, `incident_matches`, `fraud_knowledge_base`, `incident_feedback`), triggers, and Row Level Security policies.
3. Run `database/seeds/001_knowledge_base.sql` to populate attack journeys and safety guidance.
4. Run `database/seeds/002_synthetic_incidents.sql` to populate synthetic benchmark incidents.
5. Add your `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `backend/.env`.

---

## 5. Testing & Verification

- **Backend Unit & Integration Tests**: 14 tests covering PII sanitization, similarity matching math, API routing, Zod validation, and moderation queue handling. All 14 tests pass.
- **Frontend Production Build**: Vite build compiled with 0 errors (`npm run build`).

