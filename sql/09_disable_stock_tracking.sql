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

  v_updated := replace(
    v_definition,
    'if prod.stock < v_qty then raise exception ''Stock insuffisant pour %'', prod.name; end if;',
    ''
  );

  v_updated := replace(
    v_updated,
    'update products set stock = stock - v_qty where id = prod.id;',
    ''
  );

  if v_updated = v_definition then
    raise exception 'Migration interrompue : les instructions de stock attendues sont absentes de public.create_order(jsonb). Vérification manuelle nécessaire.';
  end if;

  execute v_updated;
end
$$;
