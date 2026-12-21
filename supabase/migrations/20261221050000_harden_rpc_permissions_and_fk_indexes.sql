-- DARFUR HEALTH: tighten RPC execution and cover foreign-key lookups.
-- Safe, additive migration: no application data is changed or deleted.

create index if not exists admin_roles_granted_by_idx on public.admin_roles (granted_by);
create index if not exists facility_branches_facility_id_idx on public.facility_branches (facility_id);
create index if not exists facility_review_logs_actor_id_idx on public.facility_review_logs (actor_id);
create index if not exists facility_review_logs_facility_id_idx on public.facility_review_logs (facility_id);
create index if not exists facility_staff_branch_id_idx on public.facility_staff (branch_id);
create index if not exists facility_staff_created_by_idx on public.facility_staff (created_by);
create index if not exists health_facilities_reviewed_by_idx on public.health_facilities (reviewed_by);
create index if not exists health_support_requests_region_id_idx on public.health_support_requests (region_id);
create index if not exists health_support_requests_user_id_idx on public.health_support_requests (user_id);
create index if not exists provider_applications_region_id_idx on public.provider_applications (region_id);
create index if not exists provider_applications_reviewed_by_idx on public.provider_applications (reviewed_by);

-- These privileged routines are intended for signed-in users only.
revoke execute on function public.add_facility_staff(uuid, text, text, uuid) from public, anon;
revoke execute on function public.set_facility_staff_status(uuid, text) from public, anon;
revoke execute on function public.update_provider_facility(uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text) from public, anon;
revoke execute on function public.review_health_facility(uuid, text, text) from public, anon;
grant execute on function public.add_facility_staff(uuid, text, text, uuid) to authenticated;
grant execute on function public.set_facility_staff_status(uuid, text) to authenticated;
grant execute on function public.update_provider_facility(uuid, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text) to authenticated;
grant execute on function public.review_health_facility(uuid, text, text) to authenticated;

-- Keep auth.uid() evaluated once per statement for staff policies.
drop policy if exists "admins can read all staff" on public.facility_staff;
create policy "admins can read all staff" on public.facility_staff
for select to authenticated
using (exists (select 1 from public.admin_roles a where a.user_id = (select auth.uid())));

drop policy if exists "facility owners can read staff" on public.facility_staff;
create policy "facility owners can read staff" on public.facility_staff
for select to authenticated
using (exists (select 1 from public.health_facilities f where f.id = facility_staff.facility_id and f.owner_id = (select auth.uid())));

drop policy if exists "staff can read own assignment" on public.facility_staff;
create policy "staff can read own assignment" on public.facility_staff
for select to authenticated
using (user_id = (select auth.uid()));
