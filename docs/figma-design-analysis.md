# Figma Design Analysis & Source of Truth Specification

## 1. Overview of the Supplied Design
The Figma reference package (`figma-reference/`) is a comprehensive, production-grade Figma Make interactive design prototype for **FraudLens** ("Pattern Intelligence"). FraudLens is a cybersecurity and financial fraud pattern recognition, incident reporting, and safety intelligence platform.

The design embodies a dark-to-light professional cybersecurity and financial intelligence aesthetic:
- **Navy/Cyan Dark Theme** for public landing, top hero, sidebar navigation, timeline journey tracks, and stepper sidebars.
- **Clean Slate White/Canvas Theme** (`#f4f7fb` background, white surfaces, `#e1e7ef` borders) for workspace screens, analytics charts, incident cards, filter controls, and tabular reporting.
- **High-contrast Accent System**: Royal Blue (`#1769e0`) for active actions/primary buttons, Vivid Cyan (`#16c8d8`) for pattern indicators, match rings, and glow effects, with specialized alerts in Amber (`#e29a26`), Rose/Red (`#cf4655`), and Mint/Green (`#178766`).

---

## 2. Complete List of Discovered Screens

| # | Screen ID | Display Title | Layout Type | Primary Purpose |
|---|-----------|---------------|-------------|-----------------|
| 1 | `landing` | Fraud Awareness & Pattern Analysis | Public Full-width | Landing page with hero, value propositions, interactive signal preview, pattern category strip, 3-step workflow, privacy assurance banner, and footer. |
| 2 | `overview` | Fraud Intelligence Overview | Authenticated/Workspace Shell | High-level analytics dashboard with 4 metric cards, 6-month report trend chart, donut distribution by category, common methods frequency bars, recently reported patterns list, and emerging patterns. |
| 3 | `report` | Guided Incident Reporting | Stepper Form Shell | 4-step interactive incident reporting flow: Category selection -> Detailed narrative & conditional questions -> Privacy & consent toggles -> Confirmation & matching summary. |
| 4 | `matches` | Similar Incidents | Workspace Shell | Attribute-based incident matching view with similarity percentage gauge, submitted incident review, matching vs differing attributes, search/filters, and card list of similar incidents. |
| 5 | `journey` | Fraud Journey Mapping | Workspace Shell | Visual chronological attack timeline mapping stages of fraud (e.g., Investment Scam 6 stages, Online Blackmail 5 stages), stage breakdown cards, warning signs, and real sample quotes. |
| 6 | `patterns` | Explore Fraud Patterns (Library) | Workspace Shell | Searchable and filterable pattern catalog with tag indicators, warning flags, incident counts, and common warning signs sidebar. |
| 7 | `safety` | Safety Center ("What should I do now?") | Workspace Shell | Category-specific action plan with 4 prioritized response steps, emergency notice, and official Indian cybercrime reporting channels (1930 Helpline, cybercrime.gov.in). |
| 8 | `trends` | Fraud Trends & Analytics | Workspace Shell | Deep dive trend analysis with time-range filtering, category breakdown bars, platform distribution grid & stacked proportions, multi-category line trend chart, and outcome frequencies. |
| 9 | `reports` | My Reports | Workspace Shell | User's incident history table with anonymous tracking IDs, submission dates, privacy screening status, similar matches count, and quick access actions. |
| 10 | `settings` | Settings | Workspace Shell | User profile display name, email notification preferences, links to privacy controls, data policy, and moderator access. |
| 11 | `admin` | Moderation Review Queue | Workspace Shell | Moderation queue for reviewing newly submitted incidents, automated indicator flags (duplicate detection, sensitive text), redaction status, and publication controls. |

---

## 3. Component Inventory

### Global & Shell Components
1. **Brand**: Shield icon inside a gradient badge (`#1769e0` to `#16c8d8`), bold "FraudLens" wordmark, uppercase subtitle "PATTERN INTELLIGENCE". Supports `dark` mode and light mode.
2. **Sidebar**: Fixed 238px navigation with workspace sections (Overview, Report, Patterns, Matches, Trends, Safety) and account sections (My Reports, Settings), active pill indicator with cyan vertical left bar, and prototype environment disclaimer.
3. **Topbar**: Sticky 68px header with mobile drawer toggle, global search bar (`⌘ K` hint), notification bell with indicator dot, and user avatar badge (e.g., "AK - Arjun K.").
4. **PageHeader**: Section header featuring eyebrow pill, Manrope bold title, descriptive subtitle, and contextual action buttons.
5. **DemoNotice**: Informational banner clarifying that records shown are privacy-screened sample incidents.

### Data Display & Card Components
6. **StatCard**: Metrics display with icon, sample data badge, large bold value, and percentage delta vs previous period.
7. **LineChart**: SVG/Canvas responsive line chart with gradient area fill under the curve, coordinate grid lines, and X/Y labels.
8. **DonutChart**: Circular segmented distribution breakdown with center total value and legend list.
9. **Bars / CategoryBars**: Horizontal progression bar graphs displaying attribute frequency.
10. **IncidentCard**: Card with vertical similarity score column (`87% similarity`), category badge, platform icon, description, numbered reported stage chips, and reported outcome.
11. **ScoreRing**: Radial gradient circular progress ring showing overall match percentage.
12. **SignalCard & MiniJourney**: Hero preview cards showing emerging signals, risk levels, and 4-step sequence nodes.
13. **PatternCard**: Grid cards with category tag, technique title, description, warning sign badges, related incident count, and exploration CTA.
14. **TimelineNode / TimelineCard**: Horizontal scrollable stage progression track with stage numbers, title, explanation, common warning signs, and sample case quotes.
15. **ChannelCard**: Official resource contact card with phone or portal icon, helpline number/URL, and description.

### Form & Interactive Controls
16. **Button**: Primary (blue gradient with subtle hover lift and shadow), Secondary (white surface with border), Ghost (subtle translucent border), and Danger.
17. **CategorySelector**: 2-column or 3-column interactive button cards with custom category icons, descriptive subtitles, and checked states.
18. **Field / TextInput / Textarea / Select**: Form input wrappers with bold labels, help hints, focus states with cyan glow, and validation error messages.
19. **CheckQuestions**: Category-specific conditional radio buttons (Yes / No / Unsure) for stage matching.
20. **PrivacyToggle**: Interactive switch cards for "Report anonymously" and "Share privacy-screened summary".
21. **FilterBar**: Unified filter strip with text search input and dropdown selects (Category, Platform, Outcome).

---

## 4. Color Palette & Design Tokens

```css
:root {
  /* Dark Navy Neutrals */
  --navy-950: #07111f;   /* Sidebar, landing header, footer, dark cards */
  --navy-900: #0b1728;   /* Secondary dark surface */
  --navy-800: #12243b;   /* Dark card borders and containers */

  /* Primary Brand Accents */
  --blue: #1769e0;       /* Primary buttons, active states, brand gradient start */
  --blue-dark: #0e55c5;  /* Hover state for primary buttons */
  --cyan: #16c8d8;       /* Glowing highlights, active indicators, score rings */
  --cyan-soft: #e4fbfd;  /* Soft cyan pill backgrounds */

  /* Content & Text */
  --ink: #142033;        /* Main dark text, headings, table bold text */
  --muted: #66748a;      /* Secondary body text, subtitles, inactive icons */
  --subtle: #8c98aa;     /* Inputs placeholder, subtle borders */

  /* Light Surfaces */
  --surface: #ffffff;    /* Card and panel background */
  --canvas: #f4f7fb;     /* Page background */
  --border: #e1e7ef;     /* Subtle panel border */

  /* Semantic Alerts */
  --danger: #cf4655;     /* Error text, danger badges */
  --warning: #e29a26;    /* Warning sign chips, cautions */
  --success: #178766;    /* Confirmed matches, completed steps */
  --purple: #7065df;     /* Analytics category differentiation */

  /* Elevation & Shape */
  --shadow: 0 10px 35px rgba(21, 40, 72, 0.08);
  --radius: 14px;
}
```

---

## 5. Typography System

- **Headings & Metric Numbers**: `font-family: "Manrope", sans-serif; font-weight: 700;`
  - Hero display: `clamp(44px, 5.6vw, 72px)` with line-height `1.08` and letter-spacing `-3px`
  - Page Titles (h1): `25px`, letter-spacing `-0.7px`
  - Section Headings (h2): `18px - 32px`, letter-spacing `-1px`
  - Card Titles (h3): `13px - 18px`
  - Stat Card Metrics: `24px`
- **Body, Inputs, Badges & Labels**: `font-family: "Inter", sans-serif;`
  - Body text: `12px - 14px`, line-height `1.6`
  - Form labels: `9px - 10px`, font-weight `600`
  - Table text: `8px - 9px`
  - Eyebrows & badges: `8px - 10px`, uppercase, font-weight `700`, letter-spacing `0.8px - 1.3px`

---

## 6. Spacing and Layout Rules

- **Sidebar Width**: 238px fixed left sidebar.
- **Main Content**: `margin-left: 238px; width: calc(100% - 238px);` on desktop. Responsive collapsible drawer on screens `< 760px`.
- **Top Navigation Bar**: 68px height, sticky top.
- **Page Content Padding**: `padding: 32px; max-width: 1500px; margin: auto;`
- **Card Border Radius**: 10px to 14px.
- **Button Sizing**: Standard min-height 42px, padding `0 18px`, radius 9px. Small action buttons min-height 30-34px.

---

## 7. Asset & Icon Inventory
All vector icons are crafted with 1.8px stroke and 24x24 viewBox:
- `shield`: Protection, verification, brand mark
- `grid`: Overview dashboard icon
- `plus`: New report action
- `search`: Global search & filter
- `nodes`: Fraud patterns & journey relations
- `match`: Incident comparison & attribute linking
- `chart`: Trend analysis & financial indicators
- `life`: Safety center & emergency guidance
- `file`: User reports & case documentation
- `settings`: System preferences
- `bell`: Topbar notification alerts
- `arrow`: Navigation arrows & CTA indicators
- `check`: Validations & completed steps
- `chevron`: Expandable menus & carousels
- `lock`: Privacy & anonymous reporting indicators
- `info`: Disclaimers & calculation notes
- `alert`: Warnings & threats
- `menu`: Mobile drawer hamburger
- `user`: Identity & profile
- `wallet`: UPI & payment fraud category
- `link`: Phishing & malicious links category
- `briefcase`: Job scams category
- `shopping`: E-commerce & marketplace fraud category
- `phone`: Sextortion & blackmail category

---

## 8. Interaction Inventory

1. **Navigation Routing**: Seamless switching between Public Landing and Workspace views (Overview, Report, Matches, Journey, Patterns, Safety, Trends, My Reports, Settings, Admin).
2. **Incident Reporting Stepper**:
   - Step 1: Category selection highlighting with instant checkmark.
   - Step 2: Form inputs with title validation, date picker, platform dropdown, narrative text areas, and dynamic category questions (e.g. "Were initial profits shown?").
   - Step 3: Interactive toggle switches for Anonymous submission and Privacy-screened sharing consent.
   - Step 4: Submission generates an unpredictable public tracking ID (`FL-25-XXXX`), executes similarity analysis against existing incident database, and links directly to matches and safety guidance.
3. **Similarity Engine & Filter**:
   - Dynamic search filtering by platform (WhatsApp, Telegram, Instagram, etc.), outcome, and category.
   - Live breakdown of matching vs differing attributes.
4. **Interactive Attack Journey**:
   - Category switcher (Investment Scam vs Online Blackmail).
   - Horizontal stage node selection revealing stage-specific advice and privacy-screened victim experiences.
5. **Searchable Pattern Catalog**: Live filtering by query string and category pills.
6. **Safety Guidance Picker**: Dynamic switching between fraud categories with immediate recommendation step refresh.
7. **Responsive Mobile Drawer**: Backdrop overlay with animated slide-in drawer on mobile screens.

---

## 9. Page to Component Implementation Mapping

| Design Screen | React Route / Component | Backend API Endpoints | Database Tables |
|---------------|-------------------------|-----------------------|-----------------|
| `landing` | `pages/LandingPage.jsx` | `GET /api/stats`, `GET /api/patterns/featured` | `incidents`, `fraud_knowledge_base` |
| `overview` | `pages/OverviewPage.jsx` | `GET /api/stats/overview`, `GET /api/incidents/recent` | `incidents`, `incident_matches` |
| `report` | `pages/ReportPage.jsx` | `POST /api/incidents`, `POST /api/incidents/match` | `incidents`, `incident_matches` |
| `matches` | `pages/MatchesPage.jsx` | `GET /api/incidents/:id/matches`, `GET /api/incidents/:id` | `incidents`, `incident_matches` |
| `journey` | `pages/JourneyPage.jsx` | `GET /api/journeys/:category`, `GET /api/incidents/stages` | `fraud_knowledge_base`, `incidents` |
| `patterns` | `pages/PatternsPage.jsx` | `GET /api/patterns` | `fraud_knowledge_base`, `incidents` |
| `safety` | `pages/SafetyPage.jsx` | `GET /api/safety/:category` | `fraud_knowledge_base` |
| `trends` | `pages/TrendsPage.jsx` | `GET /api/stats/trends?range=...` | `incidents` |
| `reports` | `pages/MyReportsPage.jsx`| `GET /api/incidents/user/:sessionId` | `incidents` |
| `settings` | `pages/SettingsPage.jsx` | Local preferences / Session storage | `user_preferences` (client-side/optional) |
| `admin` | `pages/AdminPage.jsx` | `GET /api/admin/incidents`, `PATCH /api/admin/incidents/:id` | `incidents` |

---

## 10. Missing Design Details & Ambiguities Resolved

1. **Backend Integration**: The Figma prototype used static mock arrays in memory (`incidents`, `categories`, `investmentStages`). In the full-stack application, these will be stored in Supabase PostgreSQL and served via a modular Node.js/Express API with full validation, RLS, and privacy controls.
2. **Matching Engine**: The prototype had hardcoded 87% similarity for FL-240184. The full-stack app implements an explainable TF-IDF and weighted multi-attribute cosine similarity algorithm comparing category, contact channel, platform, techniques, stages, and narrative descriptions.
3. **Session Persistence**: For anonymous users, submitted reports are tracked locally via an unpredictable reference ID and session token so they appear under "My Reports" without requiring mandatory account creation.
4. **PII Redaction**: Automatic privacy screening is implemented on the backend to strip email addresses, phone numbers, UPI IDs, credit card numbers, and passwords before storing or publishing summaries.

