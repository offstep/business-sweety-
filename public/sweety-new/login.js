import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const config = window.SWEETY_SUPABASE_CONFIG;
const $ = (selector) => document.querySelector(selector);
const title = $("#auth-title");
const intro = $("#auth-intro");
const tabs = $("#auth-tabs");
const form = $("#auth-form");
const emailInput = $("#auth-email");
const passwordInput = $("#auth-password");
const passwordLabel = $("#password-label");
const submit = $("#auth-submit");
const message = $("#auth-message");
const reset = $("#auth-reset");
const google = $("#auth-google");
const divider = $("#auth-divider");
const returnButton = $("#auth-return");
const logoutButton = $("#auth-logout");
const state = { mode: new URLSearchParams(location.search).has("recovery") ? "recovery" : "login", busy: false, user: null };

function notifyParent(session) {
  if (!session?.user || window.parent === window) return;
  window.parent.postMessage({ type: "sweety:auth-state", authenticated: true }, window.location.origin);
}
function say(text, error = false) {
  message.className = error ? "err" : "ok";
  message.textContent = text;
}
function busy(value) {
  state.busy = value;
  [emailInput, passwordInput, submit, reset, google].forEach((element) => {
    if (element) element.disabled = value;
  });
  submit.textContent = value ? "Veuillez patienter…" : state.mode === "signup" ? "Créer mon compte" : state.mode === "recovery" ? "Enregistrer le mot de passe" : "Se connecter";
}
function render() {
  const loggedIn = Boolean(state.user);
  const recovery = state.mode === "recovery";
  const signup = state.mode === "signup";
  title.textContent = loggedIn ? "Bienvenue chez Sweety" : recovery ? "Nouveau mot de passe" : signup ? "Créer mon compte" : "Content de te revoir";
  intro.textContent = loggedIn ? "Ton espace client est prêt." : recovery ? "Choisis un nouveau mot de passe." : signup ? "Crée ton espace client en quelques instants." : "Connecte-toi pour retrouver ton espace client.";
  tabs.hidden = loggedIn || recovery;
  form.hidden = loggedIn;
  reset.hidden = loggedIn || recovery || signup;
  google.hidden = loggedIn || recovery || signup;
  divider.hidden = loggedIn || recovery || signup;
  returnButton.hidden = !loggedIn;
  logoutButton.hidden = !loggedIn;
  if (loggedIn) {
    say("Connecté avec " + (state.user.email || "ton compte") + ".");
    form.hidden = true;
  }
  passwordLabel.textContent = recovery ? "Nouveau mot de passe" : "Mot de passe";
  passwordInput.autocomplete = recovery || signup ? "new-password" : "current-password";
  submit.textContent = state.busy ? "Veuillez patienter…" : recovery ? "Enregistrer le mot de passe" : signup ? "Créer mon compte" : "Se connecter";
  $("#tab-login").classList.toggle("active", !signup);
  $("#tab-signup").classList.toggle("active", signup);
}
if (!config?.url || !config?.publishableKey) {
  say("La configuration de connexion est indisponible. Réessaie plus tard.", true);
  form.hidden = true;
  tabs.hidden = true;
  google.hidden = true;
  reset.hidden = true;
} else {
  const supabase = createClient(config.url, config.publishableKey, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  const { data } = await supabase.auth.getSession();
  state.user = data.session?.user || null;
  if (state.mode !== "recovery") notifyParent(data.session);
  supabase.auth.onAuthStateChange((event, session) => {
    state.user = session?.user || null;
    if (event === "PASSWORD_RECOVERY") state.mode = "recovery";
    if (event === "SIGNED_IN") notifyParent(session);
    render();
  });
  render();

  $("#tab-login").addEventListener("click", () => { state.mode = "login"; say(""); render(); });
  $("#tab-signup").addEventListener("click", () => { state.mode = "signup"; say(""); render(); });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (!email || !password) return;
    if (password.length < 8) { say("Le mot de passe doit contenir au moins 8 caractères.", true); return; }
    busy(true);
    say("");
    try {
      if (state.mode === "signup") {
        const { data: result, error } = await supabase.auth.signUp({
          email, password, options: { emailRedirectTo: location.href.split("?")[0] },
        });
        if (error) throw error;
        state.user = result.session?.user || null;
        notifyParent(result.session);
        say(result.session ? "Compte créé. Tu es connecté." : "Compte créé. Vérifie ta boîte e-mail pour confirmer ton adresse.");
      } else if (state.mode === "recovery") {
        const { data: result, error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        state.user = result.user || state.user;
        state.mode = "login";
        say("Ton mot de passe a été mis à jour.");
      } else {
        const { data: result, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        state.user = result.user || result.session?.user || null;
        notifyParent(result.session);
        say("Connexion réussie.");
      }
    } catch (error) {
      say(error?.message || "Une erreur est survenue. Réessaie.", true);
    } finally {
      busy(false);
      render();
    }
  });
  reset.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    if (!email) { say("Saisis ton adresse e-mail pour recevoir le lien de réinitialisation.", true); return; }
    busy(true);
    say("");
    try {
      const redirectTo = location.href.split("?")[0] + "?recovery=1";
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw error;
      say("Si cette adresse correspond à un compte, un lien de réinitialisation vient d’être envoyé.");
    } catch (error) {
      say(error?.message || "Envoi du lien impossible.", true);
    } finally { busy(false); }
  });
  google.addEventListener("click", async () => {
    busy(true);
    say("");
    try {
      const { data: result, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.href.split("?")[0], skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (!result?.url) throw new Error("La redirection Google n’a pas été fournie par Supabase.");
      window.top.location.assign(result.url);
    } catch (error) {
      say(error?.message || "Connexion Google indisponible.", true);
      busy(false);
    }
  });
  logoutButton.addEventListener("click", async () => { busy(true); try { const { error } = await supabase.auth.signOut(); if (error) throw error; state.user = null; say("Tu es déconnecté."); } catch (error) { say(error?.message || "Déconnexion impossible.", true); } finally { busy(false); render(); } });
  returnButton.addEventListener("click", () => { location.href = "index.html?account=1"; });
}
