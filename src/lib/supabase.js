import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Clé publique (anon / publishable) uniquement. La sécurité repose sur les politiques RLS.
export const configured = Boolean(url && key);

// PKCE : après la connexion Google, le retour contient ?code=… (avant le #), ce qui est compatible avec HashRouter.
export const sb = createClient(url || 'http://localhost:54321', key || 'missing-key', {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
});
