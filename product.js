// =========== SUPABASE INIT =============
const SUPABASE_URL = "https://tojuoimeuvlrlihqfhzr.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvanVvaW1ldXZscmxpaHFmaHpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0Nzk2NzAsImV4cCI6MjA3NDA1NTY3MH0.BsrmsXunO6JPeH5iq9Mz4sscl64WjEdtT1y0tYQIUsM";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

// DOM NODES
const carouselTrack = document.getElementById("carousel-track");
const indicatorActive = document.getElementById("indicator-active");
const indicator = document.getElementById("carousel-indicator");
const imageLoader = document.getElementById("image-loader");
const productNameEl = document.getElementById("product-name");
const bottomPriceEl = document.getElementById("bottom-price");
const descriptionCell = document.getElementById("description-cell");
const featuredCell = document.getElementById("featured-cell");
const addToCartBtn = document.getElementById("add-to-cart-btn");
const cartBadge = document.getElementById("cart-badge");

// Menu + drawer
const menuIcon = document.getElementById("menu-icon");
const sideDrawer = document.getElementById("side-drawer");
const closeDrawer = document.getElementById("close-drawer");
const loginBtn = document.getElementById("login-btn");
const signupBtn = document.getElementById("signup-btn");

// State
let productData = null;
let images = [];
let currentIndex = 0;
let currentUser = null;

// ===== Helper: get URL product id =====
function getProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// ===== Drawer Toggle =====
menuIcon?.addEventListener("click", () => sideDrawer.classList.add("active"));
closeDrawer?.addEventListener("click", () => sideDrawer.classList.remove("active"));
loginBtn?.addEventListener("click", () => (window.location.href = "/login.html"));
signupBtn?.addEventListener("click", () => (window.location.href = "/signup.html"));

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

// ========== LOAD PRODUCT ==========
async function loadProductPage() {
  const id = getProductId();
  if (!id) return;

  const { data, error } = await supabaseClient
    .from("stock")
    .select("*, featured")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Product fetch error:", error);
    return;
  }

  productData = data;

  // Extract 2 images ONLY
  const raw = productData.image || "";
  const arr = raw.split(",").map(i => i.trim()).filter(Boolean);

  const mainImage = arr[1] || arr[0] || "";
  const altImage = arr[2] || arr[1] || arr[0] || "";

  images = [mainImage, altImage].filter(Boolean);

  setupCarousel();
  renderProductInfo();

  await updateCartBadge();
}

// ========== RENDER PRODUCT ==========
function renderProductInfo() {
  productNameEl.textContent = (productData.name || "").toUpperCase();

  if (productData.price != null) {
    const formattedPrice = Number(productData.price).toFixed(2); // always 2 decimals
    bottomPriceEl.textContent = `R ${formattedPrice}`;
  } else {
    bottomPriceEl.textContent = "";
  }

  descriptionCell.textContent = productData.description || "";
  featuredCell.textContent = productData.featured || "";
  setupAccordion();
}

// ========== CAROUSEL SETUP ==========
function setupCarousel() {
  carouselTrack.innerHTML = "";
  if (!images.length) {
    imageLoader.style.display = "none";
    return;
  }

  images.forEach((url, i) => {
    const slide = document.createElement("div");
    slide.classList.add("carousel-slide");

    const img = new Image();
    img.src = url;
    img.alt = productData.name;
    img.style.width = "100%";
    img.style.display = "block";

    img.onload = () => {
      if (i === currentIndex) imageLoader.style.display = "none";
    };

    slide.appendChild(img);
    carouselTrack.appendChild(slide);
  });

  // Setup indicator width
  indicatorActive.style.width = `${100 / images.length}%`;

  showSlide(currentIndex);
}

// ========== SHOW SLIDE ==========
function showSlide(idx) {
  const slides = document.querySelectorAll(".carousel-slide");
  slides.forEach((slide, i) => {
    slide.style.display = i === idx ? "block" : "none";
  });

  indicatorActive.style.transform = `translateX(${idx * 100}%)`;
}

// ========== SWIPE EVENTS ==========
let startX = 0;

carouselTrack.addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
});

carouselTrack.addEventListener("touchend", (e) => {
  const endX = e.changedTouches[0].clientX;
  const diff = endX - startX;

  if (Math.abs(diff) > 40) {
    if (diff < 0) nextImage();
    else prevImage();
  }
});

function nextImage() {
  currentIndex = (currentIndex + 1) % images.length;
  showSlide(currentIndex);
}

function prevImage() {
  currentIndex = (currentIndex - 1 + images.length) % images.length;
  showSlide(currentIndex);
}

// ========== CLICK INDICATOR ==========
indicator.addEventListener("click", (e) => {
  const rect = indicator.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  currentIndex = clickX > rect.width / 2 ? 1 : 0;
  showSlide(currentIndex);
});

// ========== ADD TO CART ==========
addToCartBtn.addEventListener("click", handleAddToCart);

async function handleAddToCart() {
  addToCartBtn.disabled = true;
  addToCartBtn.textContent = "ADDING…";

  const { data: userData } = await supabaseClient.auth.getUser();
  const user = userData?.user ?? null;

  if (!user) {
    window.location.href = `/login.html?returnTo=${encodeURIComponent(window.location.href)}`;
    return;
  }

  try {
    const { data: existing } = await supabaseClient
      .from("carts")
      .select("*")
      .eq("user_id", user.id)
      .eq("product_id", productData.id)
      .limit(1)
      .maybeSingle();

    if (existing) {
      await supabaseClient
        .from("carts")
        .update({ quantity: existing.quantity + 1 })
        .eq("id", existing.id);
    } else {
      await supabaseClient
        .from("carts")
        .insert([{ user_id: user.id, product_id: productData.id, quantity: 1 }]);
    }

    addToCartBtn.textContent = "ADDED ✔";
    setTimeout(() => (addToCartBtn.textContent = "ADD TO CART"), 1500);
  } catch (err) {
    console.error(err);
    addToCartBtn.textContent = "ERROR";
    setTimeout(() => (addToCartBtn.textContent = "ADD TO CART"), 1500);
  }

  addToCartBtn.disabled = false;
  updateCartBadge();
}

// ========== ACCORDION ==========
function setupAccordion() {
  const items = document.querySelectorAll(".accordion-item");
  items.forEach(item => {
    const header = item.querySelector(".accordion-header");
    header.addEventListener("click", () => {
      // Close all
      items.forEach(i => i.classList.remove("active"));
      // Open clicked
      item.classList.add("active");
    });
  });
}

// ========== INIT ==========
loadProductPage();
