-- Harden privileged RPC functions with an empty search_path.
-- The functions intentionally remain SECURITY DEFINER because they perform
-- owner-checked operations that are not permitted by the current RLS policies.
-- Their bodies schema-qualify every referenced object and validate auth.uid().
create or replace function public.add_facility_staff(
  p_facility_id uuid, p_email text, p_role text, p_branch_id uuid default null
) returns uuid
language plpgsql security definer set search_path = ''
as $function$
declare v_owner uuid; v_user_id uuid; v_email text; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_role not in ('branch_manager','receptionist','accountant','staff') then raise exception 'Invalid staff role'; end if;
  select f.owner_id into v_owner from public.health_facilities f where f.id = p_facility_id;
  if v_owner is null or v_owner <> auth.uid() then raise exception 'Only the facility owner can manage staff'; end if;
  if p_branch_id is not null and not exists (
    select 1 from public.facility_branches b where b.id = p_branch_id and b.facility_id = p_facility_id
  ) then raise exception 'Branch does not belong to this facility'; end if;
  v_email := lower(trim(p_email));
  if v_email is null or v_email = '' then raise exception 'Email is required'; end if;
  select u.id into v_user_id from auth.users u where lower(u.email) = v_email limit 1;
  if v_user_id is null then raise exception 'No registered account found for this email'; end if;
  if v_user_id = auth.uid() then raise exception 'The facility owner already has management access'; end if;
  insert into public.facility_staff (facility_id, branch_id, user_id, email, role, status, created_by)
  values (p_facility_id, p_branch_id, v_user_id, v_email, p_role, 'active', auth.uid())
  on conflict (facility_id, user_id, (coalesce(branch_id, '00000000-0000-0000-0000-000000000000'::uuid)))
  do update set role = excluded.role, status = 'active', email = excluded.email, updated_at = now()
  returning id into v_id;
  return v_id;
end;
$function$;

create or replace function public.set_facility_staff_status(p_staff_id uuid, p_status text)
returns boolean language plpgsql security definer set search_path = ''
as $function$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_status not in ('active','suspended') then raise exception 'Invalid staff status'; end if;
  update public.facility_staff s set status = p_status, updated_at = now()
  where s.id = p_staff_id and exists (
    select 1 from public.health_facilities f where f.id = s.facility_id and f.owner_id = auth.uid()
  );
  if not found then raise exception 'Staff assignment not found or access denied'; end if;
  return true;
end;
$function$;

create or replace function public.update_provider_facility(
  p_facility_id uuid, p_name_ar text, p_name_en text, p_facility_type text,
  p_locality text, p_district text, p_phone text, p_whatsapp text, p_website text,
  p_address_ar text, p_address_en text, p_description_ar text, p_description_en text,
  p_services_ar text, p_services_en text, p_working_hours text
) returns void language plpgsql security definer set search_path = ''
as $function$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.health_facilities
  set name_ar=p_name_ar, name_en=p_name_en, facility_type=p_facility_type,
      locality=p_locality, district=p_district, phone=p_phone, whatsapp=p_whatsapp,
      website=p_website, address_ar=p_address_ar, address_en=p_address_en,
      description_ar=p_description_ar, description_en=p_description_en,
      services_ar=p_services_ar, services_en=p_services_en, working_hours=p_working_hours,
      status='pending', review_note=null, reviewed_by=null, reviewed_at=null, updated_at=now()
  where id=p_facility_id and owner_id=auth.uid() and status='approved';
  if not found then raise exception 'Facility not found or not editable'; end if;
end;
$function$;
