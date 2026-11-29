-- Apply after private_brief_history_profile_retention.sql.
begin;
alter table cc_private.brief_snapshots
  add column default_retention_ms bigint;
-- Existing rows keep NULL. New rows use 90 elapsed days.
alter table cc_private.brief_snapshots
  alter column default_retention_ms set default 7776000000;
commit;
