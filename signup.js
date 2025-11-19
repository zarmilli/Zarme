// Supabase init
const supabaseClient = supabase.createClient(
  "https://tojuoimeuvlrlihqfhzr.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvanVvaW1ldXZscmxpaHFmaHpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0Nzk2NzAsImV4cCI6MjA3NDA1NTY3MH0.BsrmsXunO6JPeH5iq9Mz4sscl64WjEdtT1y0tYQIUsM"
);

const form = document.getElementById("signup-form");
const errorBox = document.getElementById("signup-error");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!name || !email || !password) {
    errorBox.textContent = "Please fill in all fields.";
    return;
  }

  // 1. CREATE SUPABASE AUTH USER
  const { data: authData, error: authError } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (authError) {
    errorBox.textContent = authError.message;
    return;
  }

  const user = authData.user;
  if (!user) {
    errorBox.textContent = "Unexpected error occurred.";
    return;
  }

  // 2. INSERT INTO profiles TABLE
  const { error: profileError } = await supabaseClient
    .from("profiles")
    .insert({
      id: user.id,
      name: name,
      email: email,
      rewards_member: true,
      coupons: [],
      delivery_address: null,
      whatsapp_no: null
    });

  if (profileError) {
    errorBox.textContent = profileError.message;
    return;
  }

  // 3. SUCCESS → Redirect to Home
  window.location.href = "index.html";
});
