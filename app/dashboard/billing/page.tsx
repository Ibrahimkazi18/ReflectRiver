"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
    CreditCard,
    Check,
    Calendar,
    ExternalLink,
    Loader2,
    Sparkles,
    Star,
    Zap,
    ArrowUpRight,
    Brain,
    MessageCircle,
    Flame,
    Heart,
} from "lucide-react";
import { PLANS, PAID_PLANS_ARRAY, type PlanTier, type PlanConfig } from "@/lib/pricing";

// Product IDs for checkout - accessed at runtime on client (exclude free tier)
const PRODUCT_IDS: Record<Exclude<PlanTier, 'free'>, string> = {
    reflect: process.env.NEXT_PUBLIC_DODO_REFLECT_PRODUCT_ID || 'pdt_0NXi0Zd8jWjcvFuw7Absp',
    grow: process.env.NEXT_PUBLIC_DODO_GROW_PRODUCT_ID || 'pdt_0NXi0fDboj5aNNGX0krMg',
    thrive: process.env.NEXT_PUBLIC_DODO_THRIVE_PRODUCT_ID || 'pdt_0NXi0lamTQIfurW6b5Hid',
};

interface Subscription {
    id: string;
    user_id: string;
    status: string;
    plan: string;
    plan_tier: PlanTier | null;
    current_period_start: string | null;
    current_period_end: string | null;
    dodo_customer_id: string | null;
    dodo_subscription_id: string | null;
}

const tierIcons: Record<PlanTier, typeof Sparkles> = {
    free: Sparkles,
    reflect: Sparkles,
    grow: Star,
    thrive: Zap,
};

function formatDate(dateString: string | null): string {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function getPlanConfig(subscription: Subscription | null): PlanConfig | null {
    if (!subscription) return null;
    const tier = subscription.plan_tier || (subscription.plan as PlanTier);
    return PLANS[tier] || null;
}

function UpgradeCard({ plan, currentTier }: { plan: PlanConfig; currentTier: PlanTier | null }) {
    const Icon = tierIcons[plan.id];
    const isCurrentPlan = currentTier === plan.id;
    const tierOrder: Array<Exclude<PlanTier, 'free'>> = ["reflect", "grow", "thrive"];
    const currentIndex = currentTier && currentTier !== 'free' ? tierOrder.indexOf(currentTier as Exclude<PlanTier, 'free'>) : -1;
    const planIndex = plan.id !== 'free' ? tierOrder.indexOf(plan.id as Exclude<PlanTier, 'free'>) : -1;
    const isUpgrade = planIndex > currentIndex;

    if (isCurrentPlan || plan.id === 'free') return null;

    const productId = PRODUCT_IDS[plan.id as Exclude<PlanTier, 'free'>];

    return (
        <div className="bg-card/50 rounded-xl border border-border p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Icon className="w-5 h-5 text-foreground" />
                </div>
                <div>
                    <h4 className="font-medium text-foreground">{plan.name}</h4>
                    <p className="text-sm text-muted-foreground">${plan.price}/month</p>
                </div>
            </div>
            <Button variant={isUpgrade ? "default" : "outline"} size="sm" asChild>
                <Link href={`/api/checkout?productId=${productId}`}>
                    {isUpgrade ? "Upgrade" : "Switch"}
                    <ArrowUpRight className="w-3 h-3 ml-1" />
                </Link>
            </Button>
        </div>
    );
}

interface UsageData {
    hasSubscription: boolean;
    usage?: {
        ai_reflections_today: number;
        quick_reflect: number;
        deep_reflect: number;
        vent: number;
    };
    limits?: {
        ai_reflections_per_day: number;
        quick_reflect: number;
        deep_reflect: number;
        vent: number;
        journal_entries: 'unlimited';
    };
    period?: {
        start: string;
        end: string;
    };
}

export default function BillingPage() {
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [usage, setUsage] = useState<UsageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                // Check if returning from checkout with subscription_id
                const urlParams = new URLSearchParams(window.location.search);
                const subscriptionId = urlParams.get('subscription_id');
                const status = urlParams.get('status');

                if (subscriptionId && status === 'active') {
                    console.log('📥 Activating subscription from checkout return:', subscriptionId);
                    try {
                        const activateRes = await fetch('/api/billing/activate', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ subscription_id: subscriptionId }),
                        });
                        const activateData = await activateRes.json();
                        console.log('✅ Activation result:', activateData);
                        
                        // Clean URL params after activation
                        window.history.replaceState({}, '', '/dashboard/billing');
                    } catch (e) {
                        console.warn('⚠️ Activation call failed:', e);
                    }
                }

                // Fetch subscription and usage in parallel
                const [subRes, usageRes] = await Promise.all([
                    fetch("/api/billing/subscription"),
                    fetch("/api/billing/usage")
                ]);
                
                const subData = await subRes.json();
                const usageData = await usageRes.json();

                if (subData.error) {
                    setError(subData.error);
                } else {
                    setSubscription(subData.subscription);
                }
                
                setUsage(usageData);
            } catch (err) {
                setError("Failed to load billing data");
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    const planConfig = getPlanConfig(subscription);
    const currentTier = subscription?.plan_tier || (subscription?.plan as PlanTier) || null;
    const Icon = currentTier ? tierIcons[currentTier] : Sparkles;
    const isActive = subscription?.status === "active";

    if (loading) {
        return (
            <div className="max-w-full flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
            </div>
        );
    }

    // No subscription - show plans to subscribe
    if (!subscription || !isActive) {
        return (
            <div className="max-w-full space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
                        Billing
                    </h1>
                    <p className="text-sm sm:text-base text-muted-foreground mt-1">
                        Choose a plan to unlock all ReflectRiver features
                    </p>
                </div>

                {/* No Active Subscription */}
                <Card>
                    <CardHeader>
                        <CardTitle>Get Started with ReflectRiver</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-6">
                            You don&apos;t have an active subscription. Choose a plan to start
                            your journey of self-discovery.
                        </p>

                        <div className="grid gap-4">
                            {PAID_PLANS_ARRAY.map((plan: PlanConfig) => {
                                const PlanIcon = tierIcons[plan.id];
                                return (
                                    <div
                                        key={plan.id}
                                        className={`bg-card rounded-xl border p-6 ${plan.popular ? "border-slate-900" : "border-border"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${plan.popular ? "bg-slate-900/20" : "bg-secondary"
                                                        }`}
                                                >
                                                    <PlanIcon
                                                        className={`w-6 h-6 ${plan.popular ? "text-slate-900" : "text-foreground"
                                                            }`}
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-bold text-foreground">
                                                            {plan.name}
                                                        </h3>
                                                        {plan.popular && (
                                                            <Badge
                                                                variant="secondary"
                                                                className="bg-slate-900/10 text-slate-900"
                                                            >
                                                                Popular
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {plan.tagline}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-2xl font-bold text-foreground">
                                                    ${plan.price}
                                                </span>
                                                <span className="text-muted-foreground">/mo</span>
                                            </div>
                                        </div>

                                        <div className="grid sm:grid-cols-2 gap-2 mb-4">
                                            {plan.features.slice(0, 4).map((feature: string) => (
                                                <div key={feature} className="flex items-center gap-2">
                                                    <Check className="w-4 h-4 text-slate-900 flex-shrink-0" />
                                                    <span className="text-sm text-foreground">{feature}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <Button
                                            className="w-full"
                                            variant={plan.popular ? "default" : "outline"}
                                            asChild
                                        >
                                            <Link href={`/api/checkout?productId=${PRODUCT_IDS[plan.id as Exclude<PlanTier, 'free'>]}`}>
                                                Get {plan.name}
                                            </Link>
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Has active subscription
    return (
        <div className="max-w-full space-y-6 sm:space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold font-heading text-foreground">
                    Billing
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                    Manage your subscription and payment details
                </p>
            </div>

            {/* Current Plan */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Current Plan</CardTitle>
                        <Badge
                            variant="secondary"
                            className={
                                isActive
                                    ? "bg-slate-900/10 text-slate-900"
                                    : "bg-destructive/10 text-destructive"
                            }
                        >
                            {subscription.status === "active"
                                ? "Active"
                                : subscription.status === "cancelled"
                                    ? "Cancelled"
                                    : subscription.status}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-slate-900/10 flex items-center justify-center flex-shrink-0">
                                <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-slate-900" />
                            </div>
                            <div>
                                <h3 className="text-lg sm:text-xl font-semibold text-foreground">
                                    ReflectRiver {planConfig?.name || "Pro"}
                                </h3>
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                    {planConfig?.tagline || "Full access to all features"}
                                </p>
                            </div>
                        </div>
                        <div className="text-left sm:text-right">
                            <span className="text-2xl sm:text-3xl font-bold text-foreground">
                                ${planConfig?.price || "9.99"}
                            </span>
                            <span className="text-muted-foreground">/month</span>
                        </div>
                    </div>

                    <Separator />

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-medium text-foreground">
                                    Next billing date
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {formatDate(subscription.current_period_end)}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <CreditCard className="w-5 h-5 text-muted-foreground" />
                            <div>
                                <p className="text-sm font-medium text-foreground">
                                    Payment method
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Managed via payment portal
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
                        {subscription.dodo_customer_id && (
                            <>
                                <Button variant="default" asChild>
                                    <Link
                                        href={`/api/customer-portal?customer_id=${subscription.dodo_customer_id}`}
                                        target="_blank"
                                    >
                                        Manage Billing
                                        <ExternalLink className="w-4 h-4 ml-2" />
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={`/api/customer-portal?customer_id=${subscription.dodo_customer_id}`}
                                        target="_blank"
                                    >
                                        Update Payment Method
                                        <CreditCard className="w-4 h-4 ml-2" />
                                    </Link>
                                </Button>
                                <Button variant="ghost" className="text-destructive hover:text-destructive" asChild>
                                    <Link
                                        href={`/api/customer-portal?customer_id=${subscription.dodo_customer_id}`}
                                        target="_blank"
                                    >
                                        Cancel Subscription
                                    </Link>
                                </Button>
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Features Included */}
            <Card>
                <CardHeader>
                    <CardTitle>What&apos;s Included</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid sm:grid-cols-2 gap-3">
                        {(planConfig?.features || []).map((feature) => (
                            <div key={feature} className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-slate-900/10 flex items-center justify-center flex-shrink-0">
                                    <Check className="w-3 h-3 text-slate-900" />
                                </div>
                                <span className="text-sm text-foreground">{feature}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Usage Stats */}
            {usage?.hasSubscription && usage.usage && usage.limits && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Monthly Usage</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* AI Reflections (Daily) */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Brain className="w-4 h-4 text-slate-900" />
                                    <span className="text-sm font-medium">AI Reflections (Resets Everyday)</span>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {usage.usage.ai_reflections_today} / {usage.limits.ai_reflections_per_day}
                                </span>
                            </div>
                            <Progress 
                                value={(usage.usage.ai_reflections_today / usage.limits.ai_reflections_per_day) * 100} 
                                className="h-2"
                            />
                        </div>

                        {/* Quick Reflect */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <MessageCircle className="w-4 h-4 text-blue-500" />
                                    <span className="text-sm font-medium">Quick Reflect</span>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {usage.usage.quick_reflect} / {usage.limits.quick_reflect}
                                </span>
                            </div>
                            <Progress 
                                value={(usage.usage.quick_reflect / usage.limits.quick_reflect) * 100} 
                                className="h-2"
                            />
                        </div>

                        {/* Deep Reflect */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Heart className="w-4 h-4 text-pink-500" />
                                    <span className="text-sm font-medium">Deep Reflect</span>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {usage.usage.deep_reflect} / {usage.limits.deep_reflect}
                                </span>
                            </div>
                            <Progress 
                                value={(usage.usage.deep_reflect / usage.limits.deep_reflect) * 100} 
                                className="h-2"
                            />
                        </div>

                        {/* Vent */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Flame className="w-4 h-4 text-orange-500" />
                                    <span className="text-sm font-medium">Vent</span>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {usage.usage.vent} / {usage.limits.vent}
                                </span>
                            </div>
                            <Progress 
                                value={(usage.usage.vent / usage.limits.vent) * 100} 
                                className="h-2"
                            />
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Upgrade Options */}
            {currentTier !== "thrive" && (
                <Card>
                    <CardHeader>
                        <CardTitle>Upgrade Your Plan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {PAID_PLANS_ARRAY.map((plan: PlanConfig) => (
                            <UpgradeCard key={plan.id} plan={plan} currentTier={currentTier} />
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* Legal Links */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <Link
                    href="/terms"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                >
                    Terms of Service
                    <ExternalLink className="w-3 h-3" />
                </Link>
                <Link
                    href="/privacy"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                >
                    Privacy Policy
                    <ExternalLink className="w-3 h-3" />
                </Link>
                <Link
                    href="/refund"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                >
                    Refund Policy
                    <ExternalLink className="w-3 h-3" />
                </Link>
            </div>
        </div>
    );
}
