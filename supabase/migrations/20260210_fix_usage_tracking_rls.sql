-- Fix: Add missing RLS policies for usage_tracking and subscriptions tables
-- Run this in Supabase SQL Editor

-- =====================
-- usage_tracking table
-- =====================

-- Allow authenticated users to insert their own usage records
CREATE POLICY "Users can insert own usage" ON usage_tracking
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to update their own usage records
CREATE POLICY "Users can update own usage" ON usage_tracking
    FOR UPDATE TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- =====================
-- subscriptions table
-- =====================

-- Drop any existing conflicting policies
DROP POLICY IF EXISTS "Users can view own subscription" ON subscriptions;
DROP POLICY IF EXISTS "users can read own subscription" ON subscriptions;
DROP POLICY IF EXISTS "Service role full access on subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "service role full access on subscriptions" ON subscriptions;

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can read their own subscription
CREATE POLICY "Users can view own subscription" ON subscriptions
    FOR SELECT USING (auth.uid() = user_id);

-- Service role full access (webhooks + API writes)
CREATE POLICY "Service role full access on subscriptions" ON subscriptions
    FOR ALL USING (true) WITH CHECK (true);
