import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://bwkbaijdhzpyszbmzgee.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ3a2JhaWpkaHpweXN6Ym16Z2VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNjE0NzUsImV4cCI6MjA5MTkzNzQ3NX0.wPyZgCCd7zBxN1-iQfS2VZB4J3JJN1nWxxdZknNHJPo";
const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
  console.log("Attempting to insert into orders...");
  
  // Try inserting an order
  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: null,
      razorpay_order_id: "order_dummy_" + Date.now(),
      razorpay_payment_id: "pay_dummy_" + Date.now(),
      total_amount: 199,
      status: 'paid'
    })
    .select('id')
    .single();

  if (orderError) {
    console.error("Order insertion failed:", orderError);
    return;
  }
  console.log("Order inserted successfully:", orderData);

  console.log("Attempting to insert into order_items...");
  const orderItemsToInsert = [
    {
      order_id: orderData.id,
      product_id: "1", // Kinetic Core Hub
      quantity: 1,
      price_at_purchase: 199
    }
  ];

  const { data: itemsData, error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItemsToInsert)
    .select();

  if (itemsError) {
    console.error("Order items insertion failed:", itemsError);
    return;
  }
  
  console.log("Order items inserted successfully!", itemsData);
}

testInsert();
