import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export type CheckoutCartItem = {
  id: string | number;
  name?: string;
  price?: string | number;
  quantity: number;
};

// Fallback catalog USD prices matching sync_supabase.mjs and /shop
const FALLBACK_PRODUCT_PRICES_USD: Record<string, number> = {
  "1": 199,
  "2": 79,
  "3": 45,
  "4": 59,
  "5": 149,
  "6": 89,
  "7": 89,
  "8": 119,
  "9": 39,
};

export type PricedOrderItem = {
  productId: string;
  quantity: number;
  unitPriceUsd: number;
};

export async function priceCartItemsServer(
  cartItems: CheckoutCartItem[]
): Promise<{ items: PricedOrderItem[]; totalUsd: number }> {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("Cart is empty");
  }

  const productIds = Array.from(
    new Set(cartItems.map((item) => String(item.id)))
  );

  const dbPrices: Record<string, number> = {};

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const supabaseAdmin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data: products, error } = await supabaseAdmin
      .from("products")
      .select("id, price")
      .in("id", productIds);

    if (!error && products) {
      for (const product of products) {
        const numericPrice = Number(product.price);
        if (Number.isFinite(numericPrice) && numericPrice > 0) {
          dbPrices[String(product.id)] = numericPrice;
        }
      }
    }
  }

  const pricedItems: PricedOrderItem[] = [];
  let totalUsd = 0;

  for (const item of cartItems) {
    const productId = String(item.id);
    const quantity = Number(item.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Invalid quantity for product ${productId}`);
    }

    const unitPriceUsd =
      dbPrices[productId] ?? FALLBACK_PRODUCT_PRICES_USD[productId];

    if (!Number.isFinite(unitPriceUsd) || unitPriceUsd <= 0) {
      throw new Error(`Unknown product or invalid price for ${productId}`);
    }

    pricedItems.push({
      productId,
      quantity,
      unitPriceUsd,
    });

    totalUsd += unitPriceUsd * quantity;
  }

  totalUsd = Math.round(totalUsd * 100) / 100;

  return { items: pricedItems, totalUsd };
}
