create type public.app_role as enum ('admin','user');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create or replace function public.admin_exists() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where role='admin') $$;
grant execute on function public.admin_exists() to anon, authenticated;

-- first signed-up user becomes admin
create or replace function public.handle_first_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role='admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.handle_first_admin();

create table public.settings (
  id int primary key default 1,
  store_name text not null default 'دار الفوتاي',
  logo_url text,
  whatsapp text not null default '212600000000',
  notify_email text,
  theme jsonb not null default '{}'::jsonb,
  buttons jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  price numeric not null default 0,
  compare_price numeric,
  media jsonb not null default '[]'::jsonb,
  spin_images jsonb not null default '[]'::jsonb,
  model_url text,
  variant_groups jsonb not null default '[]'::jsonb,
  has_direction boolean not null default false,
  active boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create table public.sliders (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'سلايدر',
  height int not null default 520,
  mobile_height int not null default 320,
  max_width int not null default 0,
  autoplay boolean not null default true,
  interval_ms int not null default 5000,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create table public.home_sections (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  position int not null default 0,
  active boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  product_id uuid references public.products(id) on delete set null,
  images jsonb not null default '[]'::jsonb,
  price numeric not null default 0,
  old_price numeric,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default now() + interval '7 days',
  active boolean not null default true,
  show_popup boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  items jsonb not null default '[]'::jsonb,
  total numeric not null default 0,
  source text not null default 'site',
  status text not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);

grant select on public.settings, public.products, public.sliders, public.home_sections, public.offers to anon, authenticated;
grant insert, update, delete on public.settings, public.products, public.sliders, public.home_sections, public.offers to authenticated;
grant select, update, delete on public.orders to authenticated;
grant all on public.settings, public.products, public.sliders, public.home_sections, public.offers, public.orders to service_role;

alter table public.settings enable row level security;
alter table public.products enable row level security;
alter table public.sliders enable row level security;
alter table public.home_sections enable row level security;
alter table public.offers enable row level security;
alter table public.orders enable row level security;

create policy "public read" on public.settings for select using (true);
create policy "public read" on public.products for select using (active or public.has_role(auth.uid(),'admin'));
create policy "public read" on public.sliders for select using (true);
create policy "public read" on public.home_sections for select using (true);
create policy "public read" on public.offers for select using (true);
create policy "admin write" on public.settings for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.sliders for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.home_sections for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.offers for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin read orders" on public.orders for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update orders" on public.orders for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete orders" on public.orders for delete to authenticated using (public.has_role(auth.uid(),'admin'));

alter publication supabase_realtime add table public.orders;

insert into public.settings (id, theme, buttons) values (1,
 '{"header_bg":"#0a0a0a","header_fg":"#ffffff","primary":"#d90429","price":"#d90429","background":"#ffffff","text":"#141414"}',
 '{"add_to_cart":{"bg":"#0a0a0a","fg":"#ffffff"},"whatsapp":{"bg":"#1fa855","fg":"#ffffff"},"order":{"bg":"#d90429","fg":"#ffffff"},"checkout":{"bg":"#d90429","fg":"#ffffff"}}');

insert into public.products (title, slug, description, price, compare_price, media, variant_groups, has_direction, position) values
('أريكة زاوية ميلانو','milano-corner','أريكة زاوية فاخرة بثوب ناعم مقاوم للبقع، هيكل خشب صلب وإسفنج عالي الكثافة. مثالية للصالونات العصرية.',8900,10500,
 '[{"url":"/images/sofa-corner.jpg","type":"image"},{"url":"/images/sofa-velvet.jpg","type":"image"}]',
 '[{"name":"الثوب","values":[{"label":"كتان رمادي","price":8900,"color":"#8a8a8a","image":"/images/sofa-corner.jpg"},{"label":"مخمل أحمر","price":9600,"color":"#9b111e","image":"/images/sofa-velvet.jpg"}]},{"name":"الحجم","values":[{"label":"3 + 2 مقاعد","price":null,"size":"280×180 سم"},{"label":"4 + 3 مقاعد","price":11200,"size":"340×220 سم"}]}]',
 true, 1),
('كنبة روما مخمل','roma-velvet','كنبة ثلاثية بمخمل فاخر وأرجل ذهبية، أنيقة ومريحة.',5400,6200,
 '[{"url":"/images/sofa-velvet.jpg","type":"image"},{"url":"/images/armchair.jpg","type":"image"}]',
 '[{"name":"اللون","values":[{"label":"أحمر","price":null,"color":"#9b111e"},{"label":"أسود","price":5600,"color":"#111111"}]}]',
 false, 2),
('فوتاي باريس','paris-armchair','فوتاي فردي مريح بتصميم كلاسيكي عصري، مناسب للقراءة والاسترخاء.',2300,null,
 '[{"url":"/images/armchair.jpg","type":"image"}]','[]', false, 3);

insert into public.sliders (id, name, items) values ('00000000-0000-0000-0000-000000000001','السلايدر الرئيسي','[{"url":"/images/hero.jpg","type":"image","title":"راحة بلا حدود","subtitle":"تشكيلة جديدة من الأرائك والفوتايات","button_text":"تسوق الآن","button_link":"#products"}]');

insert into public.home_sections (type, position, config) values
('slider',1,'{"slider_id":"00000000-0000-0000-0000-000000000001"}'),
('products',2,'{"title":"منتجاتنا","columns":3,"product_ids":[]}');

insert into public.offers (title, description, images, price, old_price) values ('عرض الأسبوع','أريكة زاوية ميلانو بثمن استثنائي لمدة محدودة','[{"url":"/images/sofa-corner.jpg","type":"image"}]',7490,8900);
