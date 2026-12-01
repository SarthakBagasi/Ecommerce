import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import AccountDashboard, {
  type OrderSummary,
  type ProfileSummary,
} from "@/components/AccountDashboard";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fetch orders with items and products
  const { data: orders } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (
        quantity,
        price_at_purchase,
        products (
          name,
          image_url
        )
      )
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const signOut = async () => {
    "use server";
    const supabaseServer = await createClient();
    await supabaseServer.auth.signOut();
    revalidatePath("/", "layout");
    redirect("/");
  };

  const updateProfile = async (formData: {
    fullName: string;
    shippingAddress: string;
  }) => {
    "use server";
    const supabaseServer = await createClient();
    const {
      data: { user: currentUser },
    } = await supabaseServer.auth.getUser();

    if (!currentUser) {
      return { error: "Session expired. Please sign in again." };
    }

    const { error } = await supabaseServer.from("profiles").upsert({
      id: currentUser.id,
      full_name: formData.fullName || null,
      shipping_address: formData.shippingAddress || null,
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/account");
    return { success: true };
  };

  return (
    <AccountDashboard
      userEmail={user.email || ""}
      profile={(profile as ProfileSummary) ?? null}
      orders={(orders as OrderSummary[]) ?? []}
      signOutAction={signOut}
      updateProfileAction={updateProfile}
    />
  );
}
