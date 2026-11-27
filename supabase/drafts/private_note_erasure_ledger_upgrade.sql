-- Uninstalled upgrade for the original pinned record-versions draft.
begin;
lock table public.cc_records in share row exclusive mode nowait;
lock table cc_private.record_versions in share row exclusive mode nowait;
do $preflight$
begin
 if (select md5(prosrc) from pg_catalog.pg_proc where oid='public.cc_private_record_versions_ready()'::regprocedure)
      is distinct from '55dd531db0cdbb1b733f4cc9a73f8524'
    or (select md5(prosrc) from pg_catalog.pg_proc where oid='cc_private.immutable_record_version()'::regprocedure)
      is distinct from '83b638cb624d94099c5dd37907a759c1' then
  raise exception 'Unrecognized ledger baseline';
 end if;
end;
$preflight$;

create table cc_private.note_erasure_scope (
 transaction_id bigint primary key,
 owner_id uuid not null,
 record_id uuid not null
);
revoke all on cc_private.note_erasure_scope from public, anon, authenticated;

create or replace function cc_private.immutable_record_version()
returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op = 'DELETE' and old.item_type = 'note' and exists (
   select 1 from cc_private.note_erasure_scope scope
   where scope.transaction_id = pg_catalog.txid_current()
     and scope.owner_id = old.owner_id and scope.record_id = old.record_id
 ) then
  return old;
 end if;
 raise exception 'Stored prior record versions cannot be edited or deleted directly';
end;
$$;

-- Preserve every existing ledger pin except the reviewed immutability change.
do $upgrade$
declare definition text; guard_hash text; scope_checks text := $checks$
 and (select scope.relowner=ledger.relowner
      from pg_class scope cross join pg_class ledger
      where scope.oid='cc_private.note_erasure_scope'::regclass and ledger.oid='cc_private.record_versions'::regclass)
 and not exists(select 1 from pg_roles where rolname in ('authenticated','anon')
      and pg_catalog.has_table_privilege(oid,'cc_private.note_erasure_scope','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'))
$checks$;
begin
 select pg_catalog.pg_get_functiondef('public.cc_private_record_versions_ready()'::regprocedure) into definition;
 select md5(prosrc) into guard_hash from pg_catalog.pg_proc where oid='cc_private.immutable_record_version()'::regprocedure;
 definition := replace(definition, '83b638cb624d94099c5dd37907a759c1', guard_hash);
 definition := replace(definition, $anchor$ and pg_catalog.has_table_privilege('authenticated','cc_private.record_versions','SELECT')$anchor$,
   rtrim(scope_checks, E'\n') || E'\n' || $anchor$ and pg_catalog.has_table_privilege('authenticated','cc_private.record_versions','SELECT')$anchor$);
 execute definition;
end;
$upgrade$;
commit;
