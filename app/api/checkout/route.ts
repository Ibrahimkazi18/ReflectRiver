import { Checkout } from "@dodopayments/nextjs";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Wrap the Checkout handler to intercept and redirect
const checkoutHandler = Checkout({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
    returnUrl: process.env.DODO_PAYMENTS_RETURN_URL!,
    environment: (process.env.DODO_PAYMENTS_ENVIRONMENT as 'test_mode' | 'live_mode') || 'test_mode',
    type: "static",
});

export async function GET(request: NextRequest) {
    // Get the authenticated user's email so Dodo uses it as the customer email
    const url = new URL(request.url);
    
    if (!url.searchParams.has('email')) {
        try {
            const supabase = await createClient();
            const { data: { user } } = await supabase.auth.getUser();
            
            if (user?.email) {
                url.searchParams.set('email', user.email);
                
                // Also try to get the user's name from profiles
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name')
                    .eq('id', user.id)
                    .single();
                
                if (profile?.full_name) {
                    url.searchParams.set('fullName', profile.full_name);
                }
                
                // Create a new request with the updated URL
                const newRequest = new NextRequest(url, {
                    headers: request.headers,
                    method: request.method,
                });
                
                const response = await checkoutHandler(newRequest);
                const data = await response.json();
                
                if (data.checkout_url) {
                    return NextResponse.redirect(data.checkout_url);
                }
                return NextResponse.json(data, { status: response.status });
            }
        } catch (e) {
            console.warn('⚠️ Could not get user email for checkout prefill:', e);
        }
    }
    
    // Fallback: call checkout without email prefill
    const response = await checkoutHandler(request);
    const data = await response.json();
    
    if (data.checkout_url) {
        return NextResponse.redirect(data.checkout_url);
    }
    
    return NextResponse.json(data, { status: response.status });
}
