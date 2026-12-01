"use client";

import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  convertUsdToInr,
  formatInr,
  formatUsd,
  getUsdToInrRate,
} from "@/lib/currency";

export default function CheckoutPage() {
  const { cartItems, getCartTotal, clearCart, user, authLoading } = useCart();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const usdTotal = getCartTotal();
  const exchangeRate = getUsdToInrRate();
  const inrTotal = convertUsdToInr(usdTotal, exchangeRate);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/checkout");
    }
  }, [authLoading, user, router]);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const { data: { user: activeUser } } = await supabase.auth.getUser();
      if (!activeUser) {
        router.replace("/login?next=/checkout");
        return;
      }

      if (usdTotal <= 0) {
        alert("Cart is empty.");
        setLoading(false);
        return;
      }
      
      // Step 1: Create INR Order server-side from cart items
      const response = await fetch("/api/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cartItems }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login?next=/checkout");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong during order creation.");
      }

      const { order_id, amount, currency } = data;

      // Step 2: Initialize Razorpay Checkout Modal
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "", // Will fallback if undefined
        amount: amount.toString(),
        currency: currency,
        name: "KINETIC",
        description: "Secure Checkout",
        order_id: order_id,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                cartItems: cartItems,
              })
            });
            
            const verifyData = await verifyRes.json();

            if (verifyRes.status === 401) {
              router.replace("/login?next=/checkout");
              return;
            }
            
            if (verifyData.success) {
              console.log("Payment verified & order saved successfully!");
              clearCart(); // Clear the cart after successful payment
              router.push("/checkout/success");
            } else {
              console.error("Verification failed:", verifyData.error);
              alert("Payment verification failed. Please contact support.");
            }
          } catch (err) {
            console.error("Verification error", err);
            alert("An error occurred while verifying your payment.");
          }
        },
        prefill: {
          name: activeUser.user_metadata?.full_name || activeUser.email || "",
          email: activeUser.email || "",
        },
        theme: {
          color: "#007AFF", // KINETIC Electric Blue
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        console.error("Payment Failed", response.error);
        alert(`Payment failed: ${response.error.description}`);
      });

      rzp.open();
    } catch (error) {
      console.error(error);
      alert("Failed to initiate checkout");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center pt-24">
        <p className="text-sm font-mono uppercase tracking-widest text-neutral-400">
          Verifying session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-32 pb-16 px-6 md:px-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-mono tracking-tighter">
            SECURE CHECKOUT
          </h1>
          <p className="text-gray-400">Review your carefully curated tech essentials.</p>
        </div>

        <div className="bg-[#121212] p-8 md:p-12 rounded-3xl border border-white/5 space-y-8 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
          <div className="space-y-4">
            <h2 className="text-2xl font-mono mb-8 border-b border-white/10 pb-4">Order Summary</h2>
            {cartItems.length > 0 ? (
              cartItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors px-4 rounded-xl">
                  <div className="flex items-center space-x-6">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-xl shadow-md border border-white/5" />
                    <div>
                      <h3 className="font-medium text-lg tracking-wide">{item.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="font-mono text-lg">{item.price}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-400 italic text-center py-8">Your cart is completely empty.</p>
            )}
            
            <div className="pt-8 mt-4 border-t border-white/10 px-4 space-y-3">
              <div className="flex justify-between items-center text-sm text-gray-400">
                <span>Subtotal (USD)</span>
                <span className="font-mono">{formatUsd(usdTotal)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Conversion Rate</span>
                <span className="font-mono">1 USD = ₹{exchangeRate.toFixed(2)} INR</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-white/10">
                <span className="text-xl font-medium tracking-wider">Total Payable (INR)</span>
                <span className="text-3xl font-mono font-bold bg-gradient-to-r from-blue-400 to-[#007AFF] bg-clip-text text-transparent">
                  {formatInr(inrTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handlePayment}
              disabled={cartItems.length === 0 || loading}
              className="w-full py-5 text-center rounded-xl bg-gradient-to-r from-[#007AFF] to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold tracking-widest text-sm uppercase text-white shadow-[0_0_30px_rgba(0,122,255,0.25)] hover:shadow-[0_0_50px_rgba(0,122,255,0.4)] hover:-translate-y-1"
            >
              {loading
                ? "Processing Securely..."
                : cartItems.length > 0
                  ? `Pay ${formatInr(inrTotal)} via Razorpay`
                  : "Complete Purchase via Razorpay"}
            </button>
            <div className="flex justify-center items-center space-x-2 mt-6 text-gray-500 text-xs">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7a4 4 0 00-8 0v4h8z"></path></svg>
              <span>Payments are 100% secure and encrypted.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
