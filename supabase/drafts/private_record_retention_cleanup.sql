-- Uninstalled candidate for isolated fictional data.
-- Keeps the existing DELETE capture trigger active so saved versions remain intact.
begin;
create function cc_private.cleanup_expired_private_record(
  expected_owner uuid, expected_record uuid, expected_version integer, expected_removed_at timestamptz, expected_type text default 'note'
) returns boolean
language plpgsql volatile
set search_path = ''
as $$
declare deleted_source public.cc_records%rowtype;
begin
  lock table public.cc_records in share row exclusive mode nowait;
  -- The alias table is optional. Its FK cascades on deletion, so preserve
  -- any association and serialize this check with association writers.
  if expected_type in ('note','project')
      and pg_catalog.to_regclass('cc_private.widget_source_associations') is not null then
    lock table cc_private.widget_source_associations in share row exclusive mode nowait;
    if exists (select 1 from cc_private.widget_source_associations
        where record_id = expected_record) then
      return false;
    end if;
  end if;
  if not cc_private.private_record_retention_ready() then
    raise exception 'Retention requires enabled history capture and restricted cleanup permissions.';
  end if;
  delete from public.cc_records as source
    where id = expected_record and owner_id = expected_owner
      and version = expected_version and deleted_at = expected_removed_at
      and household_id is null and visibility = 'private'
      and item_type = expected_type
      and ((expected_type = 'note' and section = 'Personal Life' and origin = 'PRIVATE_COOKIE_NOTE_CREATE')
        or (expected_type = 'event' and section = 'Calendar' and origin = 'PRIVATE_COOKIE_EVENT_CREATE')
        or (expected_type = 'task' and section in ('Home','Personal Life','Work','School')
          and origin = 'PRIVATE_COOKIE_TASK_CREATE' and not payload ? 'recurrence')
        or (expected_type = 'project' and section in ('Home','Personal Life','Work','School')
          and origin = 'PRIVATE_COOKIE_PROJECT' and payload->'schemaVersion' = '1'::jsonb
          and not payload ?| array['noteIds','homeAsset','career','documentId','applicationMail','workOriginal']))
      and payload->'fictional' = 'true'::jsonb
      and pg_catalog.isfinite(deleted_at)
      and deleted_at < pg_catalog.clock_timestamp()
      and not cc_private.within_record_restore_window(deleted_at, pg_catalog.clock_timestamp())
      and not exists (
        select 1 from public.cc_records as referenced_by
        where referenced_by.owner_id = source.owner_id
          and (
            (expected_type = 'note' and referenced_by.item_type = 'project' and (referenced_by.payload->'noteIds') ? source.id::text)
            -- Task and project identifiers occur in both legacy and nested
            -- relationships. Conservatively retain exact UUID references.
            or (expected_type in ('task','project') and referenced_by.id <> source.id
              and strpos(lower(referenced_by.payload::text), '"' || source.id::text || '"') > 0)
            or referenced_by.payload->'favoriteItems'->'items' @>
              pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('type',expected_type,'id',source.id::text))
          )
      )
    returning source.* into deleted_source;
  if not found then
    return false;
  end if;
  if (select count(*) from cc_private.record_versions as v
      where v.owner_id = deleted_source.owner_id and v.record_id = deleted_source.id
        and v.item_type = deleted_source.item_type and v.source_version = deleted_source.version
        and v.operation = 'DELETE' and v.captured_at = pg_catalog.statement_timestamp()
        and pg_catalog.jsonb_populate_record(null::public.cc_records,v.snapshot)
          is not distinct from deleted_source) <> 1 then
    raise exception 'Retention could not verify the saved source version.';
  end if;
  return true;
end;
$$;

revoke all on function cc_private.cleanup_expired_private_record(uuid,uuid,integer,timestamptz,text)
from public, anon, authenticated;
-- One bounded pass. A caller resumes after the last examined ID, including
-- skipped notes, so a retained reference cannot stall the sweep.
create function cc_private.cleanup_expired_private_record_batch(
  expected_owner uuid, batch_limit integer, after_record uuid default null, expected_type text default 'note'
) returns table(examined integer, removed integer, last_examined uuid)
language plpgsql volatile
set search_path = ''
as $$
declare candidate record;
begin
  if expected_owner is null or batch_limit is null or batch_limit not between 1 and 50
     or expected_type is null or expected_type not in ('note','event','task','project') then
    raise exception 'A supported type, owner and batch limit from 1 to 50 are required.';
  end if;
  lock table public.cc_records in share row exclusive mode nowait;
  if not cc_private.private_record_retention_ready() then
    raise exception 'Retention requires enabled history capture and restricted cleanup permissions.';
  end if;
  examined := 0;
  removed := 0;
  for candidate in
    select id, version, deleted_at from public.cc_records
    where owner_id = expected_owner and (after_record is null or id > after_record)
      and household_id is null and visibility = 'private'
      and item_type = expected_type
      and ((expected_type = 'note' and section = 'Personal Life' and origin = 'PRIVATE_COOKIE_NOTE_CREATE')
        or (expected_type = 'event' and section = 'Calendar' and origin = 'PRIVATE_COOKIE_EVENT_CREATE')
        or (expected_type = 'task' and section in ('Home','Personal Life','Work','School')
          and origin = 'PRIVATE_COOKIE_TASK_CREATE' and not payload ? 'recurrence')
        or (expected_type = 'project' and section in ('Home','Personal Life','Work','School')
          and origin = 'PRIVATE_COOKIE_PROJECT' and payload->'schemaVersion' = '1'::jsonb
          and not payload ?| array['noteIds','homeAsset','career','documentId','applicationMail','workOriginal']))
      and payload->'fictional' = 'true'::jsonb
      and pg_catalog.isfinite(deleted_at)
      and deleted_at < pg_catalog.statement_timestamp()
      and not cc_private.within_record_restore_window(deleted_at, pg_catalog.statement_timestamp())
    order by id limit batch_limit
  loop
    examined := examined + 1;
    last_examined := candidate.id;
    if cc_private.cleanup_expired_private_record(expected_owner,candidate.id,candidate.version,candidate.deleted_at,expected_type) then
      removed := removed + 1;
    end if;
  end loop;
  return next;
end;
$$;
revoke all on function cc_private.cleanup_expired_private_record_batch(uuid,integer,uuid,text)
from public, anon, authenticated;
create function cc_private.private_record_retention_ready() returns boolean
language sql stable
set search_path = ''
as $$
  select pg_catalog.to_regclass('cc_private.record_versions') is not null
    and exists (
      select 1 from pg_catalog.pg_trigger
      where tgrelid = 'public.cc_records'::regclass
        and tgname = 'cc_capture_private_record_version'
        and tgfoid = pg_catalog.to_regprocedure('cc_private.capture_record_version()')
        and tgenabled = 'O' and tgtype = 27 and tgqual is null
    )
    and not exists (
      select 1 from pg_catalog.pg_roles as caller
      where caller.rolname in ('anon','authenticated')
        and (
          pg_catalog.has_function_privilege(caller.oid,
            'cc_private.cleanup_expired_private_record(uuid,uuid,integer,timestamptz,text)', 'EXECUTE')
          or pg_catalog.has_function_privilege(caller.oid,
            'cc_private.cleanup_expired_private_record_batch(uuid,integer,uuid,text)', 'EXECUTE')
        )
    );
$$;
revoke all on function cc_private.private_record_retention_ready() from public, anon, authenticated;
commit;
