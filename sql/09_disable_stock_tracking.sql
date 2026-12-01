-- Désactive le suivi de stock dans la création des commandes.
-- À exécuter dans Supabase SQL Editor après le déploiement du code.
-- Aucun stock existant n'est modifié : la fonction ne vérifie plus et ne décrémente plus products.stock.

do $$
declare
  v_definition text;
  v_updated text;
begin
  select pg_get_functiondef('public.create_order(jsonb)'::regprocedure)
    into v_definition;

  v_updated := regexp_replace(
    v_definition,
    'if prod\.stock\s*<\s*v_qty then raise exception ''Stock insuffisant pour %'', prod\.name; end if;',
    '',
    'i'
  );
  v_updated := regexp_replace(
    v_updated,
    'update products set stock\s*=\s*stock\s*-\s*v_qty where id\s*=\s*prod\.id;',
    '',
    'i'
  );

  if v_updated = v_definition
     or v_updated ~* 'prod\.stock\s*<\s*v_qty'
     or v_updated ~* 'update products set stock\s*=\s*stock\s*-\s*v_qty' then
    raise exception 'Migration interrompue : les instructions de stock attendues ne correspondent pas à public.create_order(jsonb). Aucune modification appliquée.';
  end if;

  execute v_updated;
end
$$;
