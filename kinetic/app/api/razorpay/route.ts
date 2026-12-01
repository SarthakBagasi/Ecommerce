import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient } from "@/utils/supabase/server";
import {
  convertUsdToInr,
  convertUsdToPaise,
  getUsdToInrRate,
} from "@/lib/currency";
import { priceCartItemsServer } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { cartItems } = body;

    let usdTotal = 0;
    try {
      const priced = await priceCartItemsServer(cartItems);
      usdTotal = priced.totalUsd;
    } catch (err: any) {
      return NextResponse.json(
        { error: err.message || "Invalid cart items" },
        { status: 400 }
      );
    }

    const exchangeRate = getUsdToInrRate();
    const inrAmount = convertUsdToInr(usdTotal, exchangeRate);
    const amountInPaise = convertUsdToPaise(usdTotal, exchangeRate);

    if (amountInPaise < 100) {
      return NextResponse.json(
        { error: "Order total is below minimum payable amount" },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID as string,
      key_secret: process.env.RAZORPAY_KEY_SECRET as string,
    });

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        usd_total: usdTotal.toFixed(2),
        inr_total: inrAmount.toFixed(2),
        exchange_rate: String(exchangeRate),
        user_id: user.id,
      },
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      usdAmount: usdTotal,
      inrAmount,
      exchangeRate,
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
