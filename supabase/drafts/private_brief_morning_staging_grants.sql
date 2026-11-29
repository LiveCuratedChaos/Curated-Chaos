-- Staging-only job enrollment. The trusted job and signed-in reader use
-- the same current grant. Browser roles have no direct access.
create table cc_private.brief_morning_staging_grants (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 allowed boolean not null default false,
 revision uuid not null default gen_random_uuid()
);
alter table cc_private.brief_morning_staging_grants enable row level security;
revoke all on cc_private.brief_morning_staging_grants from public, anon, authenticated;
