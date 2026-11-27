-- Uninstalled fictional-only draft. Caller must perform approved step-up.
begin;
create function cc_private.erase_reviewed_fictional_note(
 expected_owner uuid, expected_session uuid, expected_record uuid, expected_state text, expected_versions bigint, expected_digest text
) returns boolean language plpgsql set search_path='' as $$
declare removed_versions bigint;
begin
 -- Serialize erasure against revocation of the exact authenticated session.
 perform 1 from auth.sessions
 where id=expected_session and user_id=expected_owner for key share;
 if not found then return false; end if;
 if cc_private.check_private_note_erasure_review(
  expected_owner,expected_record,expected_state,expected_versions,expected_digest
 ) is distinct from true then return false; end if;
 insert into cc_private.note_erasure_scope values (pg_catalog.txid_current(),expected_owner,expected_record);
 if expected_state = 'recently-deleted' then
  delete from public.cc_records where id=expected_record and owner_id=expected_owner;
  if not found then raise exception 'Reviewed source changed'; end if;
 end if;
 delete from cc_private.record_versions where record_id=expected_record and owner_id=expected_owner;
 get diagnostics removed_versions = row_count;
 if removed_versions <> expected_versions + (case when expected_state='recently-deleted' then 1 else 0 end) then
  raise exception 'Reviewed versions changed';
 end if;
 delete from cc_private.note_erasure_scope where transaction_id=pg_catalog.txid_current();
 return true;
end;
$$;
revoke all on function cc_private.erase_reviewed_fictional_note(uuid,uuid,uuid,text,bigint,text)
from public, anon, authenticated;
commit;
