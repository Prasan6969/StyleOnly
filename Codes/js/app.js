const STORAGE_KEYS = {
  cart: "stylesync_cart",
  activeOutfit: "stylesync_active_outfit",
  savedOutfits: "stylesync_saved_outfits",
  lastOrder: "stylesync_last_order"
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function readStorage(key, fallback) {
  try {
    // Parse persisted JSON safely and fall back for corrupted or missing data.
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCart() {
  return readStorage(STORAGE_KEYS.cart, []);
}

function saveCart(cart) {
  writeStorage(STORAGE_KEYS.cart, cart);
  updateNavbarCartCount();
}

function getCartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}

function updateNavbarCartCount() {
  const count = getCartCount();
  const targets = document.querySelectorAll("[data-cart-count]");
  targets.forEach((target) => {
    target.textContent = count;
  });
}

function findProductById(id) {
  return PRODUCT_MAP[id] || null;
}

function cartTotals(cart) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 220 || subtotal === 0 ? 0 : 12;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping
  };
}

function addCartItem(item) {
  const cart = getCart();
  const existing = cart.find((entry) => entry.id === item.id);

  if (existing) {
    existing.quantity += item.quantity || 1;
  } else {
    cart.push({ ...item, quantity: item.quantity || 1 });
  }

  saveCart(cart);
}

function changeCartQuantity(id, delta) {
  const cart = getCart();
  const target = cart.find((item) => item.id === id);

  if (!target) {
    return;
  }

  target.quantity += delta;

  if (target.quantity <= 0) {
    const filtered = cart.filter((item) => item.id !== id);
    saveCart(filtered);
    return;
  }

  saveCart(cart);
}

function removeCartItem(id) {
  const cart = getCart().filter((item) => item.id !== id);
  saveCart(cart);
}

function createProductCard(product, options = {}) {
  const card = document.createElement("article");
  card.className = "product-card is-clickable";
  card.dataset.productCard = product.id;
  card.tabIndex = 0;
  card.setAttribute("role", "link");
  card.setAttribute("aria-label", `Open ${product.name} details`);

  card.innerHTML = `
    <figure class="product-media">
      <img src="${product.image}" alt="${product.name}" loading="lazy" width="320" height="220" />
    </figure>
    <div class="product-content">
      <div>
        ${options.showCategory ? `<p class="product-category">${product.category}</p>` : ""}
        <h3>${product.name}</h3>
      </div>
      <div class="product-footer-row">
        <p class="price">${currency.format(product.price)}</p>
        ${options.showAdd ? `<button class="btn btn-small" data-add-id="${product.id}">Add</button>` : ""}
      </div>
    </div>
  `;

  return card;
}

function showToast(message) {
  const toast = document.querySelector("[data-toast]");
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(showToast.timeoutRef);
  showToast.timeoutRef = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1800);
}

function bindGlobalEvents() {
  function openProductPage(productId) {
    window.location.href = `product.html?id=${encodeURIComponent(productId)}`;
  }

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-id]");
    if (addButton) {
      const product = findProductById(addButton.dataset.addId);
      if (!product) {
        return;
      }

      addCartItem({
        id: `product-${product.id}`,
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: 1,
        kind: "product"
      });

      showToast(`${product.name} added to cart`);
      return;
    }

    const productCard = event.target.closest("[data-product-card]");
    if (!productCard) {
      return;
    }

    openProductPage(productCard.dataset.productCard);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") {
      return;
    }

    const productCard = event.target.closest("[data-product-card]");
    if (!productCard) {
      return;
    }

    openProductPage(productCard.dataset.productCard);
  });
}

function initHomePage() {
  const featuredRoot = document.querySelector("[data-featured-products]");
  if (!featuredRoot) {
    return;
  }

  PRODUCT_CATALOG.slice(0, 6).forEach((product) => {
    featuredRoot.appendChild(createProductCard(product));
  });
}

function initShopPage() {
  const shopRoot = document.querySelector("[data-shop-grid]");
  if (!shopRoot) {
    return;
  }

  const searchInput = document.querySelector("[data-product-search]");
  const categoryButtons = document.querySelectorAll("[data-category-filter]");

  let activeCategory = "all";
  let searchTerm = "";

  function renderShopProducts() {
    shopRoot.innerHTML = "";

    const visibleProducts = PRODUCT_CATALOG.filter((product) => {
      const categoryMatch = activeCategory === "all" || product.category === activeCategory;
      const searchMatch = `${product.name} ${product.category}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      return categoryMatch && searchMatch;
    });

    if (!visibleProducts.length) {
      shopRoot.innerHTML = `<p class="empty-state">No products match your search right now.</p>`;
      return;
    }

    visibleProducts.forEach((product) => {
      shopRoot.appendChild(createProductCard(product, { showCategory: true }));
    });
  }

  searchInput.addEventListener("input", (event) => {
    searchTerm = event.target.value.trim();
    renderShopProducts();
  });

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.categoryFilter;
      categoryButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      renderShopProducts();
    });
  });

  renderShopProducts();
}

function initBuilderPage() {
  const tabRoot = document.querySelector("[data-builder-tabs]");
  if (!tabRoot) {
    return;
  }

  const listRoot = document.querySelector("[data-builder-list]");
  const totalEl = document.querySelector("[data-builder-total]");
  const suggestionEl = document.querySelector("[data-style-suggestion]");

  const previewNodes = {
    shirt: document.querySelector("[data-preview-shirt]"),
    pants: document.querySelector("[data-preview-pants]"),
    shoes: document.querySelector("[data-preview-shoes]")
  };

  const saved = readStorage(STORAGE_KEYS.activeOutfit, {
    shirt: null,
    pants: null,
    shoes: null
  });

  const state = {
    activeTab: "shirt",
    selected: {
      shirt: findProductById(saved.shirt),
      pants: findProductById(saved.pants),
      shoes: findProductById(saved.shoes)
    }
  };

  function persistOutfit() {
    writeStorage(STORAGE_KEYS.activeOutfit, {
      shirt: state.selected.shirt?.id || null,
      pants: state.selected.pants?.id || null,
      shoes: state.selected.shoes?.id || null
    });
  }

  function buildSuggestion() {
    const shirt = state.selected.shirt;
    const pants = state.selected.pants;
    const shoes = state.selected.shoes;

    if (!shirt) {
      return "Pick a shirt first and StyleSync will suggest matching pieces.";
    }

    // Rule-based style nudges keep contrast balanced across selected pieces.
    if (shirt.tone === "dark" && pants?.tone === "dark") {
      return "Try a lighter pant for contrast. Sand and oat tones work best with dark shirts.";
    }

    if (shirt.tone === "light" && pants?.tone === "light") {
      return "A dark trouser can anchor this look and add structure.";
    }

    if (pants && shoes && pants.tone === shoes.tone) {
      return "Mix shoe tone slightly for depth. Try graphite with lighter pants or ivory with dark pants.";
    }

    return "Balanced outfit. Add a contrasting shoe tone for a more editorial finish.";
  }

  function renderPreview() {
    ["shirt", "pants", "shoes"].forEach((category) => {
      const product = state.selected[category];
      const imageNode = previewNodes[category];

      if (!imageNode) {
        return;
      }

      if (product) {
        imageNode.src = product.image;
        imageNode.alt = product.name;
        imageNode.classList.add("show");
      } else {
        imageNode.classList.remove("show");
      }
    });

    const total = ["shirt", "pants", "shoes"].reduce((sum, category) => {
      return sum + (state.selected[category]?.price || 0);
    }, 0);

    totalEl.textContent = currency.format(total);
    suggestionEl.textContent = buildSuggestion();
  }

  function renderSelectableProducts() {
    listRoot.innerHTML = "";

    PRODUCT_CATALOG.filter((product) => product.category === state.activeTab).forEach((product) => {
      const button = document.createElement("button");
      button.className = "builder-item";
      button.type = "button";

      const selected = state.selected[state.activeTab]?.id === product.id;
      if (selected) {
        button.classList.add("selected");
      }

      button.innerHTML = `
        <img src="${product.image}" alt="${product.name}" loading="lazy" width="120" height="86" />
        <span>${product.name}</span>
        <strong>${currency.format(product.price)}</strong>
      `;

      button.addEventListener("click", () => {
        state.selected[state.activeTab] = product;
        persistOutfit();
        renderSelectableProducts();
        renderPreview();
      });

      listRoot.appendChild(button);
    });
  }

  tabRoot.querySelectorAll("button").forEach((tabButton) => {
    tabButton.addEventListener("click", () => {
      state.activeTab = tabButton.dataset.builderTab;
      tabRoot.querySelectorAll("button").forEach((button) => button.classList.remove("active"));
      tabButton.classList.add("active");
      renderSelectableProducts();
    });
  });

  document.querySelector("[data-add-outfit]").addEventListener("click", () => {
    const { shirt, pants, shoes } = state.selected;

    if (!shirt || !pants || !shoes) {
      showToast("Complete all three items before adding the outfit");
      return;
    }

    const total = shirt.price + pants.price + shoes.price;
    // Stable ID lets identical outfit bundles merge in cart quantity controls.
    const outfitId = `outfit-${shirt.id}-${pants.id}-${shoes.id}`;

    addCartItem({
      id: outfitId,
      kind: "outfit",
      name: `${shirt.name} + ${pants.name} + ${shoes.name}`,
      image: shirt.image,
      price: total,
      quantity: 1,
      components: [shirt.id, pants.id, shoes.id]
    });

    const savedOutfits = readStorage(STORAGE_KEYS.savedOutfits, []);
    savedOutfits.unshift({
      id: outfitId,
      items: [shirt.id, pants.id, shoes.id],
      total,
      createdAt: Date.now()
    });
    writeStorage(STORAGE_KEYS.savedOutfits, savedOutfits.slice(0, 10));

    showToast("Full outfit added to cart");
  });

  document.querySelector("[data-reset-outfit]").addEventListener("click", () => {
    state.selected = { shirt: null, pants: null, shoes: null };
    persistOutfit();
    renderSelectableProducts();
    renderPreview();
    showToast("Outfit reset");
  });

  renderSelectableProducts();
  renderPreview();
}

function initCartPage() {
  const cartRoot = document.querySelector("[data-cart-items]");
  if (!cartRoot) {
    return;
  }

  const subtotalEl = document.querySelector("[data-cart-subtotal]");
  const shippingEl = document.querySelector("[data-cart-shipping]");
  const totalEl = document.querySelector("[data-cart-total]");
  const checkoutButton = document.querySelector("[data-go-checkout]");

  function renderCart() {
    const cart = getCart();
    cartRoot.innerHTML = "";

    if (!cart.length) {
      cartRoot.innerHTML = `
        <div class="empty-card">
          <h3>Your cart is empty</h3>
          <p>Build an outfit or add products from the shop.</p>
          <a class="btn" href="shop.html">Go to Shop</a>
        </div>
      `;
      checkoutButton.classList.add("disabled");
      checkoutButton.setAttribute("aria-disabled", "true");
    } else {
      checkoutButton.classList.remove("disabled");
      checkoutButton.removeAttribute("aria-disabled");
    }

    cart.forEach((item) => {
      const row = document.createElement("article");
      row.className = "cart-item";
      const details = item.kind === "outfit"
        ? `<p class="cart-tag">Outfit Bundle</p>`
        : `<p class="cart-tag">Single Item</p>`;

      row.innerHTML = `
        <img src="${item.image}" alt="${item.name}" loading="lazy" width="112" height="80" />
        <div class="cart-item-content">
          <div>
            ${details}
            <h3>${item.name}</h3>
            <p class="price">${currency.format(item.price)}</p>
          </div>
          <div class="cart-controls">
            <button type="button" data-action="decrease" data-id="${item.id}">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-action="increase" data-id="${item.id}">+</button>
            <button class="cart-remove" type="button" data-action="remove" data-id="${item.id}">Remove</button>
          </div>
        </div>
      `;

      cartRoot.appendChild(row);
    });

    const totals = cartTotals(cart);
    subtotalEl.textContent = currency.format(totals.subtotal);
    shippingEl.textContent = totals.shipping === 0 ? "Free" : currency.format(totals.shipping);
    totalEl.textContent = currency.format(totals.total);
  }

  cartRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "increase") {
      changeCartQuantity(id, 1);
    }

    if (action === "decrease") {
      changeCartQuantity(id, -1);
    }

    if (action === "remove") {
      removeCartItem(id);
    }

    renderCart();
  });

  checkoutButton.addEventListener("click", (event) => {
    if (checkoutButton.classList.contains("disabled")) {
      event.preventDefault();
      return;
    }

    window.location.href = "checkout.html";
  });

  renderCart();
}

function initCheckoutPage() {
  const summaryRoot = document.querySelector("[data-checkout-summary]");
  if (!summaryRoot) {
    return;
  }

  const cart = getCart();
  if (!cart.length) {
    window.location.href = "cart.html";
    return;
  }

  const totals = cartTotals(cart);

  summaryRoot.innerHTML = cart
    .map((item) => {
      return `
        <li>
          <span>${item.name} x${item.quantity}</span>
          <strong>${currency.format(item.price * item.quantity)}</strong>
        </li>
      `;
    })
    .join("");

  document.querySelector("[data-checkout-total]").textContent = currency.format(totals.total);

  const checkoutForm = document.querySelector("[data-checkout-form]");
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(checkoutForm);
    const order = {
      id: `SS-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: {
        name: formData.get("name"),
        address: formData.get("address"),
        phone: formData.get("phone")
      },
      payment: formData.get("payment"),
      total: totals.total,
      items: cart,
      createdAt: Date.now()
    };

    writeStorage(STORAGE_KEYS.lastOrder, order);
    localStorage.removeItem(STORAGE_KEYS.cart);
    localStorage.removeItem(STORAGE_KEYS.activeOutfit);
    updateNavbarCartCount();

    window.location.href = "success.html";
  });
}

function initSuccessPage() {
  const orderIdNode = document.querySelector("[data-order-id]");
  if (!orderIdNode) {
    return;
  }

  const order = readStorage(STORAGE_KEYS.lastOrder, null);
  if (!order) {
    orderIdNode.textContent = "No recent order found.";
    return;
  }

  orderIdNode.textContent = `Order ${order.id} confirmed · ${currency.format(order.total)}`;
}

function initProductPage() {
  const pageRoot = document.querySelector("[data-product-page]");
  if (!pageRoot) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  const product = findProductById(productId);

  if (!product) {
    window.location.href = "shop.html";
    return;
  }

  const productNameNode = document.querySelector("[data-product-name]");
  const productCategoryNode = document.querySelector("[data-product-category]");
  const productPriceNode = document.querySelector("[data-product-price]");
  const productDescriptionNode = document.querySelector("[data-product-description]");
  const productFitNode = document.querySelector("[data-product-fit]");
  const productMaterialNode = document.querySelector("[data-product-material]");
  const productCareNode = document.querySelector("[data-product-care]");
  const productHighlightsRoot = document.querySelector("[data-product-highlights]");
  const productImageNode = document.querySelector("[data-product-image]");
  const recommendationRoot = document.querySelector("[data-related-products]");

  document.title = `${product.name} - StyleSync`;
  productNameNode.textContent = product.name;
  productCategoryNode.textContent = product.category;
  productPriceNode.textContent = currency.format(product.price);
  productDescriptionNode.textContent = product.description;
  productFitNode.textContent = product.fit;
  productMaterialNode.textContent = product.material;
  productCareNode.textContent = product.care;
  productImageNode.src = product.image;
  productImageNode.alt = product.name;

  productHighlightsRoot.innerHTML = product.highlights
    .map((point) => `<li>${point}</li>`)
    .join("");

  const related = PRODUCT_CATALOG
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 3);

  recommendationRoot.innerHTML = "";
  related.forEach((item) => {
    recommendationRoot.appendChild(createProductCard(item, { showCategory: true }));
  });

  document.querySelector("[data-add-product]").addEventListener("click", () => {
    addCartItem({
      id: `product-${product.id}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: 1,
      kind: "product"
    });

    showToast(`${product.name} added to cart`);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateNavbarCartCount();
  bindGlobalEvents();
  initHomePage();
  initShopPage();
  initBuilderPage();
  initCartPage();
  initCheckoutPage();
  initSuccessPage();
  initProductPage();
});
