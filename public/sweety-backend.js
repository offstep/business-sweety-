// Sweety Business — adaptateur du nouveau storefront vers le backend Supabase existant.
// Client public uniquement : aucune clé service_role ne doit être ajoutée à ce fichier.
const SUPABASE_JS_VERSION = "2.45.4";

export async function createSweetyBackend(config = window.SWEETY_SUPABASE_CONFIG) {
  if (!config?.url || !config?.publishableKey) {
    throw new Error("Configuration publique Supabase manquante.");
  }
  const { createClient } = await import(`https://esm.sh/@supabase/supabase-js@${SUPABASE_JS_VERSION}`);
  const sb = createClient(config.url, config.publishableKey, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });

  let storeCache = null;
  async function loadStoreData() {
    const [products, categories, images, optionTypes, optionValues, zones, settings, supplements, promotions, promotionProducts, availability, supplementOptions, visuals] = await Promise.all([
      sb.from("products").select("id,category_id,name,description,price,stock,cover_image_url,is_active,is_popular,created_at").eq("is_active", true).order("created_at", { ascending: false }),
      sb.from("categories").select("id,name,position").eq("is_active", true).order("position"),
      sb.from("product_images").select("id,product_id,url,alt,position").order("position"),
      sb.from("option_types").select("id,product_id,name,kind,position").order("position"),
      sb.from("option_values").select("id,option_type_id,label,color_hex,image_id,image_ids,is_available,position").eq("is_available", true).order("position"),
      sb.from("delivery_zones").select("id,name,fee,is_pickup,is_active").eq("is_active", true).order("name"),
      sb.from("settings").select("shop_name,currency,phone,address,pickup_address,delivery_estimate").eq("id", 1).maybeSingle(),
      sb.from("supplements").select("id,product_id,name,description,price,image_url,is_required,is_active").eq("is_active", true),
      sb.from("promotions").select("id,name,type,threshold_kind,threshold,discount_percent,applies_to_all,starts_at,ends_at,is_active").eq("is_active", true),
      sb.from("promotion_products").select("promotion_id,product_id"),
      sb.from("product_variant_size_availability").select("product_id,color_value_id,size_value_id,is_available"),
      sb.from("supplement_option_types").select("id,supplement_id,name,values"),
      sb.from("storefront_visuals").select("config").eq("id", "home").maybeSingle(),
    ]);
    for (const result of [products,categories,images,optionTypes,optionValues,zones,settings,supplements,promotions,promotionProducts,availability,supplementOptions]) {
      if (result.error) throw result.error;
    }
    const categoryById = new Map((categories.data || []).map((c) => [c.id, c]));
    const imagesByProduct = groupBy(images.data || [], "product_id");
    const typesByProduct = groupBy(optionTypes.data || [], "product_id");
    const valuesByType = groupBy(optionValues.data || [], "option_type_id");
    const optionsBySupplement = groupBy(supplementOptions.data || [], "supplement_id");
    const supplementsByProduct = groupBy((supplements.data || []).map((s) => ({ ...s, optionTypes: optionsBySupplement.get(s.id) || [] })), "product_id");

    const catalog = (products.data || []).map((product) => {
      const category = categoryById.get(product.category_id);
      const types = typesByProduct.get(product.id) || [];
      const productAvailability = (availability.data || []).filter((row) => row.product_id === product.id);
      const sizeType = types.find((type) => /pointure|taille|size/.test(type.name.toLocaleLowerCase("fr")));
      const variants = [];
      let sizes = [];
      const optionContract = [];
      for (const type of types) {
        const values = valuesByType.get(type.id) || [];
        const normalizedName = type.name.toLocaleLowerCase("fr");
        if (/pointure|taille|size/.test(normalizedName)) {
          sizes = values.map((value) => ({ id: value.id, label: value.label }));
          optionContract.push({ id: type.id, name: type.name, kind: "size", values });
        } else if (/couleur|color/.test(normalizedName) || type.kind === "color") {
          for (const value of values) {
            const matchingAvailability = productAvailability.filter((row) => row.color_value_id === value.id);
            const availableSizeIds = matchingAvailability.length
              ? matchingAvailability.filter((row) => row.is_available).map((row) => row.size_value_id)
              : null;
            const variantSizes = sizeType
              ? (valuesByType.get(sizeType.id) || []).filter((size) => size.is_available !== false && (!availableSizeIds || availableSizeIds.includes(size.id))).map((size) => String(size.label))
              : [];
            const image = (imagesByProduct.get(product.id) || []).find((item) => item.id === value.image_id)
              || (imagesByProduct.get(product.id) || []).find((item) => (value.image_ids || []).includes(item.id));
            variants.push({
              id: value.id, valueId: value.id, name: value.label, n: product.name + " " + value.label,
              c: [value.color_hex || "#c9c4ba", "#3f574d", "#f3ead9"],
              bg: [value.color_hex || "#c9c4ba", "#3f574d"],
              img: image?.url || product.cover_image_url || "",
              sizes: availableSizeIds ? variantSizes : null,
              cat: category?.name || "Sneakers",
            });
          }
          optionContract.push({ id: type.id, name: type.name, kind: "color", values });
        } else {
          optionContract.push({ id: type.id, name: type.name, kind: "choice", values });
        }
      }
      if (!variants.length) {
        variants.push({
          id: "default", valueId: null, name: "Standard", n: product.name,
          c: ["#c9c4ba", "#3f574d", "#f3ead9"], bg: ["#c9c4ba", "#3f574d"],
          img: product.cover_image_url || "", sizes: sizes.map((value) => String(value.label)), cat: category?.name || "Sneakers",
        });
      }
      const cover = product.cover_image_url || (imagesByProduct.get(product.id) || [])[0]?.url || "";
      return {
        id: product.id, n: product.name, k: category?.name || "Produit",
        cat: category?.name || "Sneakers", p: Number(product.price), d: product.description || "",
        stock: Number(product.stock || 0), old: null, v: variants, sizes, optionContract,
        images: (imagesByProduct.get(product.id) || []).map((image) => image.url).filter(Boolean),
        supplements: supplementsByProduct.get(product.id) || [], img: cover,
        isPopular: Boolean(product.is_popular),
      };
    });
    const now = Date.now();
    const activePromotions = (promotions.data || []).filter((promotion) =>
      (!promotion.starts_at || new Date(promotion.starts_at).getTime() <= now)
      && (!promotion.ends_at || new Date(promotion.ends_at).getTime() >= now)
    );
    storeCache = {
      // La vitrine reste facultative : une erreur ici ne bloque pas le catalogue.
      visuals: visuals.data?.config || {},
      products: catalog,
      categories: categories.data || [],
      zones: zones.data || [],
      settings: settings.data || {},
      promotions: activePromotions,
      promotionProducts: promotionProducts.data || [],
      availability: availability.data || [],
    };
    return storeCache;
  }

  function buildOrderItems(cartLines) {
    if (!storeCache) throw new Error("Le catalogue n'a pas encore été chargé.");
    if (!Array.isArray(cartLines) || !cartLines.length) throw new Error("Le panier est vide.");
    return cartLines.map((line) => {
      const product = storeCache.products.find((item) => item.id === line.id);
      if (!product) throw new Error("Un produit du panier n'est plus disponible.");
      const variant = product.v[line.vi] || product.v[0];
      const options = {};
      for (const option of product.optionContract) {
        if (option.kind === "size") {
          const selected = option.values.find((value) => String(value.label) === String(line.size));
          if (!selected) throw new Error("Choisis une pointure disponible pour " + product.n + ".");
          if (Array.isArray(variant.sizes) && !variant.sizes.includes(String(selected.label))) {
            throw new Error("Cette pointure n'est pas disponible dans cette couleur pour " + product.n + ".");
          }
          options[option.name] = selected.label;
        } else if (option.kind === "color") {
          const selected = option.values.find((value) => value.id === variant.valueId);
          if (!selected) throw new Error("Choisis une couleur disponible pour " + product.n + ".");
          options[option.name] = selected.label;
        } else {
          const selected = option.values.find((value) => String(value.label) === String((line.opts || {})[option.name]));
          if (!selected) throw new Error("Choisis « " + option.name + " » pour " + product.n + ".");
          options[option.name] = selected.label;
        }
      }
      const chosen = line.sups || [];
      for (const supplement of product.supplements || []) {
        if (supplement.is_required && !chosen.some((item) => item.id === supplement.id)) {
          throw new Error("« " + supplement.name + " » est obligatoire pour " + product.n + ".");
        }
      }
      return { product_id: product.id, qty: line.q, options, supplements: chosen.map((item) => ({ id: item.id, options: item.options })) };
    });
  }

  function getShippingEligibility(cartLines) {
    if (!storeCache) throw new Error("Le catalogue n'a pas encore été chargé.");
    const lines = (cartLines || []).map((line) => ({
      productId: line.id,
      qty: Number(line.q || 0),
      amount: Number(storeCache.products.find((product) => product.id === line.id)?.p || 0) * Number(line.q || 0),
    }));
    const activeFreeShipping = (storeCache.promotions || []).filter((promotion) => promotion.type === "free_shipping");
    for (const promotion of activeFreeShipping) {
      const eligible = lines.filter((line) => promotion.applies_to_all
        || storeCache.promotionProducts.some((link) => link.promotion_id === promotion.id && link.product_id === line.productId));
      const metric = promotion.threshold_kind === "quantity"
        ? eligible.reduce((sum, line) => sum + line.qty, 0)
        : eligible.reduce((sum, line) => sum + line.amount, 0);
      if (metric >= Number(promotion.threshold || 0)) return { eligible: true, promotion };
    }
    return { eligible: false, promotion: null };
  }

  function getShippingQuote(zoneId, cartLines) {
    if (!storeCache) throw new Error("Le catalogue n'a pas encore été chargé.");
    const zone = storeCache.zones.find((item) => item.id === zoneId && item.is_active !== false);
    if (!zone) throw new Error("Cette zone n'est plus disponible.");
    const freeShipping = !zone.is_pickup && getShippingEligibility(cartLines).eligible;
    return { zone, fee: freeShipping ? 0 : Number(zone.fee || 0), freeShipping };
  }

  async function createOrder({ customer, zoneId, items, paymentMethod, proofFile, transactionRef, code }) {
    const orderItems = buildOrderItems(items);
    const zone = (await sb.from("delivery_zones").select("id,is_pickup,is_active").eq("id", zoneId).eq("is_active", true).maybeSingle());
    if (zone.error) throw zone.error;
    if (!zone.data) throw new Error("Cette zone n'est plus disponible.");
    const action = paymentMethod === "mtn"
      ? "create_mtn_manual"
      : zone.data.is_pickup ? "create_cash_pickup" : "create_cod";
    const { data, error } = await sb.functions.invoke("orders-create", {
      body: { action, customer, zone_id: zoneId, items: orderItems, code: String(code || "").trim().toUpperCase() },
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    if (paymentMethod === "mtn") {
      if (!data?.order_number || !data?.payment_token) throw new Error("Réponse de paiement MTN incomplète.");
      if (!proofFile && !String(transactionRef || "").trim()) {
        return { ...data, proofRequired: true };
      }
      await submitMtnProof({
        orderNumber: data.order_number, paymentToken: data.payment_token,
        proofFile, transactionRef,
      });
    }
    return data;
  }

  async function submitMtnProof({ orderNumber, paymentToken, proofFile, transactionRef }) {
    const form = new FormData();
    form.append("order_number", orderNumber);
    form.append("payment_token", paymentToken);
    if (transactionRef) form.append("transaction_ref", transactionRef);
    if (proofFile) form.append("proof", proofFile, proofFile.name || "preuve.jpg");
    const { data, error } = await sb.functions.invoke("mtn-payment-proof", { body: form });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  }

  async function getCustomerProfile(userId) {
    if (!userId) throw new Error("Session client introuvable.");
    const { data, error } = await sb.from("customer_profiles")
      .select("user_id,name,phone,city,district,address,landmark")
      .eq("user_id", userId).maybeSingle();
    if (error) throw error;
    return data;
  }

  async function saveCustomerProfile(userId, profile) {
    if (!userId) throw new Error("Session client introuvable.");
    const payload = {
      user_id: userId,
      name: String(profile.name || "").trim(),
      phone: String(profile.phone || "").trim(),
      city: String(profile.city || "").trim(),
      district: String(profile.district || "").trim(),
      address: String(profile.address || "").trim(),
      landmark: String(profile.landmark || "").trim(),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await sb.from("customer_profiles")
      .upsert(payload, { onConflict: "user_id" })
      .select("user_id,name,phone,city,district,address,landmark")
      .single();
    if (error) throw error;
    return data;
  }

  return { sb, loadStoreData, buildOrderItems, getShippingEligibility, getShippingQuote, createOrder, submitMtnProof, getCustomerProfile, saveCustomerProfile };
}

function groupBy(rows, key) {
  const map = new Map();
  for (const row of rows) {
    const list = map.get(row[key]) || [];
    list.push(row);
    map.set(row[key], list);
  }
  return map;
}
