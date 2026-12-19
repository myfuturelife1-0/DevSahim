-- Rapport agrégé réservé aux administrateurs DevSahim.
begin;
create or replace function public.devsahim_monthly_report()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  if auth.uid() is null or not public.is_devsahim_admin() then
    raise exception 'Access denied';
  end if;
  select jsonb_build_object(
    'month_utc', to_char(now() at time zone 'UTC', 'YYYY-MM'),
    'confirmed_orders', count(*),
    'sales_fcfa', coalesce(sum(total_amount_fcfa), 0),
    'commission_fcfa', coalesce(sum(commission_amount_fcfa), 0)
  ) into result from public.orders
  where status = 'confirmed'
    and created_at >= (date_trunc('month', now() at time zone 'UTC') at time zone 'UTC')
    and created_at < ((date_trunc('month', now() at time zone 'UTC') + interval '1 month') at time zone 'UTC');
  return result;
end;
$$;
revoke all on function public.devsahim_monthly_report() from public, anon;
grant execute on function public.devsahim_monthly_report() to authenticated;
commit;
