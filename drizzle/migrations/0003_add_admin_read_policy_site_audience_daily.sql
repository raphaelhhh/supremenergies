CREATE POLICY "Admins can read anonymous audience totals"
ON public.site_audience_daily
FOR SELECT
TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));