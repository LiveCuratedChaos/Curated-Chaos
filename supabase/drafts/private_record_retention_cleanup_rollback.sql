-- Stop and drain the retention scheduler before removing its entry points.
-- Committed cleanup is not reversed by removing the functions.
begin;
set local lock_timeout = '3s';
lock table public.cc_records in share row exclusive mode nowait;
drop function if exists cc_private.cleanup_expired_private_record_batch(uuid,integer,uuid,text);
drop function if exists cc_private.cleanup_expired_private_record(uuid,uuid,integer,timestamptz,text);
drop function if exists cc_private.private_record_retention_ready();
commit;
