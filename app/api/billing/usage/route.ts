import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { getUserPlanLimits, getCurrentUsage } from '@/lib/subscription'
import { PLANS, PlanTier } from '@/lib/pricing'

// GET: Fetch user's current usage stats
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Get plan limits (will return FREE_LIMITS if no subscription)
        const { limits, tier, isFree } = await getUserPlanLimits(supabase, user.id)
        const plan = PLANS[tier]

        // Get current usage
        const usage = await getCurrentUsage(supabase, user.id)

        // Calculate period end
        const periodStart = new Date(usage.period_start)
        const periodEnd = new Date(periodStart)
        periodEnd.setMonth(periodEnd.getMonth() + 1)
        periodEnd.setDate(periodEnd.getDate() - 1)

        return NextResponse.json({
            hasSubscription: !isFree,
            isFreeUser: isFree,
            subscription: {
                plan: plan.name,
                tier: tier,
                status: isFree ? 'free' : 'active'
            },
            usage: {
                ai_reflections_today: usage.ai_reflections_today,
                quick_reflect: usage.quick_reflect_count,
                deep_reflect: usage.deep_reflect_count,
                vent: usage.vent_count
            },
            limits: {
                ai_reflections_per_day: limits.aiReflectionsPerDay,
                quick_reflect: limits.quickReflect,
                deep_reflect: limits.deepReflect,
                vent: limits.vent,
                journal_entries: limits.journalEntries
            },
            period: {
                start: usage.period_start,
                end: periodEnd.toISOString().split('T')[0]
            }
        })
    } catch (error: any) {
        console.error('Error fetching usage:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
