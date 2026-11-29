-- Apply after private_brief_history_retention.sql.
begin;
create table cc_private.brief_snapshot_retention (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  duration_ms bigint check (duration_ms between 1 and 9007199254740991)
);
alter table cc_private.brief_snapshot_retention enable row level security;
revoke all on cc_private.brief_snapshot_retention from public, anon, authenticated;
commit;
