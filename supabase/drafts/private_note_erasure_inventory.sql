-- Uninstalled, read-only inventory for an isolated permanent-deletion review.
begin;

create function cc_private.private_note_erasure_inventory(
  expected_owner uuid, expected_record uuid
) returns table(source_state text, retained_versions bigint, blocked_by_references boolean, revision_digest text)
language sql stable
set search_path = ''
as $$
  with source as (
    select r.* from public.cc_records r where id = expected_record
  ), owned_note as (
    select deleted_at from source
    where owner_id = expected_owner and visibility = 'private' and household_id is null
      and item_type = 'note' and section = 'Personal Life' and origin = 'PRIVATE_COOKIE_NOTE_CREATE'
      and payload->'fictional' = 'true'::jsonb
  ), history as (
    select count(*) as versions, jsonb_agg(to_jsonb(v) order by v.id) as revisions,
      count(*) filter (where item_type = 'note'
        and snapshot->>'owner_id' = expected_owner::text
        and snapshot->>'id' = expected_record::text
        and snapshot->>'visibility' = 'private'
        and snapshot->'household_id' = 'null'::jsonb
        and snapshot->>'section' = 'Personal Life'
        and snapshot->>'origin' = 'PRIVATE_COOKIE_NOTE_CREATE'
        and snapshot->'payload'->'fictional' = 'true'::jsonb) as verified
    from cc_private.record_versions v
    where owner_id = expected_owner and record_id = expected_record
  )
  select case
      when exists(select 1 from owned_note where deleted_at is null) then 'active'
      when exists(select 1 from owned_note) then 'recently-deleted'
      else 'history-only'
    end,
    history.versions,
    exists (
      select 1 from public.cc_records r where r.owner_id = expected_owner and (
        (r.item_type = 'project' and (r.payload->'noteIds') ? expected_record::text)
        or r.payload->'favoriteItems'->'items' @>
          pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('type','note','id',expected_record::text))
      )
    ),
    pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
      jsonb_build_array((select to_jsonb(source) from source), history.revisions)::text, 'UTF8'
    )), 'hex')
  from history
  where history.versions = history.verified
    and (exists(select 1 from owned_note) or
      (not exists(select 1 from source) and history.verified > 0));
$$;

revoke all on function cc_private.private_note_erasure_inventory(uuid,uuid)
from public, anon, authenticated;
-- Recheck reviewed facts after taking locks that exclude source, reference and
-- ledger writers. The eventual erase must run in the same transaction.
create function cc_private.check_private_note_erasure_review(
  expected_owner uuid, expected_record uuid, expected_state text, expected_versions bigint, expected_digest text
) returns boolean
language plpgsql volatile
set search_path = ''
as $$
declare current_review record;
begin
  if expected_state is null or expected_state not in ('recently-deleted','history-only')
     or expected_versions is null or expected_versions < 0
     or expected_digest is null or expected_digest !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  lock table public.cc_records in share row exclusive mode nowait;
  lock table cc_private.record_versions in share row exclusive mode nowait;
  select * into current_review
  from cc_private.private_note_erasure_inventory(expected_owner, expected_record);
  return found
    and current_review.source_state = expected_state
    and current_review.retained_versions = expected_versions
    and current_review.revision_digest = expected_digest
    and not current_review.blocked_by_references;
end;
$$;
revoke all on function cc_private.check_private_note_erasure_review(uuid,uuid,text,bigint,text)
from public, anon, authenticated;
commit;
