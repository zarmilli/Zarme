// Supabase init
const supabaseClient = supabase.createClient(
  "https://tojuoimeuvlrlihqfhzr.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvanVvaW1ldXZscmxpaHFmaHpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0Nzk2NzAsImV4cCI6MjA3NDA1NTY3MH0.BsrmsXunO6JPeH5iq9Mz4sscl64WjEdtT1y0tYQIUsM"
);

// Burger menu
const menuIcon = document.getElementById('menu-icon');
const sideDrawer = document.getElementById('side-drawer');
const closeDrawer = document.getElementById('close-drawer');

menuIcon.addEventListener('click', () => sideDrawer.classList.add('active'));
closeDrawer.addEventListener('click', () => sideDrawer.classList.remove('active'));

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

// LOAD PRODUCTS
async function loadProducts() {
  const { data, error } = await supabaseClient
    .from("stock")
    .select("id, name, image, price, collection");

  if (error) {
    console.error(error);
    return;
  }

  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";

  // FILTER: only items where the collection list contains "Men"
    const menProducts = data.filter(product => {
    const col = String(product.collection || "").toLowerCase().trim();
    const list = col.split(",").map(item => item.trim());
    return list.includes("women");
    });

  menProducts.forEach(product => {
    const imageArray = product.image ? product.image.split(",") : [];
    const coverImage = imageArray[0] || "";

    const card = document.createElement("div");
    card.classList.add("product-card");

    card.innerHTML = `
      <a href="product.html?id=${product.id}" class="product-link">
        <img src="${coverImage}" alt="${product.name}" />
        <div class="product-info">
          <span class="product-name">${product.name}</span>
          <span class="product-price">R ${product.price}</span>
        </div>
      </a>
    `;

    grid.appendChild(card);
  });
}

loadProducts();
