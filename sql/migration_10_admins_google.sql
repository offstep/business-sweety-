-- Migration 10 (recommandée) : un administrateur ne peut être ajouté que s'il s'est connecté avec Google.
-- Pourquoi : « Confirm email » est désactivé, donc n'importe qui peut créer un compte avec l'e-mail d'un autre ;
-- un compte Google, lui, a un e-mail vérifié par Google.
create or replace function public.admin_grant_admin(p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'Accès refusé'; end if;
  select u.id into v_id from auth.users u
   where lower(u.email) = lower(trim(p_email))
     and exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'google');
  if v_id is null then
    raise exception 'Aucun compte Google avec cet e-mail : la personne doit d''abord se connecter une fois avec Google sur la boutique.';
  end if;
  update profiles set role = 'admin' where id = v_id;
  if not found then raise exception 'Profil introuvable pour ce compte'; end if;
end $$;
revoke all on function public.admin_grant_admin(text) from public;
grant execute on function public.admin_grant_admin(text) to authenticated;
