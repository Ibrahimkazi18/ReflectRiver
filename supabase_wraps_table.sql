-- Run this SQL in your Supabase SQL Editor (https://supabase.com/dashboard)
-- Navigate to: Project > SQL Editor > New Query

-- Create mental_health_wraps table
CREATE TABLE IF NOT EXISTS mental_health_wraps (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    wrap_type TEXT NOT NULL CHECK (wrap_type IN ('monthly', 'yearly')),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    period_label TEXT NOT NULL,
    content JSONB NOT NULL,
    is_sparse_data BOOLEAN DEFAULT FALSE,
    entry_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, wrap_type, period_start)
);

-- Add RLS policies
ALTER TABLE mental_health_wraps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own wraps"
    ON mental_health_wraps FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own wraps"
    ON mental_health_wraps FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wraps"
    ON mental_health_wraps FOR UPDATE
    USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX idx_wraps_user_period ON mental_health_wraps(user_id, period_start DESC);
