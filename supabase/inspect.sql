-- Diagnostic en lecture seule. À lancer dans le SQL Editor du projet concerné.
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('profiles','shops','products','orders','admin_notifications')
order by table_name, ordinal_position;

select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('profiles','shops','products','orders','admin_notifications')
order by tablename, policyname;

select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('profiles','shops','products','orders','admin_notifications');

select routine_name from information_schema.routines
where routine_schema = 'public'
  and routine_name in ('place_market_order','market_seller_orders','market_update_order');
