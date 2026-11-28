-- Local candidate. The signed-in server will mediate all snapshot access.
begin;
create table cc_private.brief_snapshots (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  brief_day date not null check (brief_day between date '2000-01-01' and date '2100-12-31'),
  captured_at timestamptz not null check (isfinite(captured_at)),
  counts jsonb not null check (
    jsonb_typeof(counts) = 'object'
    and counts - array['dueTasks', 'upcomingTasks', 'undatedTasks', 'completedTasks',
      'eventsToday', 'upcomingEvents', 'notes'] = '{}'::jsonb
    and not jsonb_path_exists(counts, '$.* ? (@.type() != "number" || @ < 0 || @ > 2000 || @ != @.floor())')
  )
);
alter table cc_private.brief_snapshots enable row level security;
revoke all on cc_private.brief_snapshots from public, anon, authenticated;
commit;
