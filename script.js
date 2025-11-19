// Burger menu open/close
const menuIcon = document.getElementById('menu-icon');
const sideDrawer = document.getElementById('side-drawer');
const closeDrawer = document.getElementById('close-drawer');

menuIcon.addEventListener('click', () => {
  sideDrawer.classList.add('active');
});

closeDrawer.addEventListener('click', () => {
  sideDrawer.classList.remove('active');
});

// ===== Cart Badge =====
async function updateCartBadge() {
  try {
    const userRes = await supabaseClient.auth.getUser();
    currentUser = userRes?.data?.user ?? null;

    if (!currentUser) {
      cartBadge.style.display = "none";
      return;
    }

    const { data, error } = await supabaseClient
      .from("carts")
      .select("quantity", { count: "exact" })
      .eq("user_id", currentUser.id);

    if (error) {
      cartBadge.style.display = "none";
      return;
    }

    let total = 0;
    if (Array.isArray(data)) {
      total = data.reduce((s, r) => s + (r.quantity || 0), 0);
    }

    if (total > 0) {
      cartBadge.textContent = total;
      cartBadge.style.display = "inline-block";
    } else {
      cartBadge.style.display = "none";
    }
  } catch {
    cartBadge.style.display = "none";
  }
}

// Smooth scroll to collections section
function scrollToCollections() {
  const section = document.getElementById('collections-section');
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

function openCollection(url) {
  window.location.href = url;
}