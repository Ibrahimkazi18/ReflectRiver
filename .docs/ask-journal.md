ROLE

You are a senior backend engineer implementing the “Ask My Journal” feature for a journaling app called Mindfold.

Backend stack:

Supabase

PostgreSQL

pgvector

Journal data already exists

Your task is to extend the database correctly and implement a bias-aware, multi-lens journal retrieval system for LLM reasoning.

1️⃣ EXISTING TABLE (DO NOT RECREATE)

The table already exists:

public.journal_entries (
  id uuid primary key,
  user_id uuid not null,
  entry_date date not null,
  content text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
)


⚠️ You must extend, not replace, this table.

2️⃣ ENABLE VECTOR SUPPORT

Enable pgvector (run once):

create extension if not exists vector;

3️⃣ ADD EMBEDDING COLUMN

Add a vector column to store embeddings.

Assume 1536 dimensions.

alter table public.journal_entries
add column embedding vector(1536);


Embeddings must be generated on insert/update of journal content.

4️⃣ ADD VECTOR INDEX (REQUIRED FOR SCALE)

Create a cosine similarity index:

create index if not exists journal_entries_embedding_idx
on public.journal_entries
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);


After bulk inserts, ensure:

analyze public.journal_entries;

5️⃣ RETRIEVAL STRATEGY (MANDATORY)

For every user question, run three separate retrievals, then merge.

🔴 A. NEGATIVE / STRUGGLE LENS

Purpose:

Surface struggle, failure, avoidance patterns

Embedding query text:

"failure, avoidance, fear, procrastination, disappointment, stuck, self doubt"


SQL:

select id, content, created_at
from public.journal_entries
where user_id = :user_id
  and embedding is not null
order by embedding <=> :negative_embedding
limit 5;

🟢 B. POSITIVE / CONTRAST LENS

Purpose:

Prevent one-sided pessimistic narratives

Embedding query text:

"progress, confidence, success, discipline, motivation, clarity"


SQL:

select id, content, created_at
from public.journal_entries
where user_id = :user_id
  and embedding is not null
order by embedding <=> :positive_embedding
limit 3;

🔵 C. TEMPORAL / RECENT LENS

Purpose:

Detect whether the issue is recent or recurring

SQL:

select id, content, created_at
from public.journal_entries
where user_id = :user_id
order by created_at desc
limit 3;

6️⃣ MERGE & DEDUPLICATION RULES (CODE LEVEL)

Merge all results in application code:

Rules:

Deduplicate by id

Preserve order preference: negative → positive → recent

Final limits:

Minimum: 5 entries

Target: 8–12 entries

Maximum: 15 entries

7️⃣ CONFIDENCE SCORING

Set confidence level based on total entries:

if (count >= 8) confidence = "high";
else if (count >= 5) confidence = "medium";
else confidence = "low";

8️⃣ OUTPUT FORMAT TO LLM

Return data in the following shape:

{
  "entries": [
    {
      "id": "...",
      "content": "...",
      "created_at": "..."
    }
  ],
  "meta": {
    "negative_count": X,
    "positive_count": Y,
    "recent_count": Z,
    "confidence": "high | medium | low"
  }
}

9️⃣ HARD CONSTRAINTS (DO NOT VIOLATE)

❌ Do NOT store permanent psychological conclusions
❌ Do NOT label the user (lazy, depressed, failing, etc.)
❌ Do NOT rely on a single similarity search
❌ Do NOT fetch all journal entries
❌ Do NOT assume the user’s belief is true

All insights must be re-derived dynamically from retrieved entries.

10️⃣ GOAL

Enable the LLM to:

Compare struggle vs success states

Detect recurring patterns over time

Ground all claims in actual journal entries

Produce balanced, non-biased introspective insights

The system should feel like:

“Your past self explaining your present situation — honestly.”

your task is to implement all this and make sure the Ask Journal feature is working as expected.