-- Allow only authenticated Sweety admins to list and delete objects in the public media bucket.
-- Public downloads remain enabled by the bucket's existing public setting.
drop policy if exists "Admins can list Sweety media" on storage.objects;
create policy "Admins can list Sweety media"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'media'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists "Admins can delete Sweety media" on storage.objects;
create policy "Admins can delete Sweety media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'media'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);
