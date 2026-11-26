-- Uninstalled candidate. The operator must establish dependency safety before calling.
-- Keeps the existing DELETE capture trigger active so saved versions remain intact.
begin;
create function cc_private.cleanup_expired_private_note(
  expected_owner uuid, expected_record uuid, expected_version integer, expected_removed_at timestamptz
) returns boolean
language sql volatile
set search_path = ''
as $$
  with removed as (
    delete from public.cc_records
    where id = expected_record and owner_id = expected_owner
      and version = expected_version and deleted_at = expected_removed_at
      and household_id is null and visibility = 'private'
      and item_type = 'note' and section = 'Personal Life'
      and origin = 'PRIVATE_COOKIE_NOTE_CREATE'
      and payload->'fictional' = 'true'::jsonb
      and pg_catalog.isfinite(deleted_at)
      and deleted_at < pg_catalog.clock_timestamp()
      and not cc_private.within_record_restore_window(deleted_at, pg_catalog.clock_timestamp())
      and exists (
        select 1 from pg_catalog.pg_trigger
        where tgrelid = 'public.cc_records'::regclass
          and tgname = 'cc_capture_private_record_version'
          and tgfoid = pg_catalog.to_regprocedure('cc_private.capture_record_version()')
          and tgenabled = 'O'
      )
    returning id
  )
  select exists(select 1 from removed);
$$;

revoke all on function cc_private.cleanup_expired_private_note(uuid,uuid,integer,timestamptz)
from public, anon, authenticated;
commit;
