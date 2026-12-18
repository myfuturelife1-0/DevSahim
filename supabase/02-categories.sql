-- Après 00-bootstrap.sql et market-orders.sql, ou après vérification du schéma existant.
alter table public.products add column if not exists category text not null default 'Accessoires';
grant insert (category) on public.products to authenticated;
