create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id,role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create or replace function public.first_user_admin() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id,'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.first_user_admin();

create table public.profile_info (id int primary key default 1 check (id=1), name text not null, headline text not null, intro text not null, about text not null, location text not null, email text not null, phone text not null, linkedin text, facebook text, github text, updated_at timestamptz default now());
create table public.skills (id uuid primary key default gen_random_uuid(), title text not null, icon text not null default 'cpu', sort int not null default 0);
create table public.experiences (id uuid primary key default gen_random_uuid(), title text not null, description text not null default '', sort int not null default 0);
create table public.projects (id uuid primary key default gen_random_uuid(), title text not null, description text not null default '', challenge text not null default '', solution text not null default '', photo_path text, sort int not null default 0);
create table public.education (id uuid primary key default gen_random_uuid(), school text not null default '', qualification text not null default '', subjects text not null default '', additional_training text not null default '', it_courses text not null default '', sort int not null default 0);
create table public.documents (id uuid primary key default gen_random_uuid(), title text not null, category text not null default 'Other', file_path text not null, file_type text not null, is_private boolean not null default false, created_at timestamptz default now());
create index documents_private_idx on public.documents(is_private);
create table public.contact_messages (id uuid primary key default gen_random_uuid(), name text not null, email text not null, message text not null, created_at timestamptz default now());

grant select on public.profile_info, public.skills, public.experiences, public.projects, public.education, public.documents to anon, authenticated;
grant insert, update, delete on public.profile_info, public.skills, public.experiences, public.projects, public.education, public.documents to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, delete on public.contact_messages to authenticated;
grant all on public.profile_info, public.skills, public.experiences, public.projects, public.education, public.documents, public.contact_messages to service_role;

do $$ declare t text; begin
foreach t in array array['profile_info','skills','experiences','projects','education'] loop
  execute format('alter table public.%I enable row level security', t);
  execute format('create policy "public read" on public.%I for select to anon, authenticated using (true)', t);
  execute format('create policy "admin write" on public.%I for all to authenticated using (public.has_role(auth.uid(),''admin'')) with check (public.has_role(auth.uid(),''admin''))', t);
end loop; end $$;
alter table public.documents enable row level security;
create policy "public docs" on public.documents for select to anon using (is_private = false);
create policy "auth docs" on public.documents for select to authenticated using (is_private = false or public.has_role(auth.uid(),'admin'));
create policy "admin docs" on public.documents for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
alter table public.contact_messages enable row level security;
create policy "send message" on public.contact_messages for insert to anon, authenticated with check (length(message) between 1 and 5000 and length(name) between 1 and 200 and length(email) between 3 and 255);
create policy "admin reads" on public.contact_messages for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin deletes" on public.contact_messages for delete to authenticated using (public.has_role(auth.uid(),'admin'));

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "portfolio public read" on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio');
create policy "portfolio admin write" on storage.objects for insert to authenticated with check (bucket_id in ('portfolio','private-docs') and public.has_role(auth.uid(),'admin'));
create policy "portfolio admin update" on storage.objects for update to authenticated using (bucket_id in ('portfolio','private-docs') and public.has_role(auth.uid(),'admin'));
create policy "portfolio admin delete" on storage.objects for delete to authenticated using (bucket_id in ('portfolio','private-docs') and public.has_role(auth.uid(),'admin'));
create policy "private admin read" on storage.objects for select to authenticated using (bucket_id = 'private-docs' and public.has_role(auth.uid(),'admin'));

insert into public.profile_info (name, headline, intro, about, location, email, phone) values ('Mmonwa Solomon','Welcome to My Professional Portfolio',
'I am an enthusiastic individual with an interest in technology, IT support, problem-solving and continuous learning. I enjoy developing new skills, working with technology and finding solutions to technical challenges. I am passionate about growing professionally and gaining experience that will allow me to contribute positively to an organisation.',
'My name is Mmonwa Solomon, and I am based in Chloorkop, Gauteng, South Africa.

I am an aspiring IT professional with an interest in computer systems, technical support, networking and technology.

I have been developing my knowledge and practical skills through training and workplace activities. I enjoy learning how computer systems work, identifying technical problems and finding effective solutions.

I am interested in opportunities that will allow me to grow, gain experience and apply my knowledge in a professional working environment.',
'Chloorkop, Gauteng, South Africa','mmonwasolomon72@gmail.com','0711419670');

insert into public.skills (title, icon, sort) values
('Computer hardware troubleshooting','cpu',1),('Software installation and troubleshooting','app-window',2),('Computer maintenance','wrench',3),('Network configuration and troubleshooting','network',4),('RJ45 connector installation and network cabling','cable',5),('Printer and photocopier installation and maintenance','printer',6),('Microsoft Office applications','file-text',7),('Remote desktop support using AnyDesk','monitor-smartphone',8),('Customer service and technical support','headset',9),('Problem-solving and communication','message-square',10),('Time management','clock',11),('Teamwork and collaboration','users',12),('CRM systems','database',13),('GoHighLevel (GHL)','layers',14),('Basic digital marketing support','megaphone',15);

insert into public.experiences (title, description, sort) values
('Technical support to customers','Providing friendly, reliable technical support and guiding customers through solutions step by step.',1),
('Facebook login issues','Assisting customers with Facebook login-related issues and account access problems.',2),
('Lead mapping and CRM systems','Mapping leads and working with CRM systems to keep customer information organised.',3),
('GoHighLevel (GHL)','Working with GoHighLevel to manage contacts, pipelines and customer communication.',4),
('Customer relationship management','Learning how customer relationship management supports business growth.',5),
('Hardware and software troubleshooting','Assisting with diagnosing and fixing computer hardware and software problems.',6),
('RJ45 connectors and network cabling','Crimping RJ45 connectors and installing network cables.',7),
('Network configurations','Learning about IP addressing, routers, switches and network setup.',8),
('Remote support with AnyDesk','Using AnyDesk to connect to computers remotely and resolve issues.',9),
('Resolving technical challenges','Identifying the root cause of technical challenges and resolving them effectively.',10),
('Helping customers with technical problems','Assisting customers with a wide range of everyday technical problems.',11);

insert into public.projects (title, description, sort) values
('RJ45 Network Cabling','Crimping and testing RJ45 connectors and running network cables.',1),
('Computer Hardware Troubleshooting','Diagnosing and replacing faulty computer components.',2),
('Software Troubleshooting','Installing, updating and repairing software and operating systems.',3),
('Network Configuration','Setting up and configuring network devices and connections.',4),
('Remote Desktop Support','Supporting users remotely using AnyDesk.',5),
('Printer and Photocopier Installation','Installing, configuring and maintaining printers and photocopiers.',6),
('Technical Customer Support','Helping customers solve technical problems quickly and clearly.',7);

insert into public.education (school, qualification, subjects, additional_training, it_courses, sort) values ('','National Senior Certificate (Matric)','','','',1);

insert into public.documents (title, category, file_path, file_type, is_private) values
('Matric Certificate (Umalusi)','Matric certificate','certificates/umalusi.pdf','application/pdf',false),
('South African ID Document','ID document','id/id_copy.pdf','application/pdf',true);