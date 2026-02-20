import { Webhooks } from "@dodopayments/nextjs";
import { createClient } from "@supabase/supabase-js";
import { getPlanTierFromProductId } from "@/lib/pricing";
import { NextRequest, NextResponse } from "next/server";

// Create Supabase client with service role key for webhook operations
function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

interface DodoCustomer {
    customer_id: string;
    email: string;
    name?: string;
}

interface SubscriptionData {
    subscription_id: string;
    customer: DodoCustomer;
    product_id: string;
    status: string;
    next_billing_date?: string;
    current_period_start?: string;
    current_period_end?: string;
}

interface PaymentData {
    payment_id: string;
    customer: DodoCustomer;
    product_id?: string;
    product_cart?: Array<{ product_id: string; quantity: number }> | null;
    subscription_id?: string;
    status: string;
}

async function findUserIdByEmail(email: string): Promise<string | null> {
    const supabase = getSupabaseClient();
    
    console.log('🔍 Looking up user by email:', email);
    
    // First try profiles table
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single();
    
    if (profileError && profileError.code !== 'PGRST116') {
        console.error('⚠️ Error querying profiles table:', profileError.message);
    }
    
    if (profile?.id) {
        console.log('✅ Found user in profiles table:', profile.id);
        return profile.id;
    }
    
    console.log('ℹ️ User not found in profiles, trying auth.users...');
    
    // Try auth.users table via admin API
    const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
        console.error('⚠️ Error listing auth users:', authError.message);
        return null;
    }
    
    const authUser = authData?.users?.find(u => u.email?.toLowerCase() === email.toLowerCase());
    
    if (authUser?.id) {
        console.log('✅ Found user in auth.users:', authUser.id);
        return authUser.id;
    }
    
    console.error('❌ Could not find user with email:', email, '- User count searched:', authData?.users?.length || 0);
    return null;
}

async function activateUserSubscription(
    email: string,
    customerId: string,
    subscriptionId: string | null,
    productId: string
): Promise<boolean> {
    const supabase = getSupabaseClient();

    // Find user by email
    const userId = await findUserIdByEmail(email);
    
    if (!userId) {
        console.error('❌ Could not find user with email:', email);
        return false;
    }

    const planTier = getPlanTierFromProductId(productId);
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    console.log('📝 Creating subscription for user:', userId, 'Plan:', planTier, 'Product:', productId);

    // Upsert subscription record
    const { error } = await supabase.from('subscriptions').upsert({
        user_id: userId,
        dodo_customer_id: customerId,
        dodo_subscription_id: subscriptionId || `payment_${Date.now()}`,
        plan_tier: planTier,
        plan: planTier, // Keep backward compatibility
        status: 'active',
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        updated_at: now.toISOString(),
    }, {
        onConflict: 'user_id'
    });

    if (error) {
        console.error('❌ Error upserting subscription:', error);
        throw error;
    }

    // Also create initial usage_tracking record
    const periodStart = new Date();
    periodStart.setDate(1);
    
    const { error: usageError } = await supabase.from('usage_tracking').upsert({
        user_id: userId,
        period_start: periodStart.toISOString().split('T')[0],
        ai_reflections_count: 0,
        quick_reflect_count: 0,
        deep_reflect_count: 0,
        vent_count: 0,
    }, {
        onConflict: 'user_id,period_start',
        ignoreDuplicates: true
    });

    if (usageError) {
        console.error('⚠️ Error upserting usage_tracking:', usageError.message);
    }

    console.log('✅ Subscription activated for user:', userId, 'Plan:', planTier);
    return true;
}

async function handleSubscriptionActive(data: SubscriptionData) {
    console.log('📥 Processing subscription.active:', data.subscription_id);
    console.log('📦 Data:', JSON.stringify(data, null, 2));
    await activateUserSubscription(
        data.customer.email,
        data.customer.customer_id,
        data.subscription_id,
        data.product_id
    );
}

async function handlePaymentSucceeded(data: PaymentData) {
    console.log('📥 Processing payment.succeeded:', data.payment_id);
    
    // If this is a subscription payment, skip — subscription.active already handles it
    if (data.subscription_id) {
        console.log('ℹ️ Payment is for subscription', data.subscription_id, '— skipping (handled by subscription.active)');
        return;
    }
    
    // Get product_id from payment data (one-time payments)
    let productId = data.product_id;
    if (!productId && data.product_cart && data.product_cart.length > 0) {
        productId = data.product_cart[0].product_id;
    }
    
    if (!productId) {
        console.error('❌ No product_id found in payment data');
        return;
    }

    await activateUserSubscription(
        data.customer.email,
        data.customer.customer_id,
        null,
        productId
    );
}

async function handleSubscriptionCancelled(data: SubscriptionData) {
    console.log('📥 Processing subscription.cancelled:', data.subscription_id);

    const supabase = getSupabaseClient();
    const { error, count } = await supabase
        .from('subscriptions')
        .update({
            status: 'canceled',
            updated_at: new Date().toISOString()
        })
        .eq('dodo_subscription_id', data.subscription_id);

    if (error) {
        console.error('❌ Error cancelling subscription:', error);
        throw error;
    }

    console.log('✅ Subscription canceled:', data.subscription_id);
}

async function handleSubscriptionRenewed(data: SubscriptionData) {
    console.log('📥 Processing subscription.renewed:', data.subscription_id);

    const supabase = getSupabaseClient();
    
    // First check if subscription record exists
    const { data: existing } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('dodo_subscription_id', data.subscription_id)
        .single();
    
    if (!existing) {
        // No existing record — create one via activation flow
        console.log('⚠️ No existing subscription record found for renewal, creating one...');
        await activateUserSubscription(
            data.customer.email,
            data.customer.customer_id,
            data.subscription_id,
            data.product_id
        );
        return;
    }
    
    const { error } = await supabase
        .from('subscriptions')
        .update({
            status: 'active',
            current_period_end: data.next_billing_date,
            updated_at: new Date().toISOString()
        })
        .eq('dodo_subscription_id', data.subscription_id);

    if (error) {
        console.error('❌ Error renewing subscription:', error);
        throw error;
    }

    console.log('✅ Subscription renewed:', data.subscription_id);
}

// Check if webhook secret is configured
const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;

// Only create the Webhooks handler if the secret is configured
export const POST = webhookSecret
    ? Webhooks({
        webhookKey: webhookSecret,
        onPayload: async (payload) => {
            const type = payload.type;

            console.log(`🔔 Webhook received: ${type}`);
            console.log('📦 Full payload:', JSON.stringify(payload, null, 2));

            try {
                if (type === 'subscription.active' || type === 'subscription.updated') {
                    const data = payload.data as unknown as SubscriptionData;
                    await handleSubscriptionActive(data);
                } else if (type === 'payment.succeeded') {
                    const data = payload.data as unknown as PaymentData;
                    await handlePaymentSucceeded(data);
                } else if (type === 'subscription.cancelled') {
                    const data = payload.data as unknown as SubscriptionData;
                    await handleSubscriptionCancelled(data);
                } else if (type === 'subscription.renewed') {
                    const data = payload.data as unknown as SubscriptionData;
                    await handleSubscriptionRenewed(data);
                } else {
                    console.log(`ℹ️ Unhandled event type: ${type}`);
                }
            } catch (error: any) {
                console.error('❌ Webhook processing error:', error?.message || error);
                console.error('❌ Stack trace:', error?.stack);
                // Don't re-throw — return 200 so Dodo doesn't retry with the same broken data
                // The error is logged above for debugging
            }
        },
    })
    : async (request: NextRequest) => {
        // Log what we received even without secret configured
        try {
            const body = await request.text();
            console.warn('⚠️ Dodo Payments webhook secret not configured');
            console.log('📦 Raw body received:', body);
        } catch (e) {
            console.error('Error reading body:', e);
        }
        return NextResponse.json(
            { error: 'Webhook not configured' },
            { status: 503 }
        );
    };
