-- Installation sur un projet Supabase neuf. Ne pas exécuter sur une base existante.
begin;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin'))
);
create table public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique,
  description text,
  whatsapp_number text not null,
  plan text not null default 'starter' check (plan in ('starter', 'pro', 'vip')),
  plan_expires_at timestamptz,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text,
  price_fcfa bigint not null check (price_fcfa between 1 and 1000000000),
  image_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete restrict,
  product_id uuid references public.products(id) on delete set null,
  buyer_name text not null,
  buyer_phone text not null,
  quantity integer not null check (quantity between 1 and 100),
  unit_price_fcfa bigint not null check (unit_price_fcfa > 0),
  total_amount_fcfa bigint not null check (total_amount_fcfa > 0),
  commission_rate numeric(5,2) not null,
  commission_amount_fcfa bigint not null,
  is_promo_rate boolean not null default false,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
create table public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index products_shop_idx on public.products(shop_id);
create index orders_shop_created_idx on public.orders(shop_id, created_at desc);

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id) values (new.id);
  return new;
end;
$$;
revoke all on function public.create_profile() from public;
create trigger devsahim_profile after insert on auth.users
for each row execute function public.create_profile();
insert into public.profiles(id) select id from auth.users on conflict do nothing;

create function public.is_devsahim_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke all on function public.is_devsahim_admin() from public;
grant execute on function public.is_devsahim_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.admin_notifications enable row level security;
revoke all on public.profiles, public.shops, public.products, public.orders, public.admin_notifications from anon, authenticated;
grant select on public.profiles to authenticated;
create policy profile_self on public.profiles for select to authenticated using (id = auth.uid());
grant select on public.shops, public.products to anon, authenticated;
grant insert (owner_id, name, slug, whatsapp_number, description, plan) on public.shops to authenticated;
grant update (plan, plan_expires_at, is_featured, is_active) on public.shops to authenticated;
create policy shop_public on public.shops for select to anon using (is_active);
create policy shop_read on public.shops for select to authenticated
  using (is_active or owner_id = auth.uid() or public.is_devsahim_admin());
create policy shop_create on public.shops for insert to authenticated
  with check (owner_id = auth.uid() and plan = 'starter');
create policy shop_admin on public.shops for update to authenticated
  using (public.is_devsahim_admin()) with check (public.is_devsahim_admin());
grant insert (shop_id, owner_id, title, description, price_fcfa, image_url, is_available) on public.products to authenticated;
grant delete on public.products to authenticated;
create policy product_public on public.products for select to anon
  using (is_available and exists(select 1 from public.shops s where s.id = shop_id and s.is_active));
create policy product_read on public.products for select to authenticated
  using ((is_available and exists(select 1 from public.shops s where s.id = shop_id and s.is_active))
    or owner_id = auth.uid() or public.is_devsahim_admin());
create policy product_create on public.products for insert to authenticated
  with check (owner_id = auth.uid() and exists(select 1 from public.shops s where s.id = shop_id and s.owner_id = auth.uid()));
create policy product_delete on public.products for delete to authenticated using (owner_id = auth.uid());
grant select, update (is_read) on public.admin_notifications to authenticated;
create policy notification_read on public.admin_notifications for select to authenticated using (public.is_devsahim_admin());
create policy notification_update on public.admin_notifications for update to authenticated
  using (public.is_devsahim_admin()) with check (public.is_devsahim_admin());

create function public.notify_market_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'shops' then
    insert into public.admin_notifications(title, message) values ('Nouvelle boutique', new.name);
  else
    insert into public.admin_notifications(title, message) values ('Nouvelle commande', 'Une commande a été enregistrée.');
  end if;
  return new;
end;
$$;
revoke all on function public.notify_market_event() from public;
create trigger notify_shop after insert on public.shops for each row execute function public.notify_market_event();
create trigger notify_order after insert on public.orders for each row execute function public.notify_market_event();

-- Active les notifications en direct lorsque la publication Realtime existe.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
       and schemaname = 'public' and tablename = 'admin_notifications') then
    alter publication supabase_realtime add table public.admin_notifications;
  end if;
end;
$$;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('product-images','product-images',true,7340032,array['image/jpeg','image/png','image/webp']);
create policy product_image_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy product_image_delete on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
commit;
