-- Prepared for isolated verification. The trusted lock runtime must provision grants.
begin;

create table cc_private.search_unlocks (
  session_id uuid not null,
  profile_id uuid not null,
  section text not null check (section in ('Home','Personal Life','Work','School','Calendar','Documents')),
  expires_at timestamptz not null,
  primary key (session_id, profile_id, section)
);
revoke all on cc_private.search_unlocks from public, anon, authenticated;

create table cc_private.search_lock_versions (
  session_id uuid primary key references auth.sessions(id) on delete cascade,
  version uuid not null
);
revoke all on cc_private.search_lock_versions from public, anon, authenticated;

create function cc_private.scoped_search_lock_version(p_session uuid, p_profile uuid)
returns uuid language sql stable security invoker set search_path=''
as $$
  select coalesce(v.version,'00000000-0000-0000-0000-000000000000'::uuid)
  from auth.sessions s
  left join cc_private.search_lock_versions v on v.session_id=s.id
  where s.id=p_session and s.user_id=p_profile;
$$;
revoke all on function cc_private.scoped_search_lock_version(uuid,uuid) from public, anon, authenticated;

-- Called by the trusted lock runtime after reauthentication. The
-- database supplies the deadline and verifies the provider session.
create function cc_private.grant_scoped_search_unlock(p_session uuid, p_profile uuid, p_section text, p_version uuid)
returns timestamptz language plpgsql volatile security invoker set search_path=''
as $$
declare
  deadline timestamptz := statement_timestamp()+interval '2 minutes';
  current_version uuid;
begin
  perform 1 from auth.sessions s
  where s.id=p_session and s.user_id=p_profile
  for key share;
  if not found then
    raise exception 'Active profile session required';
  end if;
  insert into cc_private.search_lock_versions values
    (p_session,'00000000-0000-0000-0000-000000000000')
  on conflict (session_id) do nothing;
  select version into current_version from cc_private.search_lock_versions
  where session_id=p_session for update;
  if current_version is distinct from p_version then
    raise exception 'Search was locked after verification started';
  end if;
  insert into cc_private.search_unlocks(session_id,profile_id,section,expires_at)
  values (p_session,p_profile,p_section,deadline)
  on conflict (session_id,profile_id,section)
  do update set expires_at=excluded.expires_at;
  return deadline;
end;
$$;
revoke all on function cc_private.grant_scoped_search_unlock(uuid,uuid,text,uuid) from public, anon, authenticated;

-- One short-lived row per unlocked section. App lock clears all session rows.
create function cc_private.search_section_unlocked(p_section text)
returns boolean language sql stable security definer set search_path=''
as $$
  select cc_private.development_session_active() and exists (
    select 1 from cc_private.search_unlocks u
    where u.profile_id=auth.uid()
      and u.session_id::text=lower(auth.jwt()->>'session_id')
      and u.section=p_section and u.expires_at>statement_timestamp()
  );
$$;
revoke all on function cc_private.search_section_unlocked(text) from public, anon;
grant execute on function cc_private.search_section_unlocked(text) to authenticated;

create function public.cc_unlocked_search_sections()
returns text[] language sql stable security invoker set search_path=''
as $$
  select array(select section from unnest(array['Home','Personal Life','Work','School','Calendar','Documents']) as sections(section)
    where cc_private.search_section_unlocked(section));
$$;
revoke all on function public.cc_unlocked_search_sections() from public, anon;
grant execute on function public.cc_unlocked_search_sections() to authenticated;

-- Locking only removes grants belonging to the current verified session.
create function public.cc_lock_scoped_search()
returns void language sql volatile security definer set search_path=''
as $$
  insert into cc_private.search_lock_versions(session_id,version)
  select (auth.jwt()->>'session_id')::uuid,gen_random_uuid()
  where cc_private.development_session_active()
  on conflict (session_id) do update set version=excluded.version;
  delete from cc_private.search_unlocks u
  where cc_private.development_session_active()
    and u.profile_id=auth.uid()
    and u.session_id::text=lower(auth.jwt()->>'session_id');
$$;
revoke all on function public.cc_lock_scoped_search() from public, anon;
grant execute on function public.cc_lock_scoped_search() to authenticated;

-- NULL selects the active profile's own private records. A Household choice
-- narrows the existing RLS inventory and never selects another private profile.
create function cc_private.current_scoped_search_records(p_household uuid)
returns table(record_id uuid, record_type text, section text, title text)
language sql stable security invoker set search_path=''
as $$
  select r.id,r.item_type,r.section,r.payload->>'title'
  from public.cc_records r
  where r.deleted_at is null
    and (
      r.item_type in ('task','note','event')
      or (
        p_household is null and r.item_type='project'
        and r.origin='PRIVATE_COOKIE_PROJECT'
        and r.section in ('Home','Personal Life','Work','School')
        and r.payload->'schemaVersion'='1'::jsonb
        and r.payload->>'status' in ('Planned','Active','On hold','Completed')
      )
    )
    and r.payload->'fictional'='true'::jsonb
    and jsonb_typeof(r.payload->'title')='string'
    and char_length(r.payload->>'title')<=200
    and btrim(r.payload->>'title')<>''
    and cc_private.search_section_unlocked(r.section)
    and (
      (p_household is null and r.visibility='private'
       and r.household_id is null and r.owner_id=auth.uid())
      or
      (p_household is not null and r.visibility='household'
       and r.household_id=p_household
       and cc_private.can_access(p_household,r.section,false))
    );
$$;
revoke all on function cc_private.current_scoped_search_records(uuid) from public, anon;
grant execute on function cc_private.current_scoped_search_records(uuid) to authenticated;

create function public.cc_scoped_search_households()
returns table(household_id uuid, name text)
language sql stable security invoker set search_path=''
as $$
  select h.id,h.name
  from public.cc_households h
  where cc_private.development_session_active()
    and cc_private.is_active_member(h.id)
  order by h.name,h.id
  limit 101;
$$;
revoke all on function public.cc_scoped_search_households() from public, anon;
grant execute on function public.cc_scoped_search_households() to authenticated;

create function public.cc_search_scoped_titles(p_household uuid, p_query text)
returns table(record_id uuid, record_type text, section text, title text)
language sql stable security invoker set search_path=''
as $$
  select r.* from cc_private.current_scoped_search_records(p_household) r
  where char_length(p_query) between 1 and 100
    and strpos(lower(r.title),lower(btrim(p_query)))>0
    and btrim(p_query)<>''
  order by lower(r.title),r.record_id
  limit 50;
$$;

-- Original title and type-specific display text, checked in the same read.
create function public.cc_open_scoped_search_source(p_household uuid, p_record uuid)
returns table(record_id uuid, record_type text, section text, title text, detail_text text)
language sql stable security invoker set search_path=''
as $$
  select r.*, case when jsonb_typeof(d.value)='string'
      and char_length(d.value #>> '{}')<=10000 then d.value #>> '{}' else null end
  from cc_private.current_scoped_search_records(p_household) r
  join public.cc_records original on original.id=r.record_id
  cross join lateral (select case when r.record_type='note' then original.payload->'body'
    else original.payload->'description' end as value) d
  where r.record_id=p_record;
$$;

revoke all on function public.cc_search_scoped_titles(uuid,text),
  public.cc_open_scoped_search_source(uuid,uuid) from public, anon;
grant execute on function public.cc_search_scoped_titles(uuid,text),
  public.cc_open_scoped_search_source(uuid,uuid) to authenticated;
commit;
