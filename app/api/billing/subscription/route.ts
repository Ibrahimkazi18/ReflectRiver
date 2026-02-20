import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { PLANS, type PlanTier } from '@/lib/pricing'

// GET: Fetch user subscription status with plan config
export async function GET(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { data: subscription, error } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', user.id)
            .single()

        if (error && error.code !== 'PGRST116') {
            throw error
        }

        // Get plan config if subscription exists
        let planConfig = null
        if (subscription) {
            const tier = (subscription.plan_tier || subscription.plan) as PlanTier
            planConfig = PLANS[tier] || null
        }

        return NextResponse.json({
            subscription: subscription || null,
            planConfig
        })
    } catch (error: any) {
        console.error('Error fetching subscription:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
