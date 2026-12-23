-- Keep the public health directory readable, but remove unused anonymous grants
-- from private records that must only be accessed by authenticated users.
REVOKE ALL PRIVILEGES ON TABLE
  public.admin_roles,
  public.facility_review_logs,
  public.facility_staff,
  public.health_support_requests,
  public.provider_applications
FROM anon;
