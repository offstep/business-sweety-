import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const API = "https://newapi.sebpay.bj/api/v1";
const SHOP_ORIGIN = "https://offstep.github.io";
const SHOP_RETURN = "https://offstep.github.io/business-sweety-/storefront.html";
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

function getAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Configuration Supabase serveur manquante.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
function getSebpay() {
  const publicKey = Deno.env.get("SEBPAY_PUBLIC_KEY");
  const secretKey = Deno.env.get("SEBPAY_SECRET_KEY");
  if (!publicKey || !secretKey) throw new Error("SebPay n'est pas encore configuré. Ajoutez les clés API du compte marchand dans les secrets Supabase.");
  return { publicKey, secretKey };
}
async function readSession(identifier: string, keys: { publicKey: string; secretKey: string }) {
  const response = await fetch(`${API}/checkout/sessions/${encodeURIComponent(identifier)}`, {
    headers: { "X-Public-Key": keys.publicKey, "X-Secret-Key": keys.secretKey, "Accept": "application/json" },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.message || data?.error || "Impossible de vérifier la session SebPay.");
  return data;
}
async function applySessionStatus(admin: ReturnType<typeof getAdmin>, session: Record<string, any>) {
  const orderNumber = String(session.external_reference || session.metadata?.order_number || "");
  if (!orderNumber) throw new Error("Référence de commande absente de la session SebPay.");
  const { data: order, error: readError } = await admin.from("orders")
    .select("id,order_number,total,payment_status").eq("order_number", orderNumber).maybeSingle();
  if (readError) throw readError;
  if (!order) throw new Error("Commande Sweety introuvable pour cette session.");
  if (String(session.currency || "").toUpperCase() !== "XOF" || Number(session.amount) !== Number(order.total)) {
    throw new Error("Le montant ou la devise de la session ne correspond pas à la commande.");
  }
  let paymentStatus = "pending";
  if (session.transaction_status === "approved") paymentStatus = "paid";
  else if (session.status === "expired") paymentStatus = "failed";
  if (order.payment_status !== "paid" || paymentStatus === "paid") {
    const orderUpdate: Record<string, unknown> = { payment_status: paymentStatus };
    if (paymentStatus === "paid") {
      // SebPay fees are absorbed by Sweety: the customer still pays only order.total.
      // This is an estimate based on the merchant rate supplied by the owner (4.7%).
      const fee = Math.round(Number(order.total) * 0.047);
      orderUpdate.payment_provider = "sebpay";
      orderUpdate.payment_fee_rate = 0.047;
      orderUpdate.payment_fee_amount = fee;
      orderUpdate.payment_net_amount = Math.max(0, Number(order.total) - fee);
    }
    const { error } = await admin.from("orders").update(orderUpdate).eq("id", order.id);
    if (error) throw error;
  }
  return { order_number: order.order_number, total: Number(order.total), payment_status: order.payment_status === "paid" ? "paid" : paymentStatus, session_status: session.status };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (origin !== SHOP_ORIGIN) return json({ error: "Origine non autorisée." }, 403);
  const headers = cors(origin || SHOP_ORIGIN);
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Méthode non autorisée." }, 405, headers);

  try {
    const body = await req.json();
    const action = body?.action;
    const admin = getAdmin();
    const keys = getSebpay();

    if (action === "verify") {
      const identifier = String(body.checkout_session_id || body.external_reference || "").trim();
      if (!identifier || identifier.length > 255) return json({ error: "Référence de paiement invalide." }, 400, headers);
      const session = await readSession(identifier, keys);
      const result = await applySessionStatus(admin, session);
      return json(result, 200, headers);
    }

    if (action !== "create") return json({ error: "Action inconnue." }, 400, headers);
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50) {
      return json({ error: "Panier invalide." }, 400, headers);
    }

    // Le prix, les promotions, les suppléments et la livraison sont recalculés
    // par la fonction SQL create_order : aucune somme envoyée par le navigateur n'est utilisée.
    const { data: created, error: createError } = await admin.rpc("create_order", {
      p: {
        customer: body.customer,
        zone_id: body.zone_id || null,
        items: body.items,
      },
    });
    if (createError) throw createError;
    const orderNumber = String(created?.order_number || "");
    const amount = Number(created?.total);
    if (!orderNumber || !Number.isFinite(amount) || amount <= 0) throw new Error("La commande n'a pas pu être calculée.");

    const redirectUrl = `${SHOP_RETURN}?payment_return=1&order_number=${encodeURIComponent(orderNumber)}`;
    const cancelUrl = `${SHOP_RETURN}?payment_cancel=1&order_number=${encodeURIComponent(orderNumber)}`;
    const payload = {
      amount,
      currency: "XOF",
      redirect_url: redirectUrl,
      cancel_url: cancelUrl,
      callback_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/sebpay-webhook`,
      external_reference: orderNumber,
      description: `Commande Sweety ${orderNumber}`,
      customer_name: String(body.customer?.name || "").slice(0, 120),
      customer_email: String(body.customer_email || "").slice(0, 254),
      customer_phone: String(body.customer_phone || body.customer?.phone || "").slice(0, 32),
      metadata: { order_number: orderNumber, shop: "Sweety Store" },
    };
    const response = await fetch(`${API}/checkout/sessions`, {
      method: "POST",
      headers: { "X-Public-Key": keys.publicKey, "X-Secret-Key": keys.secretKey, "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload),
    });
    const session = await response.json().catch(() => ({}));
    if (!response.ok || !session.checkout_url) {
      throw new Error(session?.message || session?.error || "SebPay n'a pas pu créer la session de paiement.");
    }

    // La commande existe déjà côté serveur. Son statut devient pending dès
    // qu'une session de paiement valide a été créée.
    const { error: updateError } = await admin.from("orders")
      .update({ payment_status: "pending" }).eq("order_number", orderNumber);
    if (updateError) throw updateError;

    return json({ checkout_url: session.checkout_url, order_number: orderNumber, total: amount, currency: "XOF" }, 200, headers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur de paiement.";
    const status = message.includes("pas encore configuré") ? 503 : 400;
    return json({ error: message }, status, headers);
  }
});
