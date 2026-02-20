import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'
import { getPlanTierFromProductId } from '@/lib/pricing'

/**
 * POST /api/billing/activate
 * Called by the billing page when returning from Dodo checkout with subscription_id in URL.
 * Creates/updates the subscription record for the authenticated user.
 * This is the reliable fallback when webhook email lookup fails.
 */
export async function POST(request: NextRequest) {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { subscription_id } = body

        if (!subscription_id) {
            return NextResponse.json({ error: 'subscription_id is required' }, { status: 400 })
        }

        console.log('📥 Billing activation request from user:', user.id, 'subscription_id:', subscription_id)

        // Check if subscription already exists for this user
        const adminSupabase = createServiceClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { data: existing } = await adminSupabase
            .from('subscriptions')
            .select('id, status')
            .eq('user_id', user.id)
            .single()

        if (existing?.status === 'active') {
            console.log('ℹ️ User already has active subscription, updating dodo_subscription_id')
            await adminSupabase
                .from('subscriptions')
                .update({
                    dodo_subscription_id: subscription_id,
                    updated_at: new Date().toISOString()
                })
                .eq('user_id', user.id)

            return NextResponse.json({ status: 'already_active' })
        }

        // Fetch subscription details from Dodo API to get product_id
        let productId = ''
        let customerId = ''
        try {
            const dodoRes = await fetch(
                `https://api.dodopayments.com/subscriptions/${subscription_id}`,
                {
                    headers: {
                        'Authorization': `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,
                        'Content-Type': 'application/json',
                    },
                }
            )
            if (dodoRes.ok) {
                const dodoSub = await dodoRes.json()
                productId = dodoSub.product_id || ''
                customerId = dodoSub.customer?.customer_id || ''
                console.log('📦 Dodo subscription details:', { productId, customerId, status: dodoSub.status })
            } else {
                console.warn('⚠️ Could not fetch Dodo subscription:', dodoRes.status, await dodoRes.text())
            }
        } catch (e) {
            console.warn('⚠️ Error fetching Dodo subscription details:', e)
        }

        const planTier = productId ? getPlanTierFromProductId(productId) : 'reflect'
        const now = new Date()
        const periodEnd = new Date(now)
        periodEnd.setMonth(periodEnd.getMonth() + 1)

        console.log('📝 Creating subscription for user:', user.id, 'Plan:', planTier)

        // Upsert subscription
        const { error: upsertError } = await adminSupabase.from('subscriptions').upsert({
            user_id: user.id,
            dodo_customer_id: customerId || null,
            dodo_subscription_id: subscription_id,
            plan_tier: planTier,
            plan: planTier,
            status: 'active',
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
            updated_at: now.toISOString(),
        }, {
            onConflict: 'user_id'
        })

        if (upsertError) {
            console.error('❌ Error upserting subscription:', upsertError)
            return NextResponse.json({ error: upsertError.message }, { status: 500 })
        }

        // Create initial usage_tracking record
        const periodStart = new Date()
        periodStart.setDate(1)

        await adminSupabase.from('usage_tracking').upsert({
            user_id: user.id,
            period_start: periodStart.toISOString().split('T')[0],
            ai_reflections_count: 0,
            quick_reflect_count: 0,
            deep_reflect_count: 0,
            vent_count: 0,
        }, {
            onConflict: 'user_id,period_start',
            ignoreDuplicates: true
        })

        console.log('✅ Subscription activated via billing callback for user:', user.id, 'Plan:', planTier)

        return NextResponse.json({ status: 'activated', plan_tier: planTier })
    } catch (error: any) {
        console.error('❌ Billing activation error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
