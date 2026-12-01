import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@/utils/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { priceCartItemsServer } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    // 1. Verify authenticated user before processing payment
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      cartItems,
    } = body;

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }

    // 2. Verify the Razorpay signature
    const generated_signature = crypto
      .createHmac("sha256", secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      require('fs').appendFileSync('verify_debug.log', `Signature mismatch!\nGenerated: ${generated_signature}\nReceived: ${razorpay_signature}\n`);
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    require('fs').appendFileSync('verify_debug.log', `Signature matched!\n`);

    // 3. Recompute authoritative USD order totals from catalog/DB
    let pricedItems;
    let authoritativeUsdTotal;
    try {
      const priced = await priceCartItemsServer(cartItems);
      pricedItems = priced.items;
      authoritativeUsdTotal = priced.totalUsd;
    } catch (err: any) {
      return NextResponse.json(
        { error: err.message || "Invalid order items" },
        { status: 400 }
      );
    }

    // 4. Initialize Admin client to bypass RLS
    const supabaseAdmin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 5. Store the order in the orders table using admin client (total_amount stored in USD to match order_items & account view)
    const { data: orderData, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: user.id,
        razorpay_order_id,
        razorpay_payment_id,
        total_amount: authoritativeUsdTotal,
        status: 'paid'
      })
      .select('id')
      .single();

    if (orderError) {
      require('fs').appendFileSync('verify_debug.log', `Order insert error: ${JSON.stringify(orderError)}\n`);
      console.error("Order insertion error:", orderError);
      return NextResponse.json({ error: "Failed to save order record", details: orderError }, { status: 500 });
    }

    require('fs').appendFileSync('verify_debug.log', `Order inserted! ID: ${orderData.id}\n`);

    // 6. Store the order items with server-verified USD unit prices
    const orderItemsToInsert = pricedItems.map((item) => ({
      order_id: orderData.id,
      product_id: item.productId,
      quantity: item.quantity,
      price_at_purchase: item.unitPriceUsd,
    }));

    const { error: itemsError } = await supabaseAdmin
      .from('order_items')
      .insert(orderItemsToInsert);

    if (itemsError) {
      require('fs').appendFileSync('verify_debug.log', `Items insert error: ${JSON.stringify(itemsError)}\n`);
      console.error("Order items insertion error:", itemsError);
      return NextResponse.json({ error: "Failed to save order items", details: itemsError }, { status: 500 });
    }

    require('fs').appendFileSync('verify_debug.log', `Verification successful!\n`);
    return NextResponse.json({ success: true, orderId: orderData.id });
    
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to verify payment" },
      { status: 500 }
    );
  }
}
