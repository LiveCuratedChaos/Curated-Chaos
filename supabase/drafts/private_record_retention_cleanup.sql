-- Uninstalled candidate for isolated fictional data.
-- Keeps the existing DELETE capture trigger active so saved versions remain intact.
begin;
create function cc_private.cleanup_expired_private_note(
  expected_owner uuid, expected_record uuid, expected_version integer, expected_removed_at timestamptz
) returns boolean
language plpgsql volatile
set search_path = ''
as $$
declare did_remove boolean;
begin
  lock table public.cc_records in share row exclusive mode nowait;
  with removed as (
    delete from public.cc_records as note
    where id = expected_record and owner_id = expected_owner
      and version = expected_version and deleted_at = expected_removed_at
      and household_id is null and visibility = 'private'
      and item_type = 'note' and section = 'Personal Life'
      and origin = 'PRIVATE_COOKIE_NOTE_CREATE'
      and payload->'fictional' = 'true'::jsonb
      and pg_catalog.isfinite(deleted_at)
      and deleted_at < pg_catalog.clock_timestamp()
      and not cc_private.within_record_restore_window(deleted_at, pg_catalog.clock_timestamp())
      and not exists (
        select 1 from public.cc_records as referenced_by
        where referenced_by.owner_id = note.owner_id
          and (
            (referenced_by.item_type = 'project' and (referenced_by.payload->'noteIds') ? note.id::text)
            or referenced_by.payload->'favoriteItems'->'items' @>
              pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('type','note','id',note.id::text))
          )
      )
      and exists (
        select 1 from pg_catalog.pg_trigger
        where tgrelid = 'public.cc_records'::regclass
          and tgname = 'cc_capture_private_record_version'
          and tgfoid = pg_catalog.to_regprocedure('cc_private.capture_record_version()')
          and tgenabled = 'O'
      )
    returning id
  )
  select exists(select 1 from removed) into did_remove;
  return did_remove;
end;
$$;

revoke all on function cc_private.cleanup_expired_private_note(uuid,uuid,integer,timestamptz)
from public, anon, authenticated;
-- One bounded pass. A caller resumes after the last examined ID, including
-- skipped notes, so a retained reference cannot stall the sweep.
create function cc_private.cleanup_expired_private_note_batch(
  expected_owner uuid, batch_limit integer, after_record uuid default null
) returns table(examined integer, removed integer, last_examined uuid)
language plpgsql volatile
set search_path = ''
as $$
declare candidate record;
begin
  if expected_owner is null or batch_limit is null or batch_limit not between 1 and 50 then
    raise exception 'An owner and a batch limit from 1 to 50 are required.';
  end if;
  lock table public.cc_records in share row exclusive mode nowait;
  examined := 0;
  removed := 0;
  for candidate in
    select id, version, deleted_at from public.cc_records
    where owner_id = expected_owner and (after_record is null or id > after_record)
      and household_id is null and visibility = 'private'
      and item_type = 'note' and section = 'Personal Life'
      and origin = 'PRIVATE_COOKIE_NOTE_CREATE'
      and payload->'fictional' = 'true'::jsonb
      and pg_catalog.isfinite(deleted_at)
      and deleted_at < pg_catalog.statement_timestamp()
      and not cc_private.within_record_restore_window(deleted_at, pg_catalog.statement_timestamp())
    order by id limit batch_limit
  loop
    examined := examined + 1;
    last_examined := candidate.id;
    if cc_private.cleanup_expired_private_note(expected_owner,candidate.id,candidate.version,candidate.deleted_at) then
      removed := removed + 1;
    end if;
  end loop;
  return next;
end;
$$;
revoke all on function cc_private.cleanup_expired_private_note_batch(uuid,integer,uuid)
from public, anon, authenticated;
commit;
