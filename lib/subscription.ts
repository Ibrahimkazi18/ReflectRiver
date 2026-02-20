/**
 * Subscription and Usage Management
 * Central library for checking subscription status and enforcing plan limits
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { PLANS, PlanTier, PlanLimits, AskJournalMode, getModeLimit, FREE_LIMITS } from '@/lib/pricing'

export interface Subscription {
    id: string
    user_id: string
    status: string
    plan_tier: PlanTier | null
    plan: string
    current_period_start: string | null
    current_period_end: string | null
    dodo_customer_id: string | null
    dodo_subscription_id: string | null
}

export interface Usage {
    ai_reflections_count: number
    ai_reflections_today: number
    quick_reflect_count: number
    deep_reflect_count: number
    vent_count: number
    period_start: string
}

export interface UsageCheckResult {
    allowed: boolean
    current: number
    limit: number | 'unlimited'
    remaining: number | 'unlimited'
    message?: string
    isFreeUser?: boolean
}

/**
 * Get user's active subscription
 */
export async function getUserSubscription(
    supabase: SupabaseClient,
    userId: string
): Promise<Subscription | null> {
    const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single()

    if (error && error.code !== 'PGRST116') {
        console.error('Error fetching subscription:', error)
        return null
    }

    return data
}

/**
 * Check if user has an active subscription
 */
export async function hasActiveSubscription(
    supabase: SupabaseClient,
    userId: string
): Promise<boolean> {
    const subscription = await getUserSubscription(supabase, userId)
    return subscription?.status === 'active'
}

/**
 * Get plan limits for a user based on their subscription
 * Returns FREE_LIMITS if no active subscription
 */
export async function getUserPlanLimits(
    supabase: SupabaseClient,
    userId: string
): Promise<{ limits: PlanLimits; tier: PlanTier; isFree: boolean }> {
    const subscription = await getUserSubscription(supabase, userId)
    
    if (!subscription || subscription.status !== 'active') {
        return { limits: FREE_LIMITS, tier: 'free', isFree: true }
    }

    const tier = (subscription.plan_tier || subscription.plan) as PlanTier
    const plan = PLANS[tier]
    
    return { 
        limits: plan?.limits || FREE_LIMITS, 
        tier: tier || 'free',
        isFree: false 
    }
}

/**
 * Get current month's usage for a user
 */
export async function getCurrentUsage(
    supabase: SupabaseClient,
    userId: string
): Promise<Usage> {
    const periodStart = new Date()
    periodStart.setDate(1)
    const today = new Date().toISOString().split('T')[0]
    
    const defaultUsage: Usage = {
        ai_reflections_count: 0,
        ai_reflections_today: 0,
        quick_reflect_count: 0,
        deep_reflect_count: 0,
        vent_count: 0,
        period_start: periodStart.toISOString().split('T')[0]
    }

    try {
        // Get usage tracking record
        const { data, error } = await supabase
            .from('usage_tracking')
            .select('*')
            .eq('user_id', userId)
            .eq('period_start', periodStart.toISOString().split('T')[0])
            .single()

        if (error && error.code !== 'PGRST116') {
            console.warn('Error fetching usage:', error.message)
            return defaultUsage
        }

        if (!data) {
            return defaultUsage
        }

        // Get today's AI reflections count (use a two-step approach)
        let todayCount = 0
        try {
            const { data: entries } = await supabase
                .from('journal_entries')
                .select('id')
                .eq('user_id', userId)

            if (entries && entries.length > 0) {
                const entryIds = entries.map(e => e.id)
                const { count } = await supabase
                    .from('ai_reflections')
                    .select('*', { count: 'exact', head: true })
                    .in('entry_id', entryIds)
                    .gte('created_at', `${today}T00:00:00`)
                    .lt('created_at', `${today}T23:59:59`)
                
                todayCount = count || 0
            }
        } catch (e) {
            console.warn('Error counting today AI reflections:', e)
        }

        return {
            ai_reflections_count: data.ai_reflections_count || 0,
            ai_reflections_today: todayCount,
            quick_reflect_count: data.quick_reflect_count || 0,
            deep_reflect_count: data.deep_reflect_count || 0,
            vent_count: data.vent_count || 0,
            period_start: data.period_start || defaultUsage.period_start
        }
    } catch (e) {
        console.warn('getCurrentUsage error:', e)
        return defaultUsage
    }
}

/**
 * Check if user can use AI reflections today
 * Uses free tier limits if no subscription
 */
export async function checkAiReflectionUsage(
    supabase: SupabaseClient,
    userId: string
): Promise<UsageCheckResult> {
    const { limits, isFree } = await getUserPlanLimits(supabase, userId)
    const limit = limits.aiReflectionsPerDay
    const today = new Date().toISOString().split('T')[0]

    // Get today's AI reflection count for this user
    const { data: entries } = await supabase
        .from('journal_entries')
        .select('id')
        .eq('user_id', userId)

    const entryIds = entries?.map(e => e.id) || []
    
    let todayCount = 0
    if (entryIds.length > 0) {
        const { count } = await supabase
            .from('ai_reflections')
            .select('*', { count: 'exact', head: true })
            .in('entry_id', entryIds)
            .gte('created_at', `${today}T00:00:00`)
            .lt('created_at', `${today}T23:59:59`)

        todayCount = count || 0
    }

    if (todayCount >= limit) {
        const upgradeMessage = isFree 
            ? ' Upgrade to a paid plan for more AI reflections!'
            : ''
        return {
            allowed: false,
            current: todayCount,
            limit,
            remaining: 0,
            message: `You've reached your daily limit of ${limit} AI reflection${limit > 1 ? 's' : ''}. Your limit resets tomorrow.${upgradeMessage}`,
            isFreeUser: isFree
        }
    }

    return {
        allowed: true,
        current: todayCount,
        limit,
        remaining: limit - todayCount,
        isFreeUser: isFree
    }
}

/**
 * Check if user can use a specific Ask Journal mode
 * Uses free tier limits if no subscription
 */
export async function checkAskJournalUsage(
    supabase: SupabaseClient,
    userId: string,
    mode: AskJournalMode
): Promise<UsageCheckResult> {
    const { limits, isFree } = await getUserPlanLimits(supabase, userId)

    const limitKey = getModeLimit(mode)
    const limit = limits[limitKey] as number
    const usage = await getCurrentUsage(supabase, userId)
    
    const modeToCountKey: Record<AskJournalMode, keyof Usage> = {
        quick: 'quick_reflect_count',
        deep: 'deep_reflect_count',
        vent: 'vent_count',
    }
    
    const currentCount = usage[modeToCountKey[mode]] as number

    if (currentCount >= limit) {
        const periodEnd = new Date(usage.period_start)
        periodEnd.setMonth(periodEnd.getMonth() + 1)
        
        const modeNames: Record<AskJournalMode, string> = {
            quick: 'Quick Reflect',
            deep: 'Deep Reflect',
            vent: 'Vent'
        }
        
        const upgradeMessage = isFree 
            ? ' Upgrade to a paid plan for more sessions!'
            : ''
        
        return {
            allowed: false,
            current: currentCount,
            limit,
            remaining: 0,
            message: `You've reached your monthly limit of ${limit} ${modeNames[mode]} sessions. Your limit resets on ${periodEnd.toLocaleDateString()}.${upgradeMessage}`,
            isFreeUser: isFree
        }
    }

    return {
        allowed: true,
        current: currentCount,
        limit,
        remaining: limit - currentCount,
        isFreeUser: isFree
    }
}

/**
 * Increment Ask Journal usage for a specific mode
 */
export async function incrementAskJournalUsage(
    supabase: SupabaseClient,
    userId: string,
    mode: AskJournalMode
): Promise<number> {
    const periodStart = new Date()
    periodStart.setDate(1)
    const periodStartStr = periodStart.toISOString().split('T')[0]
    
    const columnMap: Record<AskJournalMode, string> = {
        quick: 'quick_reflect_count',
        deep: 'deep_reflect_count',
        vent: 'vent_count',
    }
    
    const column = columnMap[mode]

    // First, ensure record exists with upsert
    const { error: upsertError } = await supabase
        .from('usage_tracking')
        .upsert({
            user_id: userId,
            period_start: periodStartStr,
            quick_reflect_count: 0,
            deep_reflect_count: 0,
            vent_count: 0,
            ai_reflections_count: 0,
        }, {
            onConflict: 'user_id,period_start',
            ignoreDuplicates: true
        })

    if (upsertError) {
        console.warn('Upsert warning (may be ignored if record exists):', upsertError.message)
    }

    // Get current count
    const { data: currentData } = await supabase
        .from('usage_tracking')
        .select(column)
        .eq('user_id', userId)
        .eq('period_start', periodStartStr)
        .single()

    const currentCount = (currentData as unknown as Record<string, number>)?.[column] || 0
    const newCount = currentCount + 1
    
    // Update with new count
    const { error: updateError } = await supabase
        .from('usage_tracking')
        .update({ 
            [column]: newCount,
            updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('period_start', periodStartStr)

    if (updateError) {
        console.error('Error updating usage:', updateError)
    }

    return newCount
}

/**
 * Legacy function - kept for backward compatibility
 * Use checkAskJournalUsage for mode-specific checking
 */
export async function checkAndIncrementUsage(
    supabase: SupabaseClient,
    userId: string,
    feature: 'ai_reflections' | 'ask_journal'
): Promise<UsageCheckResult> {
    if (feature === 'ai_reflections') {
        return checkAiReflectionUsage(supabase, userId)
    }
    
    // Default to quick mode for legacy calls
    return checkAskJournalUsage(supabase, userId, 'quick')
}

/**
 * Check if user can use a feature (without incrementing)
 */
export async function canUseFeature(
    supabase: SupabaseClient,
    userId: string,
    feature: 'ai_reflections' | 'quick' | 'deep' | 'vent'
): Promise<UsageCheckResult> {
    if (feature === 'ai_reflections') {
        return checkAiReflectionUsage(supabase, userId)
    }
    
    return checkAskJournalUsage(supabase, userId, feature)
}
