export type PlanTier = 'free' | 'reflect' | 'grow' | 'thrive';
export type AskJournalMode = 'quick' | 'deep' | 'vent';

export interface PlanLimits {
    journalEntries: 'unlimited' | number;
    aiReflectionsPerDay: number;
    quickReflect: number;
    deepReflect: number;
    vent: number;
    chatRetentionDays: number;
}

export interface PlanConfig {
    id: PlanTier;
    name: string;
    tagline: string;
    price: number;
    priceId: string; // Dodo product ID (pdt_xxx)
    features: string[];
    limits: PlanLimits;
    popular?: boolean;
}

// Free tier limits for users without subscription
export const FREE_LIMITS: PlanLimits = {
    journalEntries: 'unlimited',
    aiReflectionsPerDay: 1,
    quickReflect: 5,
    deepReflect: 2,
    vent: 5,
    chatRetentionDays: 7,
};

// Plan configurations - product IDs should be set in environment variables
export const PLANS: Record<PlanTier, PlanConfig> = {
    free: {
        id: 'free',
        name: 'Free',
        tagline: 'Try ReflectRiver with limited features',
        price: 0,
        priceId: '',
        features: [
            'Unlimited journal entries',
            '1 AI Reflection per day',
            '5 Quick Reflect sessions/month',
            '2 Deep Reflect sessions/month',
            '5 Vent sessions/month',
            '7-day chat retention',
        ],
        limits: FREE_LIMITS,
    },
    reflect: {
        id: 'reflect',
        name: 'Reflect',
        tagline: 'Start your journey of self-discovery',
        price: 9.99,
        priceId: process.env.NEXT_PUBLIC_DODO_REFLECT_PRODUCT_ID || '',
        features: [
            'Unlimited journal entries',
            '1 AI Reflection per day',
            '15 Quick Reflect sessions',
            '5 Deep Reflect sessions',
            '30 Vent sessions',
            '30-day chat retention',
            'Email support',
        ],
        limits: {
            journalEntries: 'unlimited',
            aiReflectionsPerDay: 1,
            quickReflect: 15,
            deepReflect: 5,
            vent: 30,
            chatRetentionDays: 30,
        },
    },
    grow: {
        id: 'grow',
        name: 'Grow',
        tagline: 'Unlock deeper insights into your life',
        price: 14.99,
        priceId: process.env.NEXT_PUBLIC_DODO_GROW_PRODUCT_ID || '',
        popular: true,
        features: [
            'Unlimited journal entries',
            '2 AI Reflections per day',
            '30 Quick Reflect sessions',
            '10 Deep Reflect sessions',
            '50 Vent sessions',
            '90-day chat retention',
            'Priority email support',
            'Export your data',
        ],
        limits: {
            journalEntries: 'unlimited',
            aiReflectionsPerDay: 2,
            quickReflect: 30,
            deepReflect: 10,
            vent: 50,
            chatRetentionDays: 90,
        },
    },
    thrive: {
        id: 'thrive',
        name: 'Thrive',
        tagline: 'Complete self-awareness & unlimited growth',
        price: 24.99,
        priceId: process.env.NEXT_PUBLIC_DODO_THRIVE_PRODUCT_ID || '',
        features: [
            'Unlimited journal entries',
            '3 AI Reflections per day',
            '50 Quick Reflect sessions',
            '20 Deep Reflect sessions',
            '100 Vent sessions',
            '1-year chat history',
            'Priority support (24hr)',
            'Early access to features',
        ],
        limits: {
            journalEntries: 'unlimited',
            aiReflectionsPerDay: 3,
            quickReflect: 50,
            deepReflect: 20,
            vent: 100,
            chatRetentionDays: 365,
        },
    },
};

// Paid plans only (for pricing page)
export const PAID_PLANS_ARRAY: PlanConfig[] = [PLANS.reflect, PLANS.grow, PLANS.thrive];

// All plans including free
export const PLANS_ARRAY: PlanConfig[] = [PLANS.free, PLANS.reflect, PLANS.grow, PLANS.thrive];

// Helper to get plan by ID
export function getPlanById(planId: PlanTier): PlanConfig {
    return PLANS[planId];
}

// Helper to check if a limit is unlimited
export function isUnlimited(limit: number | 'unlimited'): limit is 'unlimited' {
    return limit === 'unlimited';
}

// Get the limit key for a specific Ask Journal mode
export function getModeLimit(mode: AskJournalMode): keyof PlanLimits {
    const modeToLimit: Record<AskJournalMode, keyof PlanLimits> = {
        quick: 'quickReflect',
        deep: 'deepReflect',
        vent: 'vent',
    };
    return modeToLimit[mode];
}

// Product ID to plan tier mapping (for webhooks)
export function getPlanTierFromProductId(productId: string): PlanTier {
    // Hardcoded fallbacks in case env vars aren't loaded at runtime
    const reflectId = process.env.DODO_REFLECT_PRODUCT_ID || 'pdt_0NXi0Zd8jWjcvFuw7Absp';
    const growId = process.env.DODO_GROW_PRODUCT_ID || 'pdt_0NXi0fDboj5aNNGX0krMg';
    const thriveId = process.env.DODO_THRIVE_PRODUCT_ID || 'pdt_0NXi0lamTQIfurW6b5Hid';
    
    const mapping: Record<string, PlanTier> = {
        [reflectId]: 'reflect',
        [growId]: 'grow',
        [thriveId]: 'thrive',
    };
    
    const tier = mapping[productId];
    console.log(`📍 getPlanTierFromProductId: ${productId} -> ${tier || 'reflect (default)'}`);
    return tier || 'reflect';
}
