-- Dodo Payment Integration - Database Migration
-- Run this in your Supabase SQL Editor

-- Add mode-specific columns to usage_tracking table
ALTER TABLE usage_tracking 
ADD COLUMN IF NOT EXISTS quick_reflect_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS deep_reflect_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS vent_count integer DEFAULT 0;

-- Ensure ai_reflections_count column exists
ALTER TABLE usage_tracking 
ADD COLUMN IF NOT EXISTS ai_reflections_count integer DEFAULT 0;

-- Ensure updated_at column exists
ALTER TABLE usage_tracking 
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
