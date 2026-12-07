import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const API = "https://newapi.sebpay.bj/api/v1";
function getAdmin() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Configuration Supabase serveur manquante.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
function getSebpay() {
  const publicKey = Deno.env.get("SEBPAY_PUBLIC_KEY");
  const secretKey = Deno.env.get("SEBPAY_SECRET_KEY");
  if (!publicKey || !secretKey) throw new Error("Clés SebPay absentes.");
  return { publicKey, secretKey };
}
function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function validSignature(raw: string, header: string, secret: string) {
  const parts = header.split(",");
  const timestamp = parts.find((x) => x.trim().startsWith("t="))?.trim().slice(2);
  const signatures = parts.filter((x) => x.trim().startsWith("v1=")).map((x) => x.trim().slice(3));
  if (!timestamp || signatures.length === 0 || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${raw}`)));
  return signatures.some((signature) => {
    if (expected.length !== signature.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    return diff === 0;
  });
}
async function readSession(identifier: string, keys: { publicKey: string; secretKey: string }) {
  const response = await fetch(`${API}/checkout/sessions/${encodeURIComponent(identifier)}`, {
    headers: { "X-Public-Key": keys.publicKey, "X-Secret-Key": keys.secretKey, "Accept": "application/json" },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.message || data?.error || "Lecture de session SebPay impossible.");
  return data;
}
async function applySessionStatus(admin: ReturnType<typeof getAdmin>, session: Record<string, any>) {
  const orderNumber = String(session.external_reference || session.metadata?.order_number || "");
  if (!orderNumber) throw new Error("Référence de commande absente.");
  const { data: order, error: readError } = await admin.from("orders")
    .select("id,order_number,total,payment_status").eq("order_number", orderNumber).maybeSingle();
  if (readError) throw readError;
  if (!order) throw new Error("Commande Sweety introuvable.");
  if (String(session.currency || "").toUpperCase() !== "XOF" || Number(session.amount) !== Number(order.total)) {
    throw new Error("Montant ou devise non conforme.");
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
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const raw = await req.text();
    const signature = req.headers.get("X-SebPay-Webhook-Signature") || "";
    const signingSecret = Deno.env.get("SEBPAY_WEBHOOK_SECRET") || "";
    if (!signingSecret || !(await validSignature(raw, signature, signingSecret))) {
      return new Response("Invalid signature", { status: 401 });
    }
    const event = JSON.parse(raw);
    const sessionId = String(event.checkout_session_id || "");
    if (!sessionId) return Response.json({ received: true, ignored: true });
    const session = await readSession(sessionId, getSebpay());
    await applySessionStatus(getAdmin(), session);
    return Response.json({ received: true });
  } catch (_error) {
    return Response.json({ received: false }, { status: 500 });
  }
});
