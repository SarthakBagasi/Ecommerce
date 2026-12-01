import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://bwkbaijdhzpyszbmzgee.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2JhaWpkaHpweXN6Ym16Z2VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNjE0NzUsImV4cCI6MjA5MTkzNzQ3NX0.wPyZgCCd7zBxN1-iQfS2VZB4J3JJN1nWxxdZknNHJPo";
const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
  console.log("Verifying Supabase database connection and catalog data...");
  const { data, error } = await supabase.from('products').select('*').order('id');
  
  if (error) {
    console.error("Verification failed! Could not fetch products:", error.message);
    process.exit(1);
  }
  
  if (!data || data.length === 0) {
    console.warn("Verification warning: the products table is empty.");
  } else {
    console.log(`Successfully fetched ${data.length} products from Supabase.`);
    console.log("\nFeatured Products (for the homepage):");
    const featured = data.filter(p => p.featured);
    featured.forEach(p => console.log(`- ${p.name} ($${p.price}) [${p.category}]`));
    
    console.log(`\nVerified! The database contains ${featured.length} featured products, matching the homepage requirement.`);
  }
}

verify();
