import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://bwkbaijdhzpyszbmzgee.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2JhaWpkaHpweXN6Ym16Z2VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNjE0NzUsImV4cCI6MjA5MTkzNzQ3NX0.wPyZgCCd7zBxN1-iQfS2VZB4J3JJN1nWxxdZknNHJPo";
const supabase = createClient(supabaseUrl, supabaseKey);

const products = [
  { id: "1", name: "KINETIC Core Hub", description: "The ultimate 12-in-1 docking station. Anodized aluminum finish.", price: 199, category: "Hubs & Docks", featured: true, image_url: "/products/hub.png" },
  { id: "2", name: "Volt Charger", description: "140W GaN technology compressed into a pocket-sized form factor.", price: 79, category: "Power", featured: false, image_url: "/products/charger.png" },
  { id: "3", name: "Aura Cable", description: "Braided 100W USB-C cable with reinforced titanium tips.", price: 45, category: "Cables", featured: true, image_url: "/products/cable.png" },
  { id: "4", name: "Kinetic Sleeve 14\"", description: "Ultra-slim protective sleeve engineered from ballistic nylon.", price: 59, category: "Protection", featured: false, image_url: "/products/sleeve.png" },
  { id: "5", name: "Eclipse Stand", description: "Magnetic wireless charging stand with a floating aesthetic.", price: 149, category: "Power", featured: true, image_url: "/products/stand.png" },
  { id: "6", name: "Magnetic Power Bank", description: "High-capacity magnetic power bank with a sleek, minimalist design.", price: 89, category: "Power", featured: true, image_url: "/products/power_bank.png" },
  { id: "7", name: "Nano Travel Hub", description: "Compact and powerful hub for creatives on the go.", price: 89, category: "Hubs & Docks", featured: false, image_url: "/products/nano-hub.png" },
  { id: "8", name: "MagSafe Obsidian Stand", description: "Premium dark aluminum stand optimized for MagSafe.", price: 119, category: "Power", featured: false, image_url: "/products/obsidian-stand.png" },
  { id: "9", name: "Kinetic Desk Mat XL", description: "Spacious, spill-resistant desk mat for an optimized workspace.", price: 39, category: "Protection", featured: false, image_url: "/products/desk-mat.png" }
];

async function sync() {
  console.log("Starting Supabase sync...");
  let hasErrors = false;
  for (const product of products) {
    const { data, error } = await supabase.from('products').upsert(product);
    if (error) {
      console.error(`Error upserting ${product.name}:`, error.message);
      hasErrors = true;
    } else {
      console.log(`Successfully synced ${product.name}`);
    }
  }
  if (!hasErrors) {
    console.log("All products synced successfully.");
  }
}

sync();
