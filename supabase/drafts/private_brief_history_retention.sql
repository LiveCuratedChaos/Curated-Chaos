-- Apply only after the private Brief snapshot storage draft.
begin;
alter table cc_private.brief_snapshots
  add column favorited boolean not null default false;
create index brief_snapshots_owner_capture_unfavorited
  on cc_private.brief_snapshots (owner_id, captured_at)
  where not favorited;
commit;
