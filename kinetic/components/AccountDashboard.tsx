"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

export type OrderItemSummary = {
  quantity: number;
  price_at_purchase: number;
  products: {
    name: string;
    image_url?: string | null;
  } | null;
};

export type OrderSummary = {
  id: string;
  razorpay_order_id: string;
  created_at: string;
  status: string;
  total_amount: number;
  order_items?: OrderItemSummary[];
};

export type ProfileSummary = {
  full_name?: string | null;
  avatar_url?: string | null;
  shipping_address?: string | null;
} | null;

type AccountDashboardProps = {
  userEmail: string;
  profile: ProfileSummary;
  orders: OrderSummary[];
  signOutAction: () => Promise<void>;
  updateProfileAction: (formData: {
    fullName: string;
    shippingAddress: string;
  }) => Promise<{ success?: boolean; error?: string }>;
};

type AccountTab = "orders" | "vault" | "settings";

export default function AccountDashboard({
  userEmail,
  profile,
  orders,
  signOutAction,
  updateProfileAction,
}: AccountDashboardProps) {
  const [activeTab, setActiveTab] = useState<AccountTab>("orders");
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [shippingAddress, setShippingAddress] = useState(
    profile?.shipping_address || ""
  );
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const registeredDevices = orders.flatMap((order) =>
    (order.order_items || []).map((item, idx) => {
      const purchaseDate = new Date(order.created_at);
      const expiryDate = new Date(purchaseDate);
      expiryDate.setFullYear(expiryDate.getFullYear() + 2);

      return {
        key: `${order.id}-${idx}`,
        orderCode: order.razorpay_order_id.replace("order_", "").toUpperCase(),
        purchaseDate,
        expiryDate,
        productName: item.products?.name || "KINETIC Hardware",
        imageUrl: item.products?.image_url || null,
        quantity: item.quantity,
      };
    })
  );

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    startTransition(async () => {
      const result = await updateProfileAction({
        fullName: fullName.trim(),
        shippingAddress: shippingAddress.trim(),
      });
      if (result.error) {
        setSaveMessage({ type: "error", text: result.error });
      } else {
        setSaveMessage({
          type: "success",
          text: "Profile & shipping preferences updated.",
        });
      }
    });
  };

  const tabButtonClass = (tab: AccountTab) =>
    `text-left px-4 py-3 border-l-2 transition-all text-sm uppercase tracking-widest cursor-pointer ${
      activeTab === tab
        ? "bg-white/10 border-[#007AFF] font-bold text-white"
        : "text-neutral-500 hover:bg-white/5 border-transparent hover:border-white/20 hover:text-neutral-300"
    }`;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F7] pt-32 pb-16 px-6 md:px-12 flex justify-center">
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-[#0B0C10] p-6 rounded border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col items-center mb-6">
              <div className="w-24 h-24 rounded-full overflow-hidden border border-white/20 mb-4">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Profile Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-white/5 flex items-center justify-center text-3xl font-mono text-neutral-500">
                    {fullName
                      ? fullName.charAt(0).toUpperCase()
                      : userEmail.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <h2 className="text-xl font-bold uppercase tracking-widest text-center">
                {fullName || "Agent KINETIC"}
              </h2>
              <p className="text-xs text-neutral-500 font-mono mt-1 break-all text-center">
                {userEmail}
              </p>
            </div>

            <form action={signOutAction}>
              <button
                type="submit"
                className="w-full py-3 text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded transition-colors uppercase tracking-widest text-neutral-300 hover:text-white cursor-pointer"
              >
                Sign Out
              </button>
            </form>
          </div>

          <div className="flex flex-col space-y-2">
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={tabButtonClass("orders")}
            >
              Order History
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("vault")}
              className={tabButtonClass("vault")}
            >
              Digital Vault
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={tabButtonClass("settings")}
            >
              Settings
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="md:col-span-3 space-y-8">
          <div className="border-b border-white/10 pb-4 flex items-center justify-between">
            <h1 className="text-3xl font-mono uppercase tracking-widest">
              Command Center
            </h1>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
              {activeTab === "orders"
                ? "Orders"
                : activeTab === "vault"
                  ? "Digital Vault"
                  : "Settings"}
            </span>
          </div>

          {activeTab === "orders" && (
            <>
              <div className="space-y-6">
                <h3 className="text-lg font-mono uppercase tracking-widest text-[#007AFF] flex items-center space-x-2">
                  <span className="w-2 h-2 bg-[#007AFF] rounded-full animate-pulse"></span>
                  <span>Order History</span>
                </h3>

                {orders.length === 0 ? (
                  <div className="bg-[#0B0C10] border border-white/10 rounded p-12 text-center">
                    <p className="text-neutral-500 uppercase tracking-widest font-mono text-sm">
                      No orders found.
                    </p>
                    <Link
                      href="/shop"
                      className="inline-block mt-4 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs uppercase tracking-widest rounded transition-colors"
                    >
                      Explore the Catalog
                    </Link>
                  </div>
                ) : (
                  <div className="bg-[#0B0C10] border border-white/10 rounded overflow-hidden">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:bg-white/[0.02] transition-colors"
                      >
                        <div>
                          <h4 className="font-mono text-sm mb-2 text-[#007AFF]">
                            Order #
                            {order.razorpay_order_id
                              .replace("order_", "")
                              .toUpperCase()}
                          </h4>
                          <p className="text-xs text-neutral-500 font-mono tracking-wider mb-4">
                            Placed on:{" "}
                            {new Date(order.created_at)
                              .toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                              .toUpperCase()}
                          </p>

                          <div className="space-y-3">
                            {order.order_items?.map((item, index) => (
                              <div
                                key={index}
                                className="flex items-center space-x-3 bg-white/5 p-2 rounded border border-white/5"
                              >
                                <div className="w-12 h-12 bg-black rounded overflow-hidden flex-shrink-0">
                                  {item.products?.image_url && (
                                    <img
                                      src={item.products.image_url}
                                      alt={item.products.name}
                                      className="w-full h-full object-cover"
                                    />
                                  )}
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-white">
                                    {item.products?.name}
                                  </p>
                                  <p className="text-[10px] text-neutral-500 font-mono">
                                    Qty: {item.quantity} • $
                                    {item.price_at_purchase}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end space-y-4">
                          <div className="flex items-center space-x-4">
                            <span className="px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-500 text-[10px] uppercase tracking-widest rounded-full font-mono font-bold">
                              {order.status}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-neutral-500 uppercase tracking-widest mb-1">
                              Total
                            </p>
                            <p className="font-mono font-bold text-xl">
                              ${order.total_amount}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Vault Quick Links */}
              <div className="space-y-6 pt-8">
                <h3 className="text-lg font-mono uppercase tracking-widest text-neutral-400">
                  The Vault
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("vault")}
                    className="text-left p-6 bg-[#0B0C10] border border-white/10 rounded group hover:border-[#007AFF]/50 transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 bg-[#007AFF]/10 rounded flex items-center justify-center text-[#007AFF] mb-4 group-hover:scale-110 transition-transform">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                    <h4 className="font-mono text-sm uppercase tracking-widest mb-1">
                      Registered Warranties
                    </h4>
                    <p className="text-xs text-neutral-500">
                      {registeredDevices.length} Active Devices
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="text-left p-6 bg-[#0B0C10] border border-white/10 rounded group hover:border-white/30 transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 bg-white/5 rounded flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                        />
                      </svg>
                    </div>
                    <h4 className="font-mono text-sm uppercase tracking-widest mb-1">
                      Shipping Details
                    </h4>
                    <p className="text-xs text-neutral-500 truncate">
                      {shippingAddress ? shippingAddress : "No address on file"}
                    </p>
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === "vault" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-mono uppercase tracking-widest text-[#007AFF] flex items-center space-x-2">
                  <span className="w-2 h-2 bg-[#007AFF] rounded-full animate-pulse"></span>
                  <span>Digital Vault & Warranties</span>
                </h3>
                <Link
                  href="/warranty"
                  className="text-xs font-mono uppercase tracking-widest text-neutral-400 hover:text-white transition-colors"
                >
                  Warranty Policy &rarr;
                </Link>
              </div>

              {registeredDevices.length === 0 ? (
                <div className="bg-[#0B0C10] border border-white/10 rounded p-12 text-center space-y-4">
                  <p className="text-neutral-500 uppercase tracking-widest font-mono text-sm">
                    No hardware registered in your vault yet.
                  </p>
                  <p className="text-xs text-neutral-500 max-w-md mx-auto">
                    Every KINETIC purchase automatically activates a 2-year
                    hardware warranty inside your Digital Vault.
                  </p>
                  <Link
                    href="/shop"
                    className="inline-block mt-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs uppercase tracking-widest rounded transition-colors"
                  >
                    Explore Hardware
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {registeredDevices.map((device) => (
                    <div
                      key={device.key}
                      className="p-6 bg-[#0B0C10] border border-white/10 rounded space-y-4 hover:border-[#007AFF]/40 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-black rounded overflow-hidden border border-white/10 flex-shrink-0">
                          {device.imageUrl && (
                            <img
                              src={device.imageUrl}
                              alt={device.productName}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-white truncate">
                            {device.productName}
                          </h4>
                          <p className="text-[11px] font-mono text-neutral-500 mt-1">
                            Order #{device.orderCode} • Qty: {device.quantity}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                        <span className="px-2.5 py-1 bg-[#007AFF]/10 border border-[#007AFF]/30 text-[#007AFF] text-[10px] uppercase tracking-widest rounded-full font-bold">
                          2-Year Warranty Active
                        </span>
                        <span className="text-neutral-500 text-[11px]">
                          Valid until{" "}
                          {device.expiryDate.toLocaleDateString("en-US", {
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <h3 className="text-lg font-mono uppercase tracking-widest text-[#007AFF] flex items-center space-x-2">
                <span className="w-2 h-2 bg-[#007AFF] rounded-full animate-pulse"></span>
                <span>Account Settings</span>
              </h3>

              <form
                onSubmit={handleSaveSettings}
                className="bg-[#0B0C10] border border-white/10 rounded p-6 md:p-8 space-y-6"
              >
                {saveMessage && (
                  <div
                    className={`p-3 rounded text-xs font-mono border ${
                      saveMessage.type === "success"
                        ? "bg-green-500/10 border-green-500/40 text-green-400"
                        : "bg-red-500/10 border-red-500/40 text-red-400"
                    }`}
                  >
                    {saveMessage.text}
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={userEmail}
                    disabled
                    className="w-full bg-white/[0.02] border border-white/10 rounded px-4 py-3 text-sm text-neutral-500 font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your display name"
                    className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-[#007AFF] transition-colors font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono">
                    Shipping Address
                  </label>
                  <textarea
                    rows={3}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Street address, city, postal code, country"
                    className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-[#007AFF] transition-colors font-mono resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-6 py-3 bg-[#007AFF] hover:bg-blue-600 text-white font-bold uppercase tracking-widest text-xs rounded transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isPending ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
