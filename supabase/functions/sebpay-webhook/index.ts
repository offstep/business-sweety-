Deno.serve((_req: Request) => new Response(JSON.stringify({
  error: "SebPay n'est plus disponible sur Sweety. Utilisez un moyen de paiement proposé par la boutique."
}), {
  status: 410,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
}));