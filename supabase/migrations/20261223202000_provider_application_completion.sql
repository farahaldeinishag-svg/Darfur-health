-- Allow applicants to complete their own pending provider application.
create policy "providers update own pending application"
on public.provider_applications
for update to authenticated
using (user_id = (select auth.uid()) and status = 'pending')
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and reviewed_at is null
  and reviewed_by is null
);

-- Prevent administrators from approving incomplete provider applications.
drop policy if exists "admins update provider applications" on public.provider_applications;
create policy "admins update provider applications"
on public.provider_applications
for update to authenticated
using (exists (select 1 from public.admin_roles a where a.user_id = (select auth.uid())))
with check (
  exists (select 1 from public.admin_roles a where a.user_id = (select auth.uid()))
  and status in ('pending','approved','rejected')
  and (
    status <> 'approved'
    or (
      provider_type is not null
      and nullif(btrim(organization_name), '') is not null
      and region_id is not null
      and nullif(btrim(locality), '') is not null
      and nullif(btrim(contact_phone), '') is not null
    )
  )
);
