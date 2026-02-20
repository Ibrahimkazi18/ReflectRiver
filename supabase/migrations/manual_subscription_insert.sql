-- Manual Subscription Insertion Script
-- Run this in Supabase SQL Editor to manually create a subscription for your user
-- This is a TEMPORARY workaround until the webhook is properly configured

-- Step 1: Find your user ID
-- SELECT id, email FROM auth.users WHERE email = 'your-email@example.com';

-- Step 2: Replace 'YOUR_USER_ID_HERE' with the actual user ID from step 1
-- Replace 'YOUR_EMAIL_HERE' with your email
-- Choose one of the plan tiers: 'reflect', 'grow', or 'thrive'

INSERT INTO public.subscriptions (
    user_id,
    dodo_customer_id,
    dodo_subscription_id,
    plan_tier,
    plan,
    status,
    current_period_start,
    current_period_end,
    created_at,
    updated_at
) VALUES (
    'YOUR_USER_ID_HERE',  -- Replace with your user ID
    'manual_customer_001', -- Temporary customer ID
    'manual_sub_' || gen_random_uuid()::text, -- Generate unique subscription ID
    'thrive', -- Replace with 'reflect', 'grow', or 'thrive'
    'thrive', -- Same as plan_tier (for backward compatibility)
    'active',
    NOW(),
    NOW() + INTERVAL '1 month',
    NOW(),
    NOW()
)
ON CONFLICT (user_id) 
DO UPDATE SET
    plan_tier = EXCLUDED.plan_tier,
    plan = EXCLUDED.plan,
    status = 'active',
    current_period_start = EXCLUDED.current_period_start,
    current_period_end = EXCLUDED.current_period_end,
    updated_at = NOW();

-- Verify the subscription was created
-- SELECT * FROM public.subscriptions WHERE user_id = 'YOUR_USER_ID_HERE';
