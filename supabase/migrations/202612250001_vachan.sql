create schema vachan;
revoke all on schema vachan from public, anon, authenticated;
create table vachan.events(
 slug text primary key, accepting boolean not null default false,
 deadline timestamptz, capacity integer check(capacity>0),
 check(not accepting or (deadline is not null and capacity is not null))
);
insert into vachan.events(slug) values ('impromptu-pitching'),('jeopardy'),('devils-advocate'),('debate-relay'),('shark-tank'),('the-bluff-room'),('communication-workshop'),('ideathon');
create table vachan.registrations(
 id uuid primary key default gen_random_uuid(), event text not null references vachan.events,
 name text not null check(length(trim(name)) between 1 and 100), college text not null check(length(trim(college)) between 1 and 160), email text not null check(length(email) between 3 and 254 and email=lower(trim(email))), phone text not null check(phone ~ '^[+]?[0-9]{7,15}$'),
 created_at timestamptz default now(), unique(event,email)
);
create table vachan.ideas(
 id uuid primary key default gen_random_uuid(), token_hash text not null unique, author text check(author is null or length(trim(author)) between 1 and 100), title text not null check(length(trim(title)) between 1 and 120), category text not null check(category in ('Event ideas','New initiatives','Club improvement','Collaborations','Creative suggestions','Other ideas')),
 description text not null check(length(trim(description)) between 1 and 3000), created_at timestamptz default now(),
 status text not null default 'Submitted' check(status in ('Submitted','Under Review','Approved','Rejected','In Progress','Implemented'))
);
create table vachan.sessions(token_hash text primary key, member text not null, expires timestamptz not null);
create table vachan.limits(bucket text primary key,hits integer not null,expires timestamptz not null);
create index on vachan.limits(expires);
create index on vachan.sessions(expires);
create index on vachan.ideas(created_at desc);
alter table vachan.events enable row level security;
alter table vachan.registrations enable row level security;
alter table vachan.ideas enable row level security;
alter table vachan.sessions enable row level security;
alter table vachan.limits enable row level security;

create function public.vachan_api(op text, payload jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 e vachan.events%rowtype; n integer; rid uuid; label text; result jsonb;
begin
 case op
 when 'limit' then
   delete from vachan.limits where expires<now();
   insert into vachan.limits values(payload->>'bucket',1,now()+interval '10 minutes')
   on conflict(bucket) do update set hits=vachan.limits.hits+1 returning hits into n;
   return jsonb_build_object('allowed', n <= (payload->>'max')::integer);
 when 'availability','register' then
   select * into e from vachan.events where slug=payload->>'slug' for update;
   if not found or not e.accepting or e.deadline<=clock_timestamp() then return '{"open":false}'::jsonb; end if;
   select count(*) into n from vachan.registrations where event=e.slug;
   if n>=e.capacity then return '{"open":false}'::jsonb; end if;
   if op='availability' then return jsonb_build_object('open',true,'deadline',e.deadline); end if;
   insert into vachan.registrations(event,name,college,email,phone)
   values(e.slug,payload->>'name',payload->>'college',lower(trim(payload->>'email')),payload->>'phone')
   on conflict(event,email) do nothing returning id into rid;
   return jsonb_build_object('open',true,'id',rid);
 when 'ideas' then
   insert into vachan.ideas(token_hash,author,title,category,description)
   values(payload->>'hash',payload->>'author',payload->>'title',payload->>'category',payload->>'description');
   return '{"status":"Submitted"}'::jsonb;
 when 'track' then
   select status into label from vachan.ideas where token_hash=payload->>'hash';
   return jsonb_build_object('status',label);
 when 'login' then
   delete from vachan.sessions where expires<=now();
   insert into vachan.sessions values(payload->>'hash',payload->>'member',now()+interval '8 hours');
   return '{"ok":true}'::jsonb;
 when 'logout' then
   delete from vachan.sessions where token_hash=payload->>'hash';
   return '{"ok":true}'::jsonb;
 when 'session','participants','review','listIdeas','eventSettings' then
   select member into label from vachan.sessions where token_hash=payload->>'hash' and expires>now();
   if not found then return '{"denied":true}'::jsonb; end if;
   if op='participants' then
     select jsonb_agg(to_jsonb(r)) into result from (select id,name,college,email,phone,created_at from vachan.registrations where event=payload->>'slug' order by created_at,id limit 100 offset coalesce((payload->>'offset')::integer,0)) r;
     return jsonb_build_object('participants',coalesce(result,'[]'::jsonb));
   elsif op='review' then
     update vachan.ideas set status=payload->>'status' where id=(payload->>'id')::uuid;
     return jsonb_build_object('updated',found);
   elsif op='listIdeas' then
     select jsonb_agg(to_jsonb(i)) into result from (select id,author,title,category,description,status,created_at from vachan.ideas order by created_at desc,id limit 100 offset coalesce((payload->>'offset')::integer,0)) i;
     return jsonb_build_object('ideas',coalesce(result,'[]'::jsonb));
   elsif op='eventSettings' then
     select * into e from vachan.events where slug=payload->>'slug' for update;
     if not found then return '{"updated":false}'::jsonb; end if;
     select count(*) into n from vachan.registrations where event=e.slug;
     if (payload->>'accepting')::boolean and ((payload->>'deadline')::timestamptz<=clock_timestamp() or (payload->>'capacity')::int<n) then
       return '{"updated":false}'::jsonb;
     end if;
     update vachan.events set accepting=(payload->>'accepting')::boolean,deadline=(payload->>'deadline')::timestamptz,capacity=(payload->>'capacity')::integer where slug=e.slug;
     return jsonb_build_object('updated',found);
   end if;
   return jsonb_build_object('member',label,'registrations',(select count(*) from vachan.registrations),'ideas',(select count(*) from vachan.ideas));
 else raise exception 'Unsupported operation';
 end case;
end $$;
revoke all on function public.vachan_api(text,jsonb) from public,anon,authenticated;
grant usage on schema vachan to service_role;
revoke all on all tables in schema vachan from public, anon, authenticated;
grant select, update on vachan.events to service_role;
grant select, insert on vachan.registrations to service_role;
grant select, insert, update on vachan.ideas to service_role;
grant select, insert, delete on vachan.sessions to service_role;
grant select, insert, update, delete on vachan.limits to service_role;
grant execute on function public.vachan_api(text,jsonb) to service_role;
