-- À exécuter dans le SQL Editor Supabase après sauvegarde et vérification du schéma.
-- Suppose les tables shops, products et orders déjà créées avec les colonnes du site.
create or replace function public.place_market_order(
  p_product_id text, p_quantity integer, p_buyer_name text, p_buyer_phone text
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  item record;
  total bigint;
begin
  if p_quantity is null or p_quantity not between 1 and 100
     or p_buyer_name is null or length(trim(p_buyer_name)) not between 1 and 120
     or p_buyer_phone is null or length(regexp_replace(p_buyer_phone, '[^0-9]', '', 'g')) not between 8 and 15 then
    raise exception 'Invalid order details';
  end if;
  select p.id, p.shop_id, p.price_fcfa into item
  from public.products p join public.shops s on s.id = p.shop_id
  where p.id::text = p_product_id and p.is_available = true and s.is_active = true
  for share of p, s;
  if not found or item.price_fcfa is null or item.price_fcfa <= 0 then
    raise exception 'Product unavailable';
  end if;
  total := item.price_fcfa::bigint * p_quantity;
  insert into public.orders (
    shop_id, product_id, buyer_name, buyer_phone, quantity, unit_price_fcfa,
    total_amount_fcfa, commission_rate, commission_amount_fcfa, is_promo_rate, status
  ) values (
    item.shop_id, item.id, trim(p_buyer_name), trim(p_buyer_phone), p_quantity,
    item.price_fcfa, total, 8, round(total * 0.08), false, 'pending'
  );
  return jsonb_build_object('total_amount_fcfa', total);
end;
$$;

create or replace function public.market_seller_orders(p_shop_id text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from public.shops s where s.id::text = p_shop_id and s.owner_id = auth.uid()
  ) then raise exception 'Access denied'; end if;
  select coalesce(jsonb_agg(to_jsonb(o) order by o.created_at desc), '[]'::jsonb)
  into result from (
    select id, product_id, buyer_name, buyer_phone, quantity, total_amount_fcfa, status, created_at
    from public.orders where shop_id::text = p_shop_id order by created_at desc limit 100
  ) o;
  return result;
end;
$$;

create or replace function public.market_update_order(p_order_id text, p_status text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or p_status not in ('confirmed', 'cancelled') or p_status is null then
    raise exception 'Invalid request';
  end if;
  update public.orders o set status = p_status
  where o.id::text = p_order_id and o.status = 'pending'
    and exists (select 1 from public.shops s where s.id = o.shop_id and s.owner_id = auth.uid());
  if not found then raise exception 'Order unavailable'; end if;
end;
$$;

revoke all on function public.place_market_order(text, integer, text, text) from public;
revoke all on function public.market_seller_orders(text) from public;
revoke all on function public.market_update_order(text, text) from public;
grant execute on function public.place_market_order(text, integer, text, text) to anon, authenticated;
grant execute on function public.market_seller_orders(text) to authenticated;
grant execute on function public.market_update_order(text, text) to authenticated;
-- Les commandes passent par la fonction pour protéger les prix et commissions.
revoke insert, update, delete on public.orders from anon, authenticated;
