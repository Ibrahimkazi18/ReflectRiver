# ReflectRiver — Dodo Payments Subscription E2E Implementation Guide

This document confirms the end-to-end Dodo Payments subscription model implementation in the app and provides the remaining database SQL, configuration steps, test plan, and rollout checklist.

Core implemented routes and libs:
- Checkout handler: [app/api/checkout/route.ts](app/api/checkout/route.ts)
- Customer Portal handler: [app/api/customer-portal/route.ts](app/api/customer-portal/route.ts)
- Webhooks handler (with signature verification via adapter): [app/api/webhooks/dodo-payments/route.ts](app/api/webhooks/dodo-payments/route.ts)
- Subscription read API: [app/api/billing/subscription/route.ts](app/api/billing/subscription/route.ts)
- Usage read API: [app/api/billing/usage/route.ts](app/api/billing/usage/route.ts)
- Plan config and limits: [lib/pricing.ts](lib/pricing.ts)
- Subscription/usage enforcement helpers: [lib/subscription.ts](lib/subscription.ts)
- Billing UI (pricing + dashboard):
  - [app/pricing/page.tsx](app/pricing/page.tsx)
  - [app/dashboard/billing/page.tsx](app/dashboard/billing/page.tsx)

Reference requirements from product doc: [.docs/dodo-payment-integration.md](.docs/dodo-payment-integration.md)


## 1) Environment variables (already present)

Set the following in your deployment environment (Vercel, etc.) and locally in .env.local:

- Dodo Payments
  - DODO_PAYMENTS_API_KEY
  - DODO_PAYMENTS_WEBHOOK_SECRET
  - DODO_PAYMENTS_ENVIRONMENT = test_mode | live_mode
  - DODO_PAYMENTS_RETURN_URL = https://<your-app>/dashboard/billing

- Product IDs
  - NEXT_PUBLIC_DODO_REFLECT_PRODUCT_ID
  - NEXT_PUBLIC_DODO_GROW_PRODUCT_ID
  - NEXT_PUBLIC_DODO_THRIVE_PRODUCT_ID
  - DODO_REFLECT_PRODUCT_ID (server-side mapping for webhooks)
  - DODO_GROW_PRODUCT_ID
  - DODO_THRIVE_PRODUCT_ID

- Supabase
  - NEXT_PUBLIC_SUPABASE_URL
  - NEXT_PUBLIC_SUPABASE_ANON_KEY
  - SUPABASE_SERVICE_ROLE_KEY (used only in webhook route with server SDK)


## 2) Database — subscriptions table (apply in Supabase)

Your code reads/writes to subscriptions and usage_tracking. The usage_tracking migration exists:
- [supabase/migrations/usage_tracking.sql](supabase/migrations/usage_tracking.sql)
- [supabase/migrations/20260209_dodo_mode_usage.sql](supabase/migrations/20260209_dodo_mode_usage.sql)

Create the subscriptions table exactly matching the product doc. Run this in Supabase SQL Editor:

```sql
-- Subscriptions table per product spec
create table if not exists public.subscriptions (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null,
  status text null default 'inactive'::text,
  plan text null default 'free'::text,
  current_period_start timestamp with time zone null,
  current_period_end timestamp with time zone null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  dodo_customer_id text null,
  dodo_subscription_id text null,
  plan_tier text null default 'reflect'::text,
  constraint subscriptions_pkey primary key (id),
  constraint subscriptions_user_id_key unique (user_id),
  constraint subscriptions_user_id_fkey foreign key (user_id) references profiles (id) on delete cascade,
  constraint subscriptions_status_check check (
    (
      status = any (
        array[
          'active'::text,
          'canceled'::text,
          'past_due'::text,
          'trialing'::text,
          'inactive'::text
        ]
      )
    )
  )
);

create index if not exists idx_subscriptions_user_id on public.subscriptions using btree (user_id);
create index if not exists idx_subscriptions_dodo_customer on public.subscriptions using btree (dodo_customer_id);
create index if not exists idx_subscriptions_dodo_subscription on public.subscriptions using btree (dodo_subscription_id);
```

Optional triggers (only if you have these utility functions defined; otherwise skip this block):
```sql
-- Optional: keep updated_at current on update (only if functions exist in your DB)
do $$
begin
  if exists (select 1 from pg_proc where proname = 'handle_updated_at') then
    drop trigger if exists set_subscriptions_updated_at on subscriptions;
    create trigger set_subscriptions_updated_at before update on subscriptions
    for each row execute function handle_updated_at();
  end if;

  if exists (select 1 from pg_proc where proname = 'update_updated_at_column') then
    drop trigger if exists update_subscriptions_updated_at on subscriptions;
    create trigger update_subscriptions_updated_at before update on subscriptions
    for each row execute function update_updated_at_column();
  end if;
end$$;
```

Row Level Security (recommended):
```sql
-- Enable RLS
alter table public.subscriptions enable row level security;

-- Authenticated users can view only their subscription
create policy "users can read own subscription"
on public.subscriptions
for select
to authenticated
using (auth.uid() = user_id);

-- Allow service role full access (webhook writes)
create policy "service role full access on subscriptions"
on public.subscriptions
for all
to service_role
using (true)
with check (true);
```

Manual testing helper (already included) if you need to seed a subscription:
- [supabase/migrations/manual_subscription_insert.sql](supabase/migrations/manual_subscription_insert.sql)


## 3) What the app does today

- Pricing/Checkout:
  - UI links the plan buttons to `/api/checkout?productId=pdt_xxx` so users are redirected to Dodo’s hosted checkout, then back to app via DODO_PAYMENTS_RETURN_URL.
  - Code: [app/pricing/page.tsx](app/pricing/page.tsx) and [app/dashboard/billing/page.tsx](app/dashboard/billing/page.tsx)

- Checkout handler:
  - [app/api/checkout/route.ts](app/api/checkout/route.ts)
  - Uses @dodopayments/nextjs Checkout (static GET) and redirects to the returned `checkout_url`.

- Webhooks:
  - [app/api/webhooks/dodo-payments/route.ts](app/api/webhooks/dodo-payments/route.ts)
  - Uses @dodopayments/nextjs Webhooks with signature verification via DODO_PAYMENTS_WEBHOOK_SECRET.
  - Handles:
    - subscription.active → upserts active subscription + seeds usage_tracking month row
    - subscription.renewed → updates period_end + keeps status active
    - subscription.cancelled → sets status cancelled
    - payment.succeeded → fallback to activate subscription if only payment event is received (maps `product_id` to plan_tier)
  - Product→plan mapping via [lib/pricing.ts](lib/pricing.ts) `getPlanTierFromProductId()` using server env IDs.

- Subscription/Usage enforcement:
  - [lib/subscription.ts](lib/subscription.ts)
  - AI reflections daily limit (per plan) and Ask Journal monthly mode limits (quick/deep/vent) using `checkAiReflectionUsage()`, `checkAskJournalUsage()`, `incrementAskJournalUsage()`.
  - Used by:
    - [app/api/journal/reflect/route.ts](app/api/journal/reflect/route.ts)
    - [app/api/chat/messages/route.ts](app/api/chat/messages/route.ts)

- Customer portal:
  - [app/api/customer-portal/route.ts](app/api/customer-portal/route.ts)
  - Links surfaced in dashboard billing page to manage billing / update payment method / cancel.


## 4) Dodo Dashboard — webhook configuration

In the Dodo Payments dashboard:
1. Add webhook endpoint URL:
   - https://<your-domain>/api/webhooks/dodo-payments
2. Subscribe to events:
   - subscription.active
   - subscription.renewed
   - subscription.cancelled
   - payment.succeeded
3. Copy the webhook secret and set it as DODO_PAYMENTS_WEBHOOK_SECRET in your env.


## 5) Sandbox end-to-end test plan (test_mode)

1) Start app:
- `npm run dev`

2) Expose local server with ngrok:
- `ngrok http 3000`
- Copy the HTTPS forwarding URL.

3) Configure webhook in Dodo dashboard:
- URL: `https://<ngrok-host>/api/webhooks/dodo-payments`
- Events: subscription.active, subscription.renewed, subscription.cancelled, payment.succeeded
- Secret: set/confirm, and put in local .env as DODO_PAYMENTS_WEBHOOK_SECRET

4) Ensure env set:
- DODO_PAYMENTS_API_KEY, DODO_PAYMENTS_ENVIRONMENT=test_mode
- Product IDs set (client + server IDs match)

5) Create a test checkout:
- Go to `/pricing` or `/dashboard/billing`
- Click a plan → redirected to Dodo hosted checkout
- Complete test payment → returned back to `/dashboard/billing`

6) Verify DB state in Supabase:
- `select * from public.subscriptions where user_id = '<your-user-id>';`
  - status = active
  - plan_tier matches plan (reflect/grow/thrive)
  - current_period_start and current_period_end set

- `select * from public.usage_tracking where user_id = '<your-user-id>' order by period_start desc limit 1;`
  - Month row exists with zeroed counters created by webhook

7) Verify limits in app:
- Try AI reflection and Ask Journal modes; UI should display remaining counts per the purchased plan on the Billing page.


## 6) Production rollout checklist

- Switch to live_mode:
  - Set DODO_PAYMENTS_ENVIRONMENT=live_mode
  - Use live API key for DODO_PAYMENTS_API_KEY
  - Use live product IDs for all DODO_* and NEXT_PUBLIC_DODO_* vars

- Webhooks:
  - Create a separate production webhook endpoint in Dodo dashboard pointing to the production domain
  - Set a separate production DODO_PAYMENTS_WEBHOOK_SECRET

- Security:
  - Webhook verification handled by the adapter; ensure only POST is allowed on the path
  - Keep SUPABASE_SERVICE_ROLE_KEY only on server (used in webhook route)
  - Do not log secrets
  - Ensure RLS policies exist (see section 2)

- Observability:
  - Add logging and error capture to monitor webhook processing results
  - Track failed events and implement re-delivery handling via Dodo dashboard (adapter already throws on error)

- Idempotency:
  - Upserts used on subscriptions and usage rows make webhook processing idempotent for replays.

- Currency note:
  - Dodo API amounts are in smallest unit of currency (e.g., USD cents).


## 7) References (official docs)

- Next.js adapter (handlers for Checkout / Portal / Webhooks)
  - https://github.com/dodopayments/dodo-adapters/blob/main/packages/nextjs/README.md
  - https://docs.dodopayments.com/developer-resources/nextjs-adaptor

- Checkout Sessions / Payments / Subscriptions API references
  - Payments (one-time): https://docs.dodopayments.com/api-reference/payments/post-payments
  - Subscriptions (recurring): https://docs.dodopayments.com/api-reference/subscriptions/post-subscriptions
  - Checkout Session guide: https://docs.dodopayments.com/developer-resources/checkout-session


## 8) Notes on minor enhancements (optional)

- Checkout prefill:
  - You can pass customer details to the GET checkout via querystring (email, fullName, etc.) for better UX.
  - Example: `/api/checkout?productId=...&email=user@example.com&fullName=John%20Doe`

- Metadata:
  - For correlation you can attach `metadata_userId=<uuid>` in checkout link; webhook still maps via email today.

- Plan mapping:
  - Ensure both client `NEXT_PUBLIC_DODO_*` and server `DODO_*` product IDs are aligned so webhooks resolve correct plan_tier.
