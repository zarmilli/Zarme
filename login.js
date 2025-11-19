// Supabase
const supabaseClient = supabase.createClient(
  "https://tojuoimeuvlrlihqfhzr.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvanVvaW1ldXZscmxpaHFmaHpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0Nzk2NzAsImV4cCI6MjA3NDA1NTY3MH0.BsrmsXunO6JPeH5iq9Mz4sscl64WjEdtT1y0tYQIUsM"
);

const form = document.getElementById("login-form");
const errorEl = document.getElementById("login-error");

// Read ?returnTo=...
const urlParams = new URLSearchParams(window.location.search);
const returnTo = urlParams.get("returnTo");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    errorEl.textContent = error.message;
    return;
  }

  // If returnTo exists → go back to product page
  if (returnTo) {
    window.location.href = returnTo;
  } 
  else {
    // Otherwise → Home page
    window.location.href = "index.html";
  }
});
