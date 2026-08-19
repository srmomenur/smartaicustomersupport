-- Hackathon v2 migration. Idempotent — safe to re-run.

-- 1. Extend leads with hot-lead score + reason (rule + LLM hybrid)
alter table leads add column if not exists hot_score int not null default 0;
alter table leads add column if not exists hot_reason text;
alter table leads add column if not exists updated_at timestamptz not null default now();

-- 2. Complaints (was buried inside leads; needs its own queue)
create table if not exists complaints (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  category text,
  severity text not null default 'normal',
  message text not null,
  channel text not null,
  session_id text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
alter table complaints enable row level security;

-- 3. Call summaries (post-call: transcript → summary + NBA)
create table if not exists call_summaries (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  call_id text,
  duration_seconds int,
  summary text not null,
  next_best_action text not null,
  urgency text not null default 'normal',
  extracted_name text,
  extracted_phone text,
  transcript_preview text,
  created_at timestamptz not null default now()
);
create index if not exists call_summaries_session_idx on call_summaries(session_id);
alter table call_summaries enable row level security;

-- 4. Enable realtime broadcast on the tables the /admin dashboard subscribes to
-- (safe to re-run; Supabase ignores duplicates)
do $$
begin
  perform 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'leads';
  if not found then alter publication supabase_realtime add table leads; end if;
end $$;
do $$
begin
  perform 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'bookings';
  if not found then alter publication supabase_realtime add table bookings; end if;
end $$;
do $$
begin
  perform 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'complaints';
  if not found then alter publication supabase_realtime add table complaints; end if;
end $$;
do $$
begin
  perform 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'conversations';
  if not found then alter publication supabase_realtime add table conversations; end if;
end $$;
do $$
begin
  perform 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'call_summaries';
  if not found then alter publication supabase_realtime add table call_summaries; end if;
end $$;

-- 5. Public read policy for admin dashboard (anon key only reads, service key writes)
-- The /admin dashboard uses the anon key from the browser; RLS gates writes.
drop policy if exists "anon read leads" on leads;
create policy "anon read leads" on leads for select using (true);
drop policy if exists "anon read bookings" on bookings;
create policy "anon read bookings" on bookings for select using (true);
drop policy if exists "anon read complaints" on complaints;
create policy "anon read complaints" on complaints for select using (true);
drop policy if exists "anon read conversations" on conversations;
create policy "anon read conversations" on conversations for select using (true);
drop policy if exists "anon read call_summaries" on call_summaries;
create policy "anon read call_summaries" on call_summaries for select using (true);

-- 6. Better product search: token-based match function (bypasses "12 kW" vs "12kw")
create or replace function search_products_smart(term text)
returns setof products
language sql stable as $$
  select * from products
  where in_stock = true and name not ilike 'SOLD:%'
    and (
      term is null or term = ''
      or search_text ilike '%' || lower(replace(term, ' ', '')) || '%'
      or search_text ilike '%' || lower(term) || '%'
      or to_tsvector('english', search_text) @@ plainto_tsquery('english', term)
    )
  limit 12;
$$;

-- 7. Better KB search: full-text with ilike fallback
create or replace function search_kb_smart(term text)
returns table(category text, title text, content text)
language sql stable as $$
  select category, title, content from kb_chunks
  where to_tsvector('english', search_text) @@ plainto_tsquery('english', term)
     or search_text ilike '%' || lower(term) || '%'
  limit 6;
$$;
