import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const ALLOWED_ORIGINS = new Set(["https://sweetybusiness.com","https://www.sweetybusiness.com","https://offstep.github.io"]);
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin":origin,
  "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Vary":"Origin"
});
const json = (body:unknown,status=200,headers:Record<string,string>={}) =>
  new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json",...headers}});
function adminClient(){
  const url=Deno.env.get("SUPABASE_URL"),key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)throw new Error("Configuration Supabase serveur manquante.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
async function hash(value:string){
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
async function requireAdmin(req:Request,db:ReturnType<typeof adminClient>){
  const auth=req.headers.get("authorization")||"";
  const token=auth.startsWith("Bearer ")?auth.slice(7):"";
  if(!token)throw new Error("Connexion administrateur requise.");
  const {data,error}=await db.auth.getUser(token);
  if(error||!data.user)throw new Error("Session invalide.");
  const {data:profile,error:profileError}=await db.from("profiles").select("role").eq("id",data.user.id).single();
  if(profileError||profile?.role!=="admin")throw new Error("Accès réservé à l’administration.");
  return data.user.id;
}
Deno.serve(async(req:Request)=>{
  const origin=req.headers.get("origin")||"";
  if(!ALLOWED_ORIGINS.has(origin))return json({error:"Origine non autorisée."},403);
  const headers=cors(origin);
  if(req.method==="OPTIONS")return new Response("ok",{headers});
  if(req.method!=="POST")return json({error:"Méthode non autorisée."},405,headers);
  const db=adminClient();
  try{
    const contentType=req.headers.get("content-type")||"";
    if(contentType.includes("multipart/form-data")){
      const form=await req.formData();
      const orderNumber=String(form.get("order_number")||"").trim();
      const paymentToken=String(form.get("payment_token")||"").trim();
      const transactionRef=String(form.get("transaction_ref")||"").trim().slice(0,120);
      const proof=form.get("proof");
      if(!orderNumber||!paymentToken||paymentToken.length<30) return json({error:"Commande ou jeton de preuve invalide."},400,headers);
      if(!(proof instanceof File)&&!transactionRef)return json({error:"Ajoutez une capture ou une référence de transaction."},400,headers);
      if(proof instanceof File&&(proof.size<1||proof.size>5*1024*1024||!["image/jpeg","image/png","image/webp"].includes(proof.type)))
        return json({error:"Image invalide. Formats acceptés : JPG, PNG ou WEBP (5 Mo maximum)."},400,headers);
      const {data:order,error:orderError}=await db.from("orders")
        .select("id,order_number,total,payment_status,payment_proof_token_hash")
        .eq("order_number",orderNumber).maybeSingle();
      if(orderError)throw orderError;
      if(!order||!order.payment_proof_token_hash||await hash(paymentToken)!==order.payment_proof_token_hash)
        return json({error:"Impossible de retrouver cette commande. Vérifiez le lien de paiement."},404,headers);
      if(order.payment_status==="paid")return json({error:"Cette commande est déjà payée."},409,headers);
      if(!["pending_verification","failed"].includes(order.payment_status))
        return json({error:"Cette commande n’attend pas de preuve MTN."},409,headers);
      const {data:last}=await db.from("payments").select("id,status")
        .eq("order_id",order.id).eq("provider","mtn_momo_manual")
        .order("created_at",{ascending:false}).limit(1).maybeSingle();
      if(last?.status==="pending")return json({error:"Une preuve est déjà en attente de vérification."},409,headers);
      let proofPath:string|null=null;
      if(proof instanceof File){
        const ext=proof.type==="image/jpeg"?"jpg":proof.type==="image/png"?"png":"webp";
        proofPath=order.id+"/"+crypto.randomUUID()+"."+ext;
        const {error:uploadError}=await db.storage.from("payment-proofs").upload(proofPath,proof,{contentType:proof.type,upsert:false});
        if(uploadError)throw uploadError;
      }
      const {error:insertError}=await db.from("payments").insert({
        order_id:order.id,provider:"mtn_momo_manual",provider_ref:transactionRef||null,
        amount:Number(order.total),status:"pending",proof_path:proofPath,
        raw:{channel:"manual_mtn_momo",submitted_at:new Date().toISOString()}
      });
      if(insertError){if(proofPath)await db.storage.from("payment-proofs").remove([proofPath]);throw insertError;}
      const {error:updateError}=await db.from("orders").update({payment_status:"pending_verification",payment_provider:"mtn_momo_manual"}).eq("id",order.id);
      if(updateError)throw updateError;
      return json({ok:true,payment_status:"pending_verification"},200,headers);
    }

    const body=await req.json();
    const action=body?.action;
    if(action==="admin_list"){
      await requireAdmin(req,db);
      const {data,error}=await db.from("payments")
        .select("id,order_id,provider,provider_ref,amount,status,created_at,proof_path,admin_note,orders(order_number,full_name,phone,total,created_at)")
        .eq("provider","mtn_momo_manual").order("created_at",{ascending:false}).limit(100);
      if(error)throw error;
      const rows=await Promise.all((data||[]).map(async(row)=>{
        let proof_url=null;
        if(row.proof_path){
          const {data:signed}=await db.storage.from("payment-proofs").createSignedUrl(row.proof_path,300);
          proof_url=signed?.signedUrl||null;
        }
        return {...row,proof_url};
      }));
      return json({payments:rows},200,headers);
    }
    if(action==="admin_review"){
      await requireAdmin(req,db);
      const paymentId=String(body.payment_id||"");
      const decision=body.decision;
      const note=String(body.note||"").slice(0,500);
      if(!paymentId||!["approve","reject"].includes(decision))return json({error:"Décision invalide."},400,headers);
      const {data:payment,error:readError}=await db.from("payments").select("id,order_id,status,provider")
        .eq("id",paymentId).eq("provider","mtn_momo_manual").single();
      if(readError)throw readError;
      if(payment.status!=="pending")return json({error:"Cette preuve a déjà été traitée."},409,headers);
      const nextPayment=decision==="approve"?"succeeded":"failed";
      const nextOrder=decision==="approve"?"paid":"failed";
      const {data:updatedOrder,error:orderError}=await db.from("orders").update({payment_status:nextOrder})
        .eq("id",payment.order_id).eq("payment_status","pending_verification").select("id").maybeSingle();
      if(orderError)throw orderError;
      if(!updatedOrder)return json({error:"La commande n’est plus en attente de vérification."},409,headers);
      const {data:updatedPayment,error:updateError}=await db.from("payments").update({
        status:nextPayment,verified_at:new Date().toISOString(),admin_note:note||null
      }).eq("id",payment.id).eq("status","pending").select("id").maybeSingle();
      if(updateError||!updatedPayment){
        await db.from("orders").update({payment_status:"pending_verification"}).eq("id",payment.order_id).eq("payment_status",nextOrder);
        if(updateError)throw updateError;
        return json({error:"Cette preuve a déjà été traitée."},409,headers);
      }
      return json({ok:true,status:nextPayment},200,headers);
    }
    return json({error:"Action inconnue."},400,headers);
  }catch(error){
    const message=error instanceof Error?error.message:"Erreur de traitement de la preuve.";
    const status=/administrateur|Session invalide/i.test(message)?403:400;
    return json({error:message},status,headers);
  }
});
