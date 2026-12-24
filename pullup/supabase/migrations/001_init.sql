-- TABLES
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 40),
  avatar_path text not null check (avatar_path <> ''),
  bio text
);
create table profile_private (
  id uuid primary key references profiles on delete cascade,
  birth_date date not null
);
create table offers (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references profiles on delete cascade,
  title text not null,
  description text not null check (length(trim(description)) > 0),
  category text not null check (category in
    ('picnic','beach','cafe','photo_walk','concert','sports','study','vibe')),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  area_name text not null,          -- neighbourhood only
  area_lat double precision,        -- rounded, never the exact pin
  area_lng double precision,
  spots_total int not null default 5 check (spots_total between 2 and 10),
  spots_filled int not null default 0,
  cover_path text,
  cancelled boolean not null default false
);
-- exact spot lives in its own table so the lobby can never leak it
create table offer_locations (
  offer_id uuid primary key references offers on delete cascade,
  spot text not null, lat double precision, lng double precision
);
create table attendees (
  offer_id uuid references offers on delete cascade,
  user_id uuid references profiles on delete cascade,
  role text not null default 'member' check (role in ('host','member')),
  primary key (offer_id, user_id)
);
create table messages (
  id bigint generated always as identity primary key,
  offer_id uuid not null references offers on delete cascade,
  sender_id uuid references profiles on delete set null,
  body text not null check (length(body) between 1 and 1000),
  type text not null default 'text' check (type in ('text','system')),
  created_at timestamptz not null default now()
);
create table removals (
  offer_id uuid references offers on delete cascade,
  user_id uuid references profiles on delete cascade,
  primary key (offer_id, user_id)
);
create table moderation_actions (
  id bigint generated always as identity primary key,
  offer_id uuid not null references offers on delete cascade,
  actor_id uuid not null, target_id uuid not null,
  action text not null, created_at timestamptz not null default now()
);
create table blocks (
  blocker_id uuid references profiles on delete cascade,
  blocked_id uuid references profiles on delete cascade,
  primary key (blocker_id, blocked_id)
);
create table reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null default auth.uid(),
  offer_id uuid references offers on delete set null,
  target_id uuid, reason text not null,
  created_at timestamptz not null default now()
);

-- HELPERS
create function is_member(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from attendees where offer_id = o and user_id = auth.uid())
$$;
create function is_blocked(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocks
    where (blocker_id = auth.uid() and blocked_id = other)
       or (blocker_id = other and blocked_id = auth.uid()))
$$;
create function count_spots() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update offers set spots_filled =
    (select count(*) from attendees where offer_id = coalesce(new.offer_id, old.offer_id))
  where id = coalesce(new.offer_id, old.offer_id);
  return null;
end $$;
create trigger attendees_count after insert or delete on attendees
  for each row execute function count_spots();
create function system_note(o uuid, who uuid, what text) returns void
language sql security definer set search_path = public as $$
  insert into messages (offer_id, body, type)
  select o, name || ' ' || what, 'system' from profiles where id = who
$$;

-- ACTIONS (the only way the app changes plans and membership)
create function complete_profile(p_name text, p_avatar text, p_birth date)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_birth > current_date - interval '18 years' then
    raise exception 'You must be 18 or older';
  end if;
  insert into profiles (id, name, avatar_path) values (auth.uid(), p_name, p_avatar);
  insert into profile_private values (auth.uid(), p_birth);
end $$;

create function create_offer(p_title text, p_description text, p_category text,
  p_starts timestamptz, p_ends timestamptz, p_area text, p_area_lat float8,
  p_area_lng float8, p_spots int, p_spot text, p_lat float8, p_lng float8,
  p_cover text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  insert into offers (host_id, title, description, category, starts_at, ends_at,
    area_name, area_lat, area_lng, spots_total, cover_path)
  values (auth.uid(), p_title, p_description, p_category, p_starts, p_ends,
    p_area, round(p_area_lat::numeric, 2), round(p_area_lng::numeric, 2), p_spots, p_cover)
  returning id into new_id;
  insert into offer_locations values (new_id, p_spot, p_lat, p_lng);
  insert into attendees values (new_id, auth.uid(), 'host');
  return new_id;
end $$;

create function join_offer(o uuid) returns void
language plpgsql security definer set search_path = public as $$
declare f offers;
begin
  select * into f from offers where id = o for update;  -- stops overbooking
  if f.id is null or f.cancelled or f.ends_at <= now() then
    raise exception 'This plan is closed'; end if;
  if is_blocked(f.host_id) then raise exception 'This plan is closed'; end if;
  if exists (select 1 from removals where offer_id = o and user_id = auth.uid()) then
    raise exception 'You were removed from this plan'; end if;
  if is_member(o) then return; end if;
  if f.spots_filled >= f.spots_total then raise exception 'Plan is full'; end if;
  insert into attendees (offer_id, user_id) values (o, auth.uid());
  perform system_note(o, auth.uid(), 'joined');
end $$;

create function leave_offer(o uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from attendees where offer_id = o and user_id = auth.uid() and role = 'member';
  if found then perform system_note(o, auth.uid(), 'left'); end if;
end $$;

create function require_host(o uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from offers where id = o and host_id = auth.uid() for update;
  if not found then raise exception 'Host only'; end if;
end $$;

create function remove_member(o uuid, target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_host(o);
  delete from attendees where offer_id = o and user_id = target and role = 'member';
  if not found then raise exception 'Not a member'; end if;
  insert into removals values (o, target);
  insert into moderation_actions (offer_id, actor_id, target_id, action)
    values (o, auth.uid(), target, 'demote');
  perform system_note(o, target, 'was removed by the host');
end $$;

create function allow_back(o uuid, target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_host(o);
  delete from removals where offer_id = o and user_id = target;
  insert into moderation_actions (offer_id, actor_id, target_id, action)
    values (o, auth.uid(), target, 'allow_back');
  perform system_note(o, target, 'was allowed to rejoin');
end $$;

create function make_host(o uuid, target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_host(o);
  if target = auth.uid() then return; end if;
  update attendees set role = 'host' where offer_id = o and user_id = target;
  if not found then raise exception 'Not a member'; end if;
  update attendees set role = 'member' where offer_id = o and user_id = auth.uid();
  update offers set host_id = target where id = o;
  insert into moderation_actions (offer_id, actor_id, target_id, action)
    values (o, auth.uid(), target, 'make_host');
  perform system_note(o, target, 'is now the host');
end $$;

create function cancel_offer(o uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform require_host(o);
  update offers set cancelled = true where id = o;
end $$;

-- faces for the public card: photo paths only
create function offer_faces(o uuid) returns setof text
language sql stable security definer set search_path = public as $$
  select p.avatar_path from attendees a join profiles p on p.id = a.user_id
  where a.offer_id = o limit 5
$$;

-- SECURITY
alter table profiles enable row level security;
alter table profile_private enable row level security;
alter table offers enable row level security;
alter table offer_locations enable row level security;
alter table attendees enable row level security;
alter table messages enable row level security;
alter table removals enable row level security;
alter table moderation_actions enable row level security;
alter table blocks enable row level security;
alter table reports enable row level security;

create policy read_profiles on profiles for select to authenticated using (true);
create policy edit_own on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy read_offers on offers for select to authenticated
  using (not is_blocked(host_id) or is_member(id));
create policy read_spot on offer_locations for select to authenticated using (is_member(offer_id));
create policy read_members on attendees for select to authenticated using (is_member(offer_id));
create policy read_chat on messages for select to authenticated using (is_member(offer_id));
create policy send_chat on messages for insert to authenticated
  with check (is_member(offer_id) and sender_id = auth.uid() and type = 'text');
create policy read_removals on removals for select to authenticated
  using (user_id = auth.uid() or exists
    (select 1 from offers where id = offer_id and host_id = auth.uid()));
create policy own_blocks on blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy file_report on reports for insert to authenticated
  with check (reporter_id = auth.uid());

revoke all on all tables in schema public from anon, authenticated;
grant select on profiles, offers, offer_locations, attendees, messages, removals to authenticated;
grant update (name, avatar_path, bio) on profiles to authenticated;
grant insert (offer_id, sender_id, body) on messages to authenticated;
grant select, insert, delete on blocks to authenticated;
grant insert (offer_id, target_id, reason) on reports to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function is_member, is_blocked, complete_profile, create_offer,
  join_offer, leave_offer, remove_member, allow_back, make_host, cancel_offer,
  offer_faces to authenticated;

alter publication supabase_realtime add table messages, offers;
