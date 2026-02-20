## Payment Integration

for the payment integration we are using the dodo payment gateway.

## Dodo Payment Gateway

we have pricing plans with us:
1. Reflect:$9.99/month
    - unlimited journal entry for the whole month
    - 1 AI Reflect per day
    - 15 Quick Reflect 
    - 5 deep reflect
    - 30 vent 
 
2. Grow:$14.99/month
    - unlimited journal entry for the whole month
    - 2 AI Reflect per day
    - 30 Quick Reflect 
    - 10 deep reflect
    - 50 vent 

3. Thrive:$24.99/mo
    - unlimited journal entry for the whole month
    - 3 AI Reflect per day
    - 50 Quick Reflect 
    - 20 deep reflect
    - 100 vent 

So the above are the pricing plans for ReflectRiver. 

Now i want you to integrate the entire payment workflow in the app. When the user comes and clicks on the whatever button to buy the plan the user should be redirected to the dodo payment gateway and after the payment is done the user should be redirected to the app and the user's subscription should be updated in the database and the user should be able to use the app according to the plan he has purchased. 

# subscriptions table in supabase schema:
create table public.subscriptions (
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
  constraint subscriptions_user_id_fkey foreign KEY (user_id) references profiles (id) on delete CASCADE,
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
) TABLESPACE pg_default;

create index IF not exists idx_subscriptions_user_id on public.subscriptions using btree (user_id) TABLESPACE pg_default;

create index IF not exists idx_subscriptions_dodo_customer on public.subscriptions using btree (dodo_customer_id) TABLESPACE pg_default;

create index IF not exists idx_subscriptions_dodo_subscription on public.subscriptions using btree (dodo_subscription_id) TABLESPACE pg_default;

create trigger set_subscriptions_updated_at BEFORE
update on subscriptions for EACH row
execute FUNCTION handle_updated_at ();

create trigger update_subscriptions_updated_at BEFORE
update on subscriptions for EACH row
execute FUNCTION update_updated_at_column ();

# Usage_tracking table in supabase:
create table public.usage_tracking (
  id uuid not null default gen_random_uuid (),
  user_id uuid not null,
  period_start date not null,
  ai_reflections_count integer null default 0,
  ask_journal_count integer null default 0,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint usage_tracking_pkey primary key (id),
  constraint usage_tracking_user_id_period_start_key unique (user_id, period_start),
  constraint usage_tracking_user_id_fkey foreign KEY (user_id) references auth.users (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_usage_tracking_user_period on public.usage_tracking using btree (user_id, period_start) TABLESPACE pg_default;

So these are the two table related to it too, so now i want you to integrate the entire workflow properly without any problem.