-- Usage Tracking Table
-- Tracks monthly usage of limited features per user
-- Run this in Supabase SQL Editor

-- Create the usage_tracking table
CREATE TABLE IF NOT EXISTS usage_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    period_start DATE NOT NULL,  -- First day of the billing month
    ai_reflections_count INT DEFAULT 0,
    ask_journal_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, period_start)
);

-- Enable RLS
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only see their own usage
CREATE POLICY "Users can view own usage" ON usage_tracking
    FOR SELECT USING (auth.uid() = user_id);

-- RLS Policy: Service role can do everything (for API operations)
CREATE POLICY "Service role full access" ON usage_tracking
    FOR ALL USING (auth.role() = 'service_role');

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_usage_tracking_user_period 
    ON usage_tracking(user_id, period_start);

-- Function to increment usage and return new count
CREATE OR REPLACE FUNCTION increment_usage(
    p_user_id UUID,
    p_feature TEXT  -- 'ai_reflections' or 'ask_journal'
) RETURNS INT AS $$
DECLARE
    v_period_start DATE := date_trunc('month', NOW())::DATE;
    v_new_count INT;
    v_column_name TEXT;
BEGIN
    -- Validate feature name
    IF p_feature NOT IN ('ai_reflections', 'ask_journal') THEN
        RAISE EXCEPTION 'Invalid feature name: %', p_feature;
    END IF;
    
    v_column_name := p_feature || '_count';
    
    -- Insert or update usage record
    INSERT INTO usage_tracking (user_id, period_start)
    VALUES (p_user_id, v_period_start)
    ON CONFLICT (user_id, period_start) DO NOTHING;
    
    -- Increment the count and return new value
    EXECUTE format(
        'UPDATE usage_tracking SET %I = %I + 1, updated_at = NOW() 
         WHERE user_id = $1 AND period_start = $2 
         RETURNING %I',
        v_column_name, v_column_name, v_column_name
    ) INTO v_new_count USING p_user_id, v_period_start;
    
    RETURN v_new_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current month's usage for a user
CREATE OR REPLACE FUNCTION get_current_usage(p_user_id UUID)
RETURNS TABLE(
    ai_reflections_count INT,
    ask_journal_count INT,
    period_start DATE
) AS $$
DECLARE
    v_period_start DATE := date_trunc('month', NOW())::DATE;
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(ut.ai_reflections_count, 0),
        COALESCE(ut.ask_journal_count, 0),
        v_period_start
    FROM usage_tracking ut
    WHERE ut.user_id = p_user_id
      AND ut.period_start = v_period_start
    UNION ALL
    SELECT 0, 0, v_period_start
    WHERE NOT EXISTS (
        SELECT 1 FROM usage_tracking ut 
        WHERE ut.user_id = p_user_id AND ut.period_start = v_period_start
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION increment_usage TO authenticated;
GRANT EXECUTE ON FUNCTION increment_usage TO service_role;
GRANT EXECUTE ON FUNCTION get_current_usage TO authenticated;
GRANT EXECUTE ON FUNCTION get_current_usage TO service_role;
