import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://bwkbaijdhzpyszbmzgee.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2JhaWpkaHpweXN6Ym16Z2VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNjE0NzUsImV4cCI6MjA5MTkzNzQ3NX0.wPyZgCCd7zBxN1-iQfS2VZB4J3JJN1nWxxdZknNHJPo";
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log("Checking orders table...");
  const { data: orders, error: ordersError } = await supabase.from('orders').select('*').limit(1);
  console.log("Orders:", orders, "Error:", ordersError);

  console.log("\nChecking order_items table...");
  const { data: items, error: itemsError } = await supabase.from('order_items').select('*').limit(1);
  console.log("Order Items:", items, "Error:", itemsError);
}

check();
