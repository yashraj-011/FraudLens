-- Migration 001: Initial Schema
-- Full initial setup for FraudLens database

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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
    source_type VARCHAR(50) DEFAULT 'user_report',
    verification_status VARCHAR(50) DEFAULT 'unverified',
    publication_status VARCHAR(50) DEFAULT 'private',
    is_anonymous BOOLEAN DEFAULT TRUE,
    consent_to_share BOOLEAN DEFAULT TRUE,
    flag_reason VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS incident_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    matched_incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    similarity_score NUMERIC(5, 2) NOT NULL,
    matching_features JSONB DEFAULT '[]'::jsonb,
    differing_features JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS incident_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    feedback_type VARCHAR(50) NOT NULL,
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

