import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CommandPalette from "@/components/CommandPalette";
import { CartProvider } from "@/context/CartContext";
import { StudioAIProvider } from "@/context/StudioAIContext";
import CartDrawer from "@/components/CartDrawer";
import StudioAIDrawer from "@/components/StudioAIDrawer";
import SmoothScroll from "@/components/SmoothScroll";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KINETIC | Redefining Mobility",
  description: "A premium, minimalist tech accessories brand.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="min-h-screen">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SmoothScroll>
          <CartProvider>
            <StudioAIProvider>
              <Navbar />
              <CommandPalette />
              <CartDrawer />
              <StudioAIDrawer />
              {children}
            </StudioAIProvider>
          </CartProvider>
        </SmoothScroll>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
