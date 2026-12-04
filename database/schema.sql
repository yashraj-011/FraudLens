-- FraudLens Supabase Database Schema
-- Defines normalized tables, indexes, constraints, and Row Level Security (RLS) policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: incidents
CREATE TABLE IF NOT EXISTS incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    public_reference VARCHAR(32) NOT NULL UNIQUE,
    session_token VARCHAR(128),
    title VARCHAR(255) NOT NULL,
    fraud_category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    sanitized_description TEXT NOT NULL,
    incident_date DATE NOT NULL,
    contact_channel VARCHAR(100),
    platform VARCHAR(100) NOT NULL,
    fraud_techniques JSONB DEFAULT '[]'::jsonb,
    payment_method VARCHAR(100),
    loss_range VARCHAR(100),
    reported_loss_amount NUMERIC(12, 2) DEFAULT 0,
    fraud_journey_stages JSONB DEFAULT '[]'::jsonb,
    warning_signs JSONB DEFAULT '[]'::jsonb,
    actions_taken TEXT,
    source_type VARCHAR(50) DEFAULT 'user_report', -- 'user_report', 'synthetic', 'public_case'
    verification_status VARCHAR(50) DEFAULT 'unverified', -- 'unverified', 'screened', 'verified'
    publication_status VARCHAR(50) DEFAULT 'private', -- 'private', 'published', 'flagged', 'hidden'
    is_anonymous BOOLEAN DEFAULT TRUE,
    consent_to_share BOOLEAN DEFAULT TRUE,
    flag_reason VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: incident_matches
CREATE TABLE IF NOT EXISTS incident_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    matched_incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    similarity_score NUMERIC(5, 2) NOT NULL, -- 0.00 to 100.00%
    matching_features JSONB DEFAULT '[]'::jsonb,
    differing_features JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: fraud_knowledge_base
CREATE TABLE IF NOT EXISTS fraud_knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fraud_category VARCHAR(100) NOT NULL,
    stage_name VARCHAR(150),
    stage_order INT,
    stage_description TEXT,
    warning_sign VARCHAR(255),
    technique_name VARCHAR(255),
    technique_description TEXT,
    recommendation TEXT,
    priority_level INT DEFAULT 1,
    official_resource_name VARCHAR(150),
    official_resource_url VARCHAR(255),
    source_reference VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: incident_feedback
CREATE TABLE IF NOT EXISTS incident_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    feedback_type VARCHAR(50) NOT NULL, -- 'helpful', 'not_helpful', 'inaccurate', 'flag_content'
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_incidents_category ON incidents(fraud_category);
CREATE INDEX IF NOT EXISTS idx_incidents_platform ON incidents(platform);
CREATE INDEX IF NOT EXISTS idx_incidents_publication ON incidents(publication_status);
CREATE INDEX IF NOT EXISTS idx_incidents_public_ref ON incidents(public_reference);
CREATE INDEX IF NOT EXISTS idx_incidents_session ON incidents(session_token);
CREATE INDEX IF NOT EXISTS idx_matches_incident_id ON incident_matches(incident_id);
CREATE INDEX IF NOT EXISTS idx_matches_matched_id ON incident_matches(matched_incident_id);
CREATE INDEX IF NOT EXISTS idx_kb_category ON fraud_knowledge_base(fraud_category);

-- Trigger for auto-updating updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_incidents_updated_at
BEFORE UPDATE ON incidents
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kb_updated_at
BEFORE UPDATE ON fraud_knowledge_base
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE fraud_knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_feedback ENABLE ROW LEVEL SECURITY;

-- Incidents: Anyone can read published incidents (privacy-screened only)
CREATE POLICY "Public users can view published incidents"
ON incidents FOR SELECT
USING (publication_status = 'published');

-- Incident matches: Can view matches linked to published incidents
CREATE POLICY "Public users can view matches for published incidents"
ON incident_matches FOR SELECT
USING (EXISTS (
    SELECT 1 FROM incidents WHERE incidents.id = incident_matches.incident_id AND incidents.publication_status = 'published'
));

-- Fraud knowledge base: Readable by everyone
CREATE POLICY "Anyone can view fraud knowledge base"
ON fraud_knowledge_base FOR SELECT
USING (true);

-- Incident feedback: Anyone can submit feedback
CREATE POLICY "Anyone can insert feedback"
ON incident_feedback FOR INSERT
WITH CHECK (true);

