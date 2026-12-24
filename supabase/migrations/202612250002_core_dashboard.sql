-- Preserve all Phase 5 accounts, events and registrations.
alter table vachan.events add column content jsonb not null default '{}'::jsonb,
 add column status text not null default 'projected' check(status in ('projected','completed')),
 add column event_date timestamptz, add column venue text not null default '',
 add column questions jsonb not null default '[]'::jsonb,
 add column archived boolean not null default false, add column sort_order integer not null default 100;
alter table vachan.registrations add column cancelled boolean not null default false,
 add column attended boolean not null default false, add column answers jsonb not null default '[]'::jsonb;
alter table vachan.registrations drop constraint registrations_event_email_key;
create unique index registrations_active_email on vachan.registrations(event,email) where not cancelled;
create index registrations_event_created on vachan.registrations(event,created_at,id);
create table vachan.content(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('announcement','team','achievement','album')),title text not null check(length(title) between 1 and 160),body text not null check(length(body)<=3000),created_at timestamptz not null default now());
create table vachan.media(id uuid primary key default gen_random_uuid(),event text unique references vachan.events(slug),album uuid references vachan.content(id) on delete cascade,caption text not null check(length(caption)<=160),data bytea not null check(octet_length(data) between 1 and 250000),created_at timestamptz not null default now(),check((event is null)<>(album is null)));
create index media_album on vachan.media(album);
alter table vachan.content enable row level security;
alter table vachan.media enable row level security;
revoke all on vachan.content,vachan.media from public,anon,authenticated;
grant select,insert,update,delete on vachan.content,vachan.media to service_role;
grant insert on vachan.events to service_role;
grant update on vachan.registrations to service_role;
update vachan.events set content='{"name": "Impromptu Pitching", "month": "November", "category": "Public speaking", "description": "Participants receive a product or idea on the spot and deliver a concise, persuasive pitch. Develop quick thinking, creativity and the ability to communicate value under pressure.", "skills": ["Quick thinking", "Persuasion", "Creativity"], "color": "#d98779"}'::jsonb,sort_order=0 where slug='impromptu-pitching';
update vachan.events set content='{"name": "Jeopardy", "month": "December", "category": "Quiz", "description": "A quiz-style competition using a 5 × 5 game board. A college-themed edition encourages teamwork, quick recall and friendly competition.", "skills": ["Teamwork", "Quick recall", "General knowledge"], "color": "#e8aa62"}'::jsonb,sort_order=1 where slug='jeopardy';
update vachan.events set content='{"name": "Devil’s Advocate", "month": "January", "category": "Debate", "description": "Speakers are assigned a challenging or unpopular viewpoint and must defend it with little preparation time. Develop reasoning, adaptability and confidence in handling opposing perspectives.", "skills": ["Reasoning", "Adaptability", "Confidence"], "color": "#d4af37"}'::jsonb,sort_order=2 where slug='devils-advocate';
update vachan.events set content='{"name": "Debate Relay", "month": "February", "category": "Debate", "description": "Two teams compete in a fast-paced debate, sending one pair of speakers at a time. Only the opening pair knows the topic; each pair briefs the next during a short handover, which increases by ten seconds each round.", "skills": ["Debate", "Active listening", "Teamwork"], "color": "#80ac91"}'::jsonb,sort_order=3 where slug='debate-relay';
update vachan.events set content='{"name": "Shark Tank", "month": "March", "category": "Public speaking", "description": "Participants pitch innovative business ideas or products to a panel acting as investors in an educational mock pitch. They communicate value, respond to questions and demonstrate the idea’s potential.", "skills": ["Pitching", "Communication", "Problem solving"], "color": "#79a6cf"}'::jsonb,sort_order=4 where slug='shark-tank';
update vachan.events set content='{"name": "The Bluff Room", "month": "April", "category": "Public speaking", "description": "Speakers present claims or short stories while concealing whether they are truthful. The audience questions them and identifies the bluff, building persuasive delivery, observation and critical listening.", "skills": ["Delivery", "Observation", "Critical listening"], "color": "#ae91cf"}'::jsonb,sort_order=5 where slug='the-bluff-room';
update vachan.events set content='{"name": "Communication & Body Language Workshop", "month": "May / Alternate", "category": "Workshop", "description": "An interactive workshop on verbal and non-verbal communication, including posture, gestures, eye contact, voice modulation and active listening. Practise techniques for clearer, more confident communication.", "skills": ["Body language", "Voice modulation", "Listening"], "color": "#b7a0ca", "alternate": true}'::jsonb,sort_order=6 where slug='communication-workshop';
update vachan.events set content='{"name": "Ideathon", "month": "Alternate", "category": "Ideation", "description": "A collaborative brainstorming event where participants identify real-world problems and develop creative, practical solutions. Teams present ideas to a panel, focusing on clarity, feasibility and impact.", "skills": ["Creativity", "Collaboration", "Presentation"], "color": "#aa9bc9", "alternate": true}'::jsonb,sort_order=7 where slug='ideathon';
create or replace function public.vachan_api(op text, payload jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 e vachan.events%rowtype; n integer; rid uuid; label text; result jsonb; q jsonb; answer_snapshot jsonb;
begin
 case op
 when 'limit' then
   delete from vachan.limits where expires<now();
   insert into vachan.limits values(payload->>'bucket',1,now()+interval '10 minutes')
   on conflict(bucket) do update set hits=vachan.limits.hits+1 returning hits into n;
   return jsonb_build_object('allowed', n <= (payload->>'max')::integer);
 when 'publicData' then
   return jsonb_build_object(
     'events', coalesce((select jsonb_agg(content || jsonb_build_object('slug',slug,'status',status,'eventDate',event_date,'venue',venue,'poster',(select id from vachan.media where event=slug),'accepting',accepting and deadline>now()) order by sort_order,slug) from vachan.events where not archived),'[]'::jsonb),
     'content', coalesce((select jsonb_agg(to_jsonb(c) order by created_at desc) from vachan.content c),'[]'::jsonb),
     'photos', coalesce((select jsonb_agg(jsonb_build_object('id',id,'album',album,'caption',caption) order by created_at desc) from vachan.media where album is not null),'[]'::jsonb));
 when 'image' then
   return jsonb_build_object('data',(select encode(data,'base64') from vachan.media m where id=(payload->>'id')::uuid and (album is not null or exists(select 1 from vachan.events where slug=m.event and not archived))));
 when 'availability','register' then
   select * into e from vachan.events where slug=payload->>'slug' for update;
   if not found or e.archived or e.status='completed' or not e.accepting or e.deadline<=clock_timestamp() then return '{"open":false}'::jsonb; end if;
   select count(*) into n from vachan.registrations where event=e.slug and not cancelled;
   if n>=e.capacity then return '{"open":false}'::jsonb; end if;
   if op='availability' then return jsonb_build_object('open',true,'deadline',e.deadline,'questions',e.questions); end if;
   answer_snapshot := '[]'::jsonb;
   for q in select value from jsonb_array_elements(e.questions) loop
     if (q->>'required')::boolean and length(trim(coalesce(payload->'answers'->>(q->>'id'),'')))=0 then
       return '{"open":true,"invalidAnswers":true}'::jsonb;
     end if;
     if length(coalesce(payload->'answers'->>(q->>'id'),''))>500 then return '{"open":true,"invalidAnswers":true}'::jsonb; end if;
     answer_snapshot := answer_snapshot || jsonb_build_array(jsonb_build_object('question',q->>'label','answer',coalesce(payload->'answers'->>(q->>'id'),'')));
   end loop;
   insert into vachan.registrations(event,name,college,email,phone,answers)
   values(e.slug,payload->>'name',payload->>'college',lower(trim(payload->>'email')),payload->>'phone',answer_snapshot)
   on conflict(event,email) where not cancelled do nothing returning id into rid;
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
 when 'session','participants','review','listIdeas','eventSettings','dashboard','saveEvent','archiveEvent','participantUpdate','saveContent','deleteContent','uploadImage','deleteImage' then
   select member into label from vachan.sessions where token_hash=payload->>'hash' and expires>now();
   if not found then return '{"denied":true}'::jsonb; end if;
   if op='dashboard' then
     return jsonb_build_object('member',label,
       'registrations',(select count(*) from vachan.registrations where not cancelled),
       'ideas',(select count(*) from vachan.ideas),
       'active',(select count(*) from vachan.events where not archived and status!='completed' and accepting and deadline>now()),
       'colleges',(select count(distinct lower(trim(college))) from vachan.registrations where not cancelled),
       'attendance',(select count(*) from vachan.registrations where attended and not cancelled),
       'monthly',coalesce((select jsonb_agg(to_jsonb(x) order by month) from (select to_char(created_at at time zone 'Asia/Kolkata','YYYY-MM') as month,count(*) as count from vachan.registrations where not cancelled and created_at>=now()-interval '1 year' group by 1)x),'[]'::jsonb),
       'events',coalesce((select jsonb_agg(to_jsonb(ev) - 'content' || content || jsonb_build_object('registered',(select count(*) from vachan.registrations r where r.event=ev.slug and not cancelled),'poster',(select id from vachan.media where event=ev.slug)) order by sort_order,slug) from vachan.events ev),'[]'::jsonb),
       'content',coalesce((select jsonb_agg(to_jsonb(c) order by created_at desc) from vachan.content c),'[]'::jsonb),
       'photos',coalesce((select jsonb_agg(jsonb_build_object('id',id,'album',album,'caption',caption) order by created_at desc) from vachan.media where album is not null),'[]'::jsonb),
       'mediaBytes',(select coalesce(sum(octet_length(data)),0) from vachan.media));
   elsif op='saveEvent' then
     perform pg_advisory_xact_lock(865100);
     select * into e from vachan.events where slug=payload->>'slug' for update;
     if not found and (select count(*) from vachan.events)>=200 then return '{"updated":false}'::jsonb; end if;
     select count(*) into n from vachan.registrations where event=payload->>'slug' and not cancelled;
     if (payload->>'accepting')::boolean and ((payload->>'deadline')::timestamptz<=clock_timestamp() or (payload->>'capacity')::int<n or payload->>'status'='completed' or (payload->>'deadline') is null or (payload->>'capacity') is null) then return '{"updated":false}'::jsonb; end if;
     insert into vachan.events(slug,content,status,event_date,venue,questions,accepting,deadline,capacity)
       values(payload->>'slug',payload->'content',payload->>'status',(payload->>'eventDate')::timestamptz,payload->>'venue',payload->'questions',(payload->>'accepting')::boolean,(payload->>'deadline')::timestamptz,(payload->>'capacity')::int)
       on conflict(slug) do update set content=excluded.content,status=excluded.status,event_date=excluded.event_date,venue=excluded.venue,questions=excluded.questions,accepting=excluded.accepting and not vachan.events.archived,deadline=excluded.deadline,capacity=excluded.capacity;
     return '{"updated":true}'::jsonb;
   elsif op='archiveEvent' then
     update vachan.events set archived=(payload->>'archived')::boolean,accepting=false where slug=payload->>'slug';
     return jsonb_build_object('updated',found);
   elsif op='participantUpdate' then
     select event into label from vachan.registrations where id=(payload->>'id')::uuid;
     perform 1 from vachan.events where slug=label for update;
     if payload->>'operation'='cancel' then
       update vachan.registrations set cancelled=true,attended=false where id=(payload->>'id')::uuid and not cancelled;
     else
       update vachan.registrations set attended=(payload->>'operation'='attend') where id=(payload->>'id')::uuid and not cancelled;
     end if;
     return jsonb_build_object('updated',found);
   elsif op='saveContent' then
     perform pg_advisory_xact_lock(865101);
     if (payload->>'id') is null and (select count(*) from vachan.content)>=500 then return '{"updated":false}'::jsonb; end if;
     if (payload->>'id') is null then
       insert into vachan.content(kind,title,body) values(payload->>'kind',payload->>'title',payload->>'body');
     else
       update vachan.content set title=payload->>'title',body=payload->>'body' where id=(payload->>'id')::uuid and kind=payload->>'kind';
     end if;
     return jsonb_build_object('updated',found);
   elsif op='deleteContent' then
     delete from vachan.content where id=(payload->>'id')::uuid;
     return jsonb_build_object('updated',found);
   elsif op='uploadImage' then
     perform pg_advisory_xact_lock(865102);
     if payload->>'event' is not null then
       if not exists(select 1 from vachan.events where slug=payload->>'event' and not archived) then return '{"updated":false}'::jsonb; end if;
     elsif not exists(select 1 from vachan.content where id=(payload->>'album')::uuid and kind='album') then return '{"updated":false}'::jsonb; end if;
     if (select coalesce(sum(octet_length(data)),0) from vachan.media where event is null or event is distinct from payload->>'event')+octet_length(decode(payload->>'data','base64'))>30000000 or (select count(*) from vachan.media where event is null or event is distinct from payload->>'event')>=300 then
       return '{"updated":false,"quota":true}'::jsonb;
     end if;
     if payload->>'event' is not null then delete from vachan.media where event=payload->>'event'; end if;
     insert into vachan.media(event,album,caption,data) values(payload->>'event',(payload->>'album')::uuid,payload->>'caption',decode(payload->>'data','base64')) returning id into rid;
     return jsonb_build_object('updated',true,'id',rid);
   elsif op='deleteImage' then
     delete from vachan.media where id=(payload->>'id')::uuid;
     return jsonb_build_object('updated',found);
   elsif op='participants' then
     select jsonb_agg(to_jsonb(r)) into result from (select id,name,college,email,phone,created_at,attended,cancelled,answers from vachan.registrations where event=payload->>'slug'
       and (coalesce(payload->>'query','')='' or strpos(lower(name||' '||college||' '||email||' '||phone),lower(payload->>'query'))>0)
       and (coalesce(payload->>'filter','all')='all' or (payload->>'filter'='active' and not cancelled) or (payload->>'filter'='attended' and attended and not cancelled) or (payload->>'filter'='cancelled' and cancelled))
       order by created_at,id limit 100 offset coalesce((payload->>'offset')::integer,0)) r;
     return jsonb_build_object('participants',coalesce(result,'[]'::jsonb));
   elsif op='review' then
     update vachan.ideas set status=payload->>'status' where id=(payload->>'id')::uuid;
     return jsonb_build_object('updated',found);
   elsif op='listIdeas' then
     select jsonb_agg(to_jsonb(i)) into result from (select id,author,title,category,description,status,created_at from vachan.ideas order by created_at desc,id limit 100 offset coalesce((payload->>'offset')::integer,0)) i;
     return jsonb_build_object('ideas',coalesce(result,'[]'::jsonb));
   elsif op='eventSettings' then
     select * into e from vachan.events where slug=payload->>'slug' for update;
     if not found or e.archived or e.status='completed' then return '{"updated":false}'::jsonb; end if;
     select count(*) into n from vachan.registrations where event=e.slug and not cancelled;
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
grant execute on function public.vachan_api(text,jsonb) to service_role;
