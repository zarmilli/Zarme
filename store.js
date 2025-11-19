
// Burger menu
const menuIcon = document.getElementById('menu-icon');
const sideDrawer = document.getElementById('side-drawer');
const closeDrawer = document.getElementById('close-drawer');

menuIcon.addEventListener('click', () => sideDrawer.classList.add('active'));
closeDrawer.addEventListener('click', () => sideDrawer.classList.remove('active'));

// LOAD PRODUCTS
async function loadProducts() {
  const { data, error } = await supabaseClient
    .from("stock")
    .select("id, name, image, price");

  if (error) {
    console.error(error);
    return;
  }

  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";

  data.forEach(product => {
    // handle comma-separated images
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
