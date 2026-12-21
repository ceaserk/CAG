-- Keep profile administrator checks based on trusted Auth app_metadata claims.
drop policy if exists profiles_admin_manage on public.profiles;
create policy profiles_admin_insert on public.profiles for insert to authenticated with check ((select auth.jwt())->'app_metadata'->>'role'='super_admin');
create policy profiles_admin_update on public.profiles for update to authenticated using ((select auth.jwt())->'app_metadata'->>'role'='super_admin') with check ((select auth.jwt())->'app_metadata'->>'role'='super_admin');
create policy profiles_admin_delete on public.profiles for delete to authenticated using ((select auth.jwt())->'app_metadata'->>'role'='super_admin');
drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated using (id=(select auth.uid()) or (select auth.jwt())->'app_metadata'->>'role'='super_admin');
