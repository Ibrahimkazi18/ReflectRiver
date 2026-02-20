MindFold v1 – Dashboard Functional Spec (for Coding Agent)[1]

This document describes the **functional behavior and data flows** for MindFold’s authenticated dashboard (How You Are, Journal, Ask Journal, Billing, Settings) using Supabase (Postgres + Auth) and Gemini 2.5 Flash for AI. UI/UX is assumed to be already implemented; this is **behavior + data + integration** only.[2]

***

## 0. Supabase schema (current + optional extensions)

Existing tables (from context):

- profiles(id, email, full_name, avatar_url, created_at, updated_at)
- journal_entries(id, user_id, entry_date, content, created_at, updated_at)
- mental_metrics(id, user_id, entry_id, mental_health, stress, happiness, accountability, burnout_risk, created_at, updated_at)
- ai_reflections(id, entry_id, emotional_summary, key_insights (jsonb), reflective_questions (jsonb), themes (jsonb), created_at, updated_at)
- subscriptions(id, user_id, status, plan_type, current_period_start, current_period_end, stripe_customer_id, stripe_subscription_id, created_at, updated_at)
- chat_conversations(id, user_id, title, created_at, updated_at)
- chat_messages(id, conversation_id, role, content, context_entries (jsonb), created_at, updated_at)
- user_settings(id, user_id, theme, created_at, updated_at)
- user_aggregate_metrics(id, user_id, mental_health_avg, stress_avg, happiness_avg, accountability_avg, burnout_risk_avg, entry_count, last_calculated_at, created_at, updated_at)[3]

### 0.1 New / adjusted schema (only if absolutely necessary)

1. **profiles.created_at as account start date**
   - Use existing `profiles.created_at` as the **start date** for the Journal calendar view (no new column needed).

2. **highlighted_text table (optional but recommended)**  
   For mapping AI insights to specific spans in the journal text:

   - `highlighted_text`
     - id (uuid, PK)
     - entry_id (uuid, FK → journal_entries.id)
     - start_index (integer) — character index in content
     - end_index (integer) — exclusive character index
     - insight_type (text) — e.g. "trigger", "pattern", "strength"
     - description (text) — explanation shown on hover/click
     - created_at (timestamptz)
     - updated_at (timestamptz)

   This is already referenced in your initial description; if not present, create it.[4]

3. **chat_conversations.expiry_date (optional)**
   - Alternatively, chats can be deleted via scheduled job based on created_at. No new column strictly required; we will define deletion logic using `created_at + 30 days`.[5]

All RLS policies must ensure user isolation (`user_id = auth.uid()` where applicable).[3]

***

## 1. Authentication (Supabase Auth)

### 1.1 Requirements

- Email/password authentication using Supabase Auth.
- Signup with: **name, email, password**.
- Login with: **email, password**.
- Logout support.
- Ensure a `profiles` row exists for every authenticated user.[1]

### 1.2 Flows

**Signup**

1. Frontend collects: `full_name`, `email`, `password`.
2. Call `supabase.auth.signUp({ email, password, options: { data: { full_name }}})` OR:
   - After successful signUp, insert into `profiles`:
     - id = `auth.user.id`
     - email = email
     - full_name = full_name
3. Redirect to `/dashboard/how-you-are` after confirmation / session is ready.

**Login**

1. Frontend collects: `email`, `password`.
2. Call `supabase.auth.signInWithPassword({ email, password })`.
3. On success:
   - Fetch `profiles` for `auth.user.id`.
   - Fetch `user_settings` (for theme) and `subscriptions` (for gating) as needed.[1]
4. Redirect to `/dashboard/how-you-are`.

**Logout**

1. Call `supabase.auth.signOut()`.
2. Clear client user state.
3. Redirect to public route (e.g., `/` or `/login`).

**Route protection**

- All `/dashboard/*` routes:
  - Check Supabase session on server (RSC/middleware) or client.
  - If no session: redirect to `/login`.[2]

***

## 2. “How You Are” Page

### 2.1 Purpose

Shows **aggregated mental metrics** and trends over time derived from per-entry `mental_metrics`, plus journaling streak.[6]

### 2.2 Data sources

- `user_aggregate_metrics` (one row per user_id).
- `mental_metrics` joined with `journal_entries` (for trend lines).
- `journal_entries` (for streak calculation).[7]

### 2.3 Behavior

**2.3.1 Initial load**

- For current `user_id`:
  - Get `user_aggregate_metrics` row (if any).
  - If no row or `entry_count = 0`:
    - Show an empty state (handled in UI; functionally, just return no metrics).

**2.3.2 Metric aggregation logic**

- Whenever mental metrics are created/updated/deleted (see Journal section), recompute:

  - `mental_health_avg` = AVG(mental_health) over all `mental_metrics` for `user_id`.
  - `stress_avg`, `happiness_avg`, `accountability_avg`, `burnout_risk_avg` similarly.
  - `entry_count` = COUNT(*) of mental_metrics for user_id.
  - `last_calculated_at` = now().[7]

- If no mental_metrics for user:
  - Either delete `user_aggregate_metrics` row or set all averages to NULL and `entry_count = 0`.

**2.3.3 Trend chart data**

- For a selected period (default 30 days; optionally 7/90):
  - Query `mental_metrics` JOIN `journal_entries` ON `mental_metrics.entry_id = journal_entries.id`
  - Filter `journal_entries.entry_date` in `[today - N days, today]`.
  - GROUP BY `entry_date`:
    - daily average for all metrics (mental_health, stress, happiness, accountability, burnout_risk).[6]
  - Return an array of { entry_date, mental_health_avg, stress_avg, ... }.

**2.3.4 Journaling streak**

- For last 90 days:
  - Query `journal_entries` GROUP BY `entry_date` WHERE `user_id = current` and `entry_date` in range.
  - For each date, count entries; any count > 0 is an “active” day.[8]
- Optionally compute:
  - current_streak: consecutive active days ending at today.
  - longest_streak: max consecutive active days in that range.

***

## 3. Journal Page (with Calendar)

### 3.1 Purpose

Calendar‑first interface for **writing, viewing, and managing daily entries**, plus getting AI reflections and mental metrics per date.[9]

### 3.2 Data sources

- `profiles.created_at` – calendar start date.
- `journal_entries` – per-day content.
- `ai_reflections` – reflection per entry.
- `mental_metrics` – metrics per entry.
- `highlighted_text` (if implemented) – map AI insights to text spans.
- `user_aggregate_metrics` – updated after metric changes.[4]

### 3.3 Calendar behavior

- The calendar should:
  - Cover from `profiles.created_at` (account creation date) up to current date.
  - For any date:
    - If there is at least one `journal_entries` row for that date & user → mark as “has entry”.
    - Otherwise, treat as empty date.

- When the user clicks:
  - **Past date with entry**:
    - Load that date’s entry (or entries; see below).
  - **Today or a date without entry**:
    - Load a “new entry” editor state for that date.

**If multiple entries per date are allowed**:
- Decide on one of:
  - Restrict to one entry per `user_id + entry_date` using unique constraint, or
  - Support multiple entries and show a list under the calendar.  
For simplicity and mental‑model clarity, **v1 should enforce one entry per user per date** via a unique constraint on (`user_id`, `entry_date`).[8]

### 3.4 Entry operations

#### 3.4.1 Read entry for date

- On date selection:
  - Query `journal_entries` by `user_id` and `entry_date`.
  - If exists:
    - Load `content`, `created_at`, `updated_at`.
    - Fetch `ai_reflections` where `entry_id = journal_entries.id`.
    - Fetch `mental_metrics` where `entry_id = journal_entries.id`.
    - Fetch `highlighted_text` spans if table present.[10]

#### 3.4.2 Create / update entry

- When user types and saves for a date:

**Create**

1. Check if row exists for (`user_id`, `entry_date`).
2. If not:
   - Insert into `journal_entries`:
     - user_id, entry_date, content, created_at = now(), updated_at = now().

**Update**

1. If entry exists:
   - Update `content` and `updated_at`.

Autosave can be implemented with “dirty” checks + timer; functionally, it calls the same insert/update logic as above.[9]

#### 3.4.3 Delete entry

- On delete action for a given date:
  - Delete `highlighted_text` where `entry_id` = entry.id.
  - Delete `ai_reflections` where `entry_id` = entry.id.
  - Delete `mental_metrics` where `entry_id` = entry.id.
  - Delete `journal_entries` row.  
  - Recompute `user_aggregate_metrics` for that user (see 2.3.2).[1]

### 3.5 AI Reflection & Mental Metrics (Gemini 2.5 Flash)

#### 3.5.1 Trigger

- When user clicks “Save & Reflect” (or equivalent action):
  - Ensure `journal_entries` row for that date is persisted.
  - Then call the AI pipeline.[4]

#### 3.5.2 Input to Gemini

- Provide:
  - The full `content` of this entry.
  - Optionally, brief summaries / snippets of recent N entries to give context.
  - Instruction prompt:
    - Generate:
      - Emotional summary,
      - Key moments,
      - Reflective questions,
      - Themes,
      - Soft scores for mental_health, stress, happiness, accountability, burnout_risk (0–100),
      - Span annotations pointing to specific text segments and their explanations (for `highlighted_text` records).
    - Avoid clinical/diagnostic language; focus on reflection and patterns, not medical advice.[5]

#### 3.5.3 Output mapping

- AI output must be normalized into:

1. `ai_reflections`:
   - `entry_id`
   - `emotional_summary` – short paragraph.
   - `key_insights` (jsonb) – list of objects, e.g. `{ "label": "...", "detail": "...", "span_index": 0 }`
   - `reflective_questions` (jsonb) – list of strings or objects.
   - `themes` (jsonb) – e.g. `{ "name": "burnout", "weight": 0.8 }`.[4]

2. `mental_metrics`:
   - `user_id`
   - `entry_id`
   - `mental_health`, `stress`, `happiness`, `accountability`, `burnout_risk` (integer 0–100).[5]

3. `highlighted_text` (if used):
   - For each annotated span:
     - `entry_id`
     - `start_index`, `end_index`
     - `insight_type`
     - `description`

#### 3.5.4 Persistence rules

- Upsert behavior:
  - If `ai_reflections` exists for `entry_id`, update.
  - If `mental_metrics` exists for `entry_id`, update.
  - Delete old `highlighted_text` for this entry and reinsert new spans.

- After saving `mental_metrics`:
  - Recompute `user_aggregate_metrics` (see 2.3.2).

### 3.6 Hover/click insights

- Functionally:
  - For a loaded entry, fetch all `highlighted_text` for `entry_id`.
  - Return spans + descriptions; the UI will:
    - Highlight those positions in the text.
    - On hover or click, show `description`.[10]

***

## 4. Ask Journal Page

### 4.1 Purpose

Conversational interface that **answers questions grounded in the user’s own journal history**, giving tailored insights and examples from their life.[10]

### 4.2 Data sources

- `chat_conversations` – one per chat.
- `chat_messages` – message history.
- `journal_entries`, `ai_reflections`, `mental_metrics` – long‑term life context.
- `context_entries` in `chat_messages` – which entries were used for that answer.[4]

### 4.3 Conversation lifecycle

#### 4.3.1 Creating a new chat

- When user starts typing in “new chat” mode:
  - On sending first message:
    - Insert new `chat_conversations`:
      - user_id
      - title: first N chars of question or AI‑generated short title.
      - created_at = now(), updated_at = now().[1]
    - Insert `chat_messages` with:
      - conversation_id
      - role = 'user'
      - content
      - created_at = now().

#### 4.3.2 Listing and loading chats

- For current `user_id`:
  - Query `chat_conversations` WHERE created_at >= now() - 30 days (see retention below).
  - Order by updated_at DESC.
- When user selects a conversation:
  - Fetch `chat_messages` for that `conversation_id`, ordered by `created_at ASC`.

#### 4.3.3 Retention (30 days)

- Old chats (> 30 days) must not appear and must be **deleted**, not just hidden.
- Implement periodic cleanup:
  - Background job (e.g., cron) that:
    - SELECT `chat_conversations` WHERE `created_at < now() - interval '30 days'`.
    - For each, delete associated `chat_messages` then `chat_conversations`.[5]
- Alternatively, run cleanup on user login or Ask Journal load, but cron is cleaner.

### 4.4 Message handling & AI integration

#### 4.4.1 User message

- When user sends a message in existing conversation:
  - Insert `chat_messages`:
    - conversation_id
    - role = 'user'
    - content
  - Update `chat_conversations.updated_at = now()`.

#### 4.4.2 Assistant reply (Gemini 2.5 Flash)

- Backend flow for each new user message:

1. Context construction:
   - Fetch user’s relevant entries:
     - Option A (simple): most recent N entries (e.g., last 60–90 days).
     - Option B (better): semantic search over entries (via external vector index) to pick top K relevant entries.[4]
   - For those entries:
     - Include:
       - date
       - content / summary (ai_reflections.emotional_summary & key_insights).
       - mental_metrics scores.[5]

2. Prompt:
   - Provide:
     - User’s question,
     - Selected entries and metrics,
     - Instructions:
       - Ground all reasoning in the user’s own journals.
       - Provide examples from their entries where possible.
       - Offer gentle, non‑clinical insights and tailored suggestions.
       - No medical or diagnostic claims.[5]

3. LLM output:
   - Primary answer text.
   - Optionally structured “reasons” referencing entry IDs/dates.

4. Persist:
   - Insert `chat_messages`:
     - conversation_id
     - role = 'assistant'
     - content = answer text
     - context_entries = JSON array of journal_entries IDs used for this answer.
   - Update `chat_conversations.updated_at = now()`.[4]

#### 4.4.3 Usage limits

- Implement per‑user caps (configurable):
  - Example: max 100 Ask Journal questions / month.[5]
- On reaching cap:
  - Instead of calling Gemini:
    - Insert a system/assistant message explaining limit reached and direct user to Billing to upgrade (future).[5]

#### 4.4.4 Edge cases

- If user has **no journal entries**:
  - Either:
    - Disable Ask Journal input with message: “Write at least one entry to give Ask Journal something to work with.”
    - OR respond with low‑context answer clearly stating there is not enough history.

***

## 5. Billing Page (non–Dodo specific)

### 5.1 Purpose

Expose current subscription state and provide hooks for future payment provider integration. For now: **no direct platform‑specific integration**, but logic is in place.[1]

### 5.2 Data

- `subscriptions` row keyed by `user_id`.  
  Fields used:
  - status (active, cancelled, past_due, trialing, etc.)
  - plan_type
  - current_period_start
  - current_period_end[11]

### 5.3 Behavior

- On page load:
  - Fetch `subscriptions` where `user_id = current`.

**States:**

1. **No record**:
   - Interpret as “not subscribed”.
   - Show plan details (name, $9.99/month, features).
   - Show disabled or placeholder “Subscribe” button (for now) that:
     - Could open an informational modal or “coming soon” text.
   - Do not attempt to redirect anywhere yet.

2. **Active / Trialing**:
   - Show:
     - plan_type (e.g., monthly),
     - status,
     - current_period_start, current_period_end.
   - Show a placeholder “Manage billing” button that:
     - Currently might show a toast or modal like “Billing portal not configured yet”.

3. **Past_due / Cancelled**:
   - Show status and end date (`current_period_end`).
   - Show placeholder CTAs:
     - “Update payment” / “Resubscribe” (non‑functional until Dodo/Stripe wiring exists).

**Gating for other pages:**

- Define helper:
  - `isSubscriptionActive = status in ('active', 'trialing')`.
- Other pages (especially Ask Journal and AI reflections) can:
  - Check `isSubscriptionActive`.
  - If false:
    - Either:
      - Limit AI usage,
      - Or show an informational banner: “In the future, Ask Journal and AI insights will require a subscription; for now, everything is in open beta.”

No actual billing provider API calls are done in this version.

***

## 6. Settings Page

### 6.1 Purpose

Allow user to manage **profile, theme, and data controls** (reset journal, delete account).[2]

### 6.2 Data

- `profiles` (email, full_name).
- `user_settings` (theme).
- All user‑owned tables for destructive operations:
  - journal_entries, ai_reflections, highlighted_text, mental_metrics,
  - chat_messages, chat_conversations,
  - user_aggregate_metrics, subscriptions,
  - profiles, auth.user.[12]

### 6.3 Sections

#### 6.3.1 Profile

- On load:
  - Fetch `profiles` for current user_id.
- Update flow:
  - User edits `full_name`:
    - Update `profiles.full_name`.
  - User edits `email`:
    - Either:
      - Only update `profiles.email` for display.
      - Or trigger Supabase email‑change flow (recommended) and only mirror in profiles after successful change.[1]
- “Change password”:
  - Link or button that uses Supabase’s reset/update password APIs on a separate route.[1]

#### 6.3.2 Appearance

- On load:
  - Fetch `user_settings` for user_id.
  - If none, assume `theme = 'dark'` and create row on first change.[13]
- On change:
  - Update `user_settings.theme` with 'dark' or 'light'.
  - Ensure dashboard components respect this value (via global theme context).[13]

#### 6.3.3 Data & Safety

**Reset journal**

- Action:
  - Confirm with user.
  - Backend:
    - Delete all:
      - highlighted_text for entries of this user.
      - ai_reflections for entries of this user.
      - mental_metrics for this user.
      - journal_entries for this user.
      - chat_messages in chat_conversations for this user.
      - chat_conversations for this user.[12]
    - Reset/delete `user_aggregate_metrics` row for this user:
      - Either delete or set all averages to null and `entry_count = 0`.[7]
- Result:
  - User keeps account and settings, but all content is gone.

**Delete account**

- Action:
  - Two‑step confirmation.
- Backend:
  - If `subscriptions` row exists and status is active/trialing:
    - Mark it as `cancelled` locally (actual provider cancellation will be wired later).
  - Delete all content and metadata owned by user:
    - Same as Reset journal + delete `user_settings`, `subscriptions`, `user_aggregate_metrics`, `profiles`, and the auth user (via Supabase admin API).[12]
- After deletion:
  - Log user out.
  - Redirect to landing page.

***

## 7. AI & Rate‑Limiting Best Practices

- Use Gemini 2.5 Flash via server‑side API only (never expose key client‑side).[4]
- Always include:
  - Clear instructions to avoid diagnoses,
  - Emphasis on reflection and self‑understanding only.[5]
- Apply per‑user usage caps:
  - Reflections per month (e.g., 200).
  - Ask Journal questions per month (e.g., 100).[5]
- Log:
  - For each AI call, store minimal metadata (user_id, feature, timestamp, token usage estimate) in a simple logging table (optional) to support future observability.[14]

***
