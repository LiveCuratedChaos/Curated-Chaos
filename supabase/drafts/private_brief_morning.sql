create schema if not exists cc_private;
create table cc_private.brief_morning (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 brief_day date not null,
 generated_at timestamptz not null,
 source_revision text not null,
 counts jsonb not null check (jsonb_typeof(counts) = 'object')
);
alter table cc_private.brief_morning enable row level security;
revoke all on cc_private.brief_morning from public, anon, authenticated;
