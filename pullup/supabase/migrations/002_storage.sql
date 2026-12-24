-- Run once, after 001_init.sql
insert into storage.buckets (id, name, public)
values ('avatars','avatars',true), ('covers','covers',true)
on conflict (id) do nothing;

create policy "signed in users upload photos" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('avatars','covers'));

create function delete_my_account() returns void
language sql security definer set search_path = public as $$
  delete from auth.users where id = auth.uid()
$$;
revoke execute on function delete_my_account from public, anon;
grant execute on function delete_my_account to authenticated;
