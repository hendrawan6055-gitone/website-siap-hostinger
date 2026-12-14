create policy "Payment proofs: owner upload" on storage.objects for insert to authenticated
with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Payment proofs: owner or admin read" on storage.objects for select to authenticated
using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_role((select auth.uid()), 'admin'))));
create policy "Certificates: owner or admin read" on storage.objects for select to authenticated
using (bucket_id = 'certificates' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.has_role((select auth.uid()), 'admin'))));
create policy "Certificates: admin upload" on storage.objects for insert to authenticated
with check (bucket_id = 'certificates' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Certificates: admin update" on storage.objects for update to authenticated
using (bucket_id = 'certificates' and (select public.has_role((select auth.uid()), 'admin')));