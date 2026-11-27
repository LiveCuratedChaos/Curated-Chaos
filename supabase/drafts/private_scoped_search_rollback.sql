begin;
drop function public.cc_lock_scoped_search();
drop function public.cc_scoped_search_households();
drop function public.cc_open_scoped_search_source(uuid,uuid);
drop function public.cc_search_scoped_titles(uuid,text);
drop function cc_private.current_scoped_search_records(uuid);
drop function cc_private.search_section_unlocked(text);
drop table cc_private.search_unlocks;
commit;
