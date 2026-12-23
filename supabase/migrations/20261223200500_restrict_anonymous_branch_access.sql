-- Anonymous visitors may browse approved branches but cannot submit or change them.
REVOKE ALL PRIVILEGES ON TABLE public.facility_branches FROM anon;
GRANT SELECT ON TABLE public.facility_branches TO anon;
