import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const ALLOWED_ORIGINS = new Set([
  "https://sweetybusiness.com",
  "https://www.sweetybusiness.com",
  "https://offstep.github.io",
]);
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const json = (body: unknown, status = 200, headers: Record<string,string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type":"application/json", ...headers } });

function getAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Configuration Supabase serveur manquante.");
  return createClient(url, key, { auth: { persistSession:false, autoRefreshToken:false } });
}
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  bytes.forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
}
async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2,"0")).join("");
}

function displayOptions(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  try { return JSON.stringify(value); } catch { return ""; }
}

async function notifyWhatsAppOrder(admin: ReturnType<typeof getAdmin>, orderNumber: string) {
  const accessToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");
  const recipient = Deno.env.get("WHATSAPP_ADMIN_TO") || "+22965532460";
  const templateName = Deno.env.get("WHATSAPP_ORDER_TEMPLATE") || "sweety_new_order";
  const language = Deno.env.get("WHATSAPP_TEMPLATE_LANGUAGE") || "fr";
  const apiVersion = Deno.env.get("WHATSAPP_API_VERSION") || "v27.0";

  if (!accessToken || !phoneNumberId) {
    console.warn("[whatsapp-order-notification] Not configured: missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID.");
    return;
  }

  const { data: order, error: orderError } = await admin.from("orders")
    .select("id,order_number,full_name,phone,city,district,subtotal,discount_total,shipping_fee,total,payment_status,payment_provider,created_at")
    .eq("order_number", orderNumber).single();
  if (orderError || !order) throw orderError || new Error("Commande introuvable pour notification.");

  const { data: items, error: itemsError } = await admin.from("order_items")
    .select("product_name,quantity,options,supplements,line_total")
    .eq("order_id", order.id);
  if (itemsError) throw itemsError;

  const itemSummary = (items || []).map((item: any) => {
    const options = displayOptions(item.options);
    const supplements = displayOptions(item.supplements);
    return `${item.quantity} × ${item.product_name}${options ? ` — ${options}` : ""}${supplements ? ` — suppléments: ${supplements}` : ""}`;
  }).join("\n").slice(0, 900) || "Articles non détaillés";

  const payment = [order.payment_provider, order.payment_status].filter(Boolean).join(" / ") || "Non précisé";
  const fields = [
    String(order.order_number || ""),
    String(order.full_name || "Client"),
    String(order.phone || "Non renseigné"),
    itemSummary,
    `${Number(order.total || 0).toLocaleString("fr-FR")} FCFA`,
    payment,
  ];

  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipient,
      type: "template",
      template: {
        name: templateName,
        language: { code: language },
        components: [{
          type: "body",
          parameters: fields.map((value) => ({ type: "text", text: value || "-" })),
        }],
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("[whatsapp-order-notification] Meta API error", response.status, JSON.stringify(result));
    throw new Error(`WhatsApp Cloud API error (${response.status}).`);
  }
  console.log("[whatsapp-order-notification] Sent", orderNumber, result?.messages?.[0]?.id || "accepted");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (!ALLOWED_ORIGINS.has(origin)) return json({ error:"Origine non autorisée." },403);
  const headers = cors(origin);
  if (req.method === "OPTIONS") return new Response("ok",{headers});
  if (req.method !== "POST") return json({error:"Méthode non autorisée."},405,headers);
  try {
    const body = await req.json();
    const action = body?.action;
    if (!["create_cod","create_cash_pickup","create_mtn_manual"].includes(action))
      return json({error:"Moyen de paiement indisponible."},410,headers);
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50)
      return json({error:"Panier invalide."},400,headers);

    const admin = getAdmin();
    const {data: created,error:createError} = await admin.rpc("create_order",{
      p:{customer:body.customer,zone_id:body.zone_id||null,items:body.items,code:String(body.code||"").trim().toUpperCase()}
    });
    if (createError) throw createError;
    const orderNumber = String(created?.order_number || "");
    if (!orderNumber) throw new Error("La commande n'a pas pu être créée.");

    if (action === "create_mtn_manual") {
      const token = randomToken();
      const tokenHash = await sha256(token);
      const {data: order,error:orderError} = await admin.from("orders")
        .select("id,order_number,total").eq("order_number",orderNumber).single();
      if (orderError) throw orderError;
      const amount = Number(order.total);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("Montant de commande invalide.");
      const {error:updateError} = await admin.from("orders").update({
        payment_status:"pending_verification",
        payment_provider:"mtn_momo_manual",
        payment_proof_token_hash:tokenHash,
      }).eq("id",order.id);
      if (updateError) throw updateError;
      try { await notifyWhatsAppOrder(admin, orderNumber); }
      catch (notificationError) { console.error("[whatsapp-order-notification] Failed without blocking checkout", notificationError); }
      return json({
        order_number:order.order_number,total:amount,payment_status:"pending_verification",
        payment_token:token,recipient_name:"Brigitte Ganon",
        recipient_number:"0156569639",provider:"MTN Mobile Money",currency:"XOF"
      },200,headers);
    }

    const paymentStatus = action === "create_cash_pickup" ? "cash_on_pickup" : "cash_on_delivery";
    const {error:statusError} = await admin.from("orders")
      .update({payment_status:paymentStatus}).eq("order_number",orderNumber);
    if (statusError) throw statusError;
    try { await notifyWhatsAppOrder(admin, orderNumber); }
    catch (notificationError) { console.error("[whatsapp-order-notification] Failed without blocking checkout", notificationError); }
    return json({order_number:orderNumber,total:Number(created.total),payment_status:paymentStatus},200,headers);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur lors de la création de la commande.";
    return json({error:message},400,headers);
  }
});
