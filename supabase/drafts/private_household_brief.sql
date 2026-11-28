begin;

-- Apply after private_scoped_search.sql. The caller can narrow the current lock scope.
-- Return no row for an unavailable household, and one row for an authorized empty day.
create or replace function public.cc_household_brief_day(p_household uuid, p_day date, p_visible_sections text[])
returns table(due_tasks bigint, completed_tasks bigint, events bigint)
language sql stable security invoker set search_path = ''
as $$
  select count(*) filter (where r.item_type='task' and r.payload->'done'='false'::jsonb),
         count(*) filter (where r.item_type='task' and r.payload->'done'='true'::jsonb),
         count(*) filter (where r.item_type='event')
  from public.cc_household_memberships m
  left join public.cc_records r on r.household_id=m.household_id
    and r.visibility='household' and r.deleted_at is null
    and r.payload->'fictional'='true'::jsonb
    and r.payload->>'day'=to_char(p_day,'YYYY-MM-DD')
    and r.item_type in ('task','event')
    and r.section in ('Home','Personal Life','Work','School','Calendar')
    and r.section=any(p_visible_sections)
    and cc_private.search_section_unlocked(r.section)
    and cc_private.can_access(m.household_id,r.section,false)
  where m.household_id=p_household and m.user_id=(select auth.uid())
    and m.status='active' and cc_private.development_session_active()
    and p_visible_sections is not null
    and p_day between date '2000-01-01' and date '2100-12-31'
  group by m.household_id;
$$;

revoke all on function public.cc_household_brief_day(uuid,date,text[]) from public, anon;
grant execute on function public.cc_household_brief_day(uuid,date,text[]) to authenticated;

commit;
