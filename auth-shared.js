// Supabase init
const supabaseClient = supabase.createClient(
  "https://tojuoimeuvlrlihqfhzr.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvanVvaW1ldXZscmxpaHFmaHpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0Nzk2NzAsImV4cCI6MjA3NDA1NTY3MH0.BsrmsXunO6JPeH5iq9Mz4sscl64WjEdtT1y0tYQIUsM"
);

const cartBadge = document.getElementById("cart-badge");

// Load user and cart count on page load
async function loadUserAndCart() {
  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) {
    // Not logged in → hide badge
    if (cartBadge) cartBadge.style.display = "none";
    return;
  }

  // User logged in → load cart count
  const { data: cartItems, error } = await supabaseClient
    .from("cart")
    .select("id")
    .eq("user_id", user.id);

  if (!error && cartItems) {
    const count = cartItems.length;
    if (count > 0) {
      cartBadge.textContent = count;
      cartBadge.style.display = "inline-block";
    } else {
      cartBadge.style.display = "none";
    }
  }
}

loadUserAndCart();

// Listen for login/logout events across pages
supabaseClient.auth.onAuthStateChange(() => {
  loadUserAndCart();
});
