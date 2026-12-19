-- Après 00-bootstrap.sql et market-orders.sql, ou après vérification du schéma existant.
begin;
alter table public.products add column if not exists category text not null default 'Accessoires';
grant insert (category) on public.products to authenticated;
revoke all on function public.market_seller_orders(text) from public, anon;
revoke all on function public.market_update_order(text, text) from public, anon;
grant execute on function public.market_seller_orders(text) to authenticated;
grant execute on function public.market_update_order(text, text) to authenticated;
commit;
