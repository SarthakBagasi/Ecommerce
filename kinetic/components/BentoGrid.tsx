import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import AddToCartButton from "./AddToCartButton";
import Link from "next/link";
import { toProductSlug } from "@/lib/products";

// Define the expected product structure
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  category?: string;
  featured?: boolean;
};

// Fallback mock data in case DB is empty or connection fails
const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "KINETIC Core Hub",
    description: "The ultimate 12-in-1 docking station. Anodized aluminum finish.",
    price: 199,
    category: "Hubs & Docks",
    featured: true,
    image_url: "/products/hub.png"
  },
  {
    id: "6",
    name: "Magnetic Power Bank",
    description: "High-capacity magnetic power bank with a sleek, minimalist design.",
    price: 89,
    category: "Power",
    featured: false,
    image_url: "/products/power_bank.png"
  },
  {
    id: "5",
    name: "Eclipse Stand",
    description: "Magnetic wireless charging stand with a floating aesthetic.",
    price: 149,
    category: "Power",
    featured: false,
    image_url: "/products/stand.png"
  },
  {
    id: "4",
    name: "Aura Cable",
    description: "Braided 100W USB-C cable with reinforced titanium tips.",
    price: 45,
    category: "Cables",
    featured: false,
    image_url: "/products/cable.png"
  }
];

export default async function BentoGrid() {
  // Attempt to fetch from Supabase
  let products: Product[] = [];
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("featured", { ascending: false })
      .limit(4);

    if (error || !data || data.length === 0) {
      console.warn("Supabase fetch failed or returned empty. Using mock data.");
      products = MOCK_PRODUCTS;
    } else {
      products = data as Product[];
      // Exchange Core Hub and Eclipse Stand
      const hubIndex = products.findIndex(p => p.name.includes("Core Hub"));
      const standIndex = products.findIndex(p => p.name.includes("Eclipse Stand"));
      if (hubIndex !== -1 && standIndex !== -1) {
        const temp = products[hubIndex];
        products[hubIndex] = products[standIndex];
        products[standIndex] = temp;
      }
    }
  } catch (err) {
    console.warn("Supabase connection not fully configured yet. Using mock data.");
    products = MOCK_PRODUCTS;
  }

  // Helper to assign different bento grid cells based on index
  const getGridItemClass = (index: number) => {
    switch (index) {
      case 0:
        return "md:col-span-2 md:row-span-2 bg-gradient-to-br from-neutral-900 to-black"; // Featured, large
      case 1:
        return "md:col-span-1 md:row-span-1 bg-neutral-900/50";
      case 2:
        return "md:col-span-1 md:row-span-2 bg-neutral-900/80"; // Tall
      case 3:
        return "md:col-span-1 md:row-span-1 bg-neutral-900/40";
      case 4:
        return "md:col-span-2 md:row-span-1 bg-neutral-900/60"; // Wide
      default:
        return "md:col-span-1 md:row-span-1 bg-neutral-900/50";
    }
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-24 text-kinetic-text font-sans">
      <div className="mb-16">
        <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-4">
          Discover <span className="text-kinetic-accent font-medium">Essentials.</span>
        </h2>
        <p className="text-neutral-400 max-w-xl text-lg font-light">
          A curated selection of our finest accessories, designed for professionals who demand excellence.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 md:auto-rows-[250px] gap-6">
        {products.map((product, i) => (
          <div
            key={product.id}
            className={cn(
              "group relative rounded-3xl p-8 overflow-hidden transition-all duration-500 hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(0,122,255,0.05)] border border-white/5",
              getGridItemClass(i)
            )}
          >
            {/* Background Image / Placeholder */}
            {product.image_url ? (
               <img src={product.image_url} alt={product.name} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-all duration-700 blur-[2px] group-hover:blur-none group-hover:scale-105" />
            ) : (
                <div className="absolute -inset-10 bg-gradient-to-tr from-transparent to-kinetic-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            )}

            {/* Gradient Overlay for Text Readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-kinetic-bg/90 via-kinetic-bg/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />

            <div className="h-full flex flex-col justify-between">
              <div>
                <p className="relative z-10 pointer-events-none text-xs uppercase tracking-widest text-kinetic-accent mb-2 font-semibold drop-shadow-md">
                  {product.category || "Accessory"}
                </p>
                <h3 className={cn(
                  "font-light tracking-tight mb-2 drop-shadow-lg",
                  i === 0 ? "text-3xl md:text-4xl" : "text-xl md:text-2xl"
                )}>
                  <Link
                    href={`/shop/${toProductSlug(product.name)}`}
                    className="hover:text-kinetic-accent transition-colors after:absolute after:inset-0 after:z-10"
                  >
                    {product.name}
                  </Link>
                </h3>
                <p className={cn(
                  "relative z-10 pointer-events-none text-neutral-300 font-light drop-shadow-md",
                  i === 0 ? "max-w-sm mt-4 text-lg" : "text-sm",
                  i > 0 && i !== 2 ? "line-clamp-2" : ""
                )}>
                  {product.description}
                </p>
              </div>

              <div className="flex items-center justify-between mt-6">
                <span className="relative z-10 pointer-events-none text-xl font-medium tracking-tight drop-shadow-md">${product.price}</span>
                <AddToCartButton product={product} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
