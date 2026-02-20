/**
 * Home / products page. Handles: logout, cart sidebar, search, category filters,
 * product grid, pagination, add-to-cart, checkout. Requires auth.
 */
(function () {
  // ================= AUTH / LOGOUT =================
  const logoutBtn = document.getElementById("logout-btn");

  if (logoutBtn && window.auth) {
    logoutBtn.addEventListener("click", function () {
      try {
        auth.logout();
      } catch (_) {}
      window.location.replace("login.html");
    });
  }

  // ================= CART SIDEBAR FUNCTIONALITY =================
  const cartSidebar = document.getElementById("cart-sidebar");
  const cartOverlay = document.getElementById("cart-overlay");
  const openCartBtn = document.getElementById("open-cart-btn");
  const closeCartBtn = document.getElementById("close-cart");
  const cartItemsList = document.getElementById("cart-items-list");
  const cartEmptyMsg = document.getElementById("cart-empty-msg");
  const cartSidebarTotal = document.getElementById("cart-sidebar-total");
  const cartCountEl = document.getElementById("cart-count");
  const checkoutBtn = document.getElementById("checkout-btn");

  // Open Cart
  function openCart() {
    cartSidebar.classList.add("active");
    cartOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  // Close Cart
  function closeCart() {
    cartSidebar.classList.remove("active");
    cartOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  // Event Listeners
  if (openCartBtn) {
    openCartBtn.addEventListener("click", openCart);
  }

  if (closeCartBtn) {
    closeCartBtn.addEventListener("click", closeCart);
  }

  if (cartOverlay) {
    cartOverlay.addEventListener("click", closeCart);
  }

  // ================= MAIN APP CODE =================

  const searchInput = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  const heroCategoriesEl = document.querySelector(".hero-categories");
  const productGrid = document.getElementById("product-grid");
  const noResults = document.getElementById("no-results");
  const loadingEl = document.getElementById("loading");
  const paginationEl = document.getElementById("pagination");
  const PAGE_SIZE = 10;

  let allProducts = [];
  let cartItems = [];
  let query = { search: "", category: null, page: 1 };

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function getQueryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const parsedPage = Number(params.get("page") || "1");
    const page =
      Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    return {
      search: params.get("search") || "",
      category: params.get("category") || null,
      page: page,
    };
  }

  function setUrlQuery() {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.category) params.set("category", query.category);
    if (query.page && query.page > 1) params.set("page", String(query.page));
    const qs = params.toString();
    const url = qs ? "?" + qs : window.location.pathname;
    window.history.replaceState({}, "", url);
  }

  // ================= HERO CATEGORIES =================
  function initHeroCategories() {
    if (!heroCategoriesEl) return;

    const categoryButtons = heroCategoriesEl.querySelectorAll(".hero-cat");

    categoryButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        // Remove active from all buttons
        categoryButtons.forEach((b) => b.classList.remove("active"));

        // Add active to clicked button
        this.classList.add("active");

        // Update query (All = null, others = category id)
        if (index === 0) {
          query.category = null; // All
        } else {
          query.category = String(index); // 1=Clothes, 2=Electronics, etc.
        }

        query.page = 1;
        setUrlQuery();
        render();
      });
    });
  }

  // ================= SEARCH FUNCTIONALITY =================
  function initSearch() {
    query = getQueryFromUrl();
    if (searchInput) searchInput.value = query.search;

    // Function to perform search
    function performSearch() {
      query.search = searchInput.value.trim();
      query.page = 1;
      setUrlQuery();
      render();
    }

    // Search on button click
    if (searchBtn) {
      searchBtn.addEventListener("click", performSearch);
    }

    // Search on Enter key
    if (searchInput) {
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          performSearch();
        }
      });
    }
  }

  // ================= PRODUCT FUNCTIONS =================
  function filterProducts(products, query) {
    let filtered = products;

    // Filter by search
    if (query.search) {
      const searchLower = query.search.toLowerCase();
      filtered = filtered.filter(function (p) {
        const title = (p.title || "").toLowerCase();
        const desc = (p.description || "").toLowerCase();
        return title.includes(searchLower) || desc.includes(searchLower);
      });
    }

    // Filter by category
    if (query.category) {
      const catId = Number(query.category);
      filtered = filtered.filter(function (p) {
        return p.category && p.category.id === catId;
      });
    }

    return filtered;
  }

  function renderProducts(list) {
    if (loadingEl) loadingEl.classList.add("hidden");
    if (!productGrid) return;

    if (list.length === 0) {
      productGrid.innerHTML = "";
      if (noResults) noResults.classList.remove("hidden");
      return;
    }
    if (noResults) noResults.classList.add("hidden");

    const title = (p) => escapeHtml(p.title || "");
    const price = (p) =>
      p.price != null ? Number(p.price).toLocaleString() : "0";

    productGrid.innerHTML = list
      .map(function (p) {
        const img = getProductImage(p);
        return (
          '<article class="product-card" data-product-id="' +
          p.id +
          '" style="cursor: pointer;">' +
          '<div class="product-image-wrapper">' +
          '<img src="' +
          escapeHtml(img) +
          '" alt="' +
          escapeHtml(p.title || "Product image") +
          '" loading="lazy" onerror="this.onerror=null;this.src=\'https://picsum.photos/seed/fallback-' +
          String(p.id || "x") +
          "/600/400';\">" +
          '<div class="product-overlay">' +
          '<span class="product-overlay-text">View Details</span>' +
          "</div>" +
          "</div>" +
          '<div class="product-info">' +
          '<p class="product-price">$ ' +
          price(p) +
          "</p>" +
          '<div class="product-header">' +
          '<p class="product-title">' +
          title(p) +
          "</p>" +
          '<button type="button" class="cart-icon-btn" data-id="' +
          p.id +
          '" title="Add to cart">' +
          '<i class="fa-solid fa-cart-shopping"></i>' +
          "</button>" +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderPagination(totalItems) {
    if (!paginationEl) return;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

    if (totalItems === 0) {
      paginationEl.innerHTML = "";
      return;
    }

    if (query.page > totalPages) query.page = totalPages;

    const prevDisabled = query.page <= 1 ? " disabled" : "";
    const nextDisabled = query.page >= totalPages ? " disabled" : "";
    paginationEl.innerHTML =
      '<button type="button" class="page-btn" data-page="' +
      (query.page - 1) +
      '"' +
      prevDisabled +
      ">Previous</button>" +
      '<span class="page-info">Page ' +
      query.page +
      " of " +
      totalPages +
      "</span>" +
      '<button type="button" class="page-btn" data-page="' +
      (query.page + 1) +
      '"' +
      nextDisabled +
      ">Next</button>";

    paginationEl.querySelectorAll(".page-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (this.disabled) return;
        const target = Number(this.dataset.page || "1");
        query.page = Math.min(Math.max(target, 1), totalPages);
        setUrlQuery();
        render();
      });
    });
  }

  function render() {
    const list = filterProducts(allProducts, query);
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (!query.page || query.page < 1) query.page = 1;
    if (query.page > totalPages) query.page = totalPages;
    const start = (query.page - 1) * PAGE_SIZE;
    const paginated = list.slice(start, start + PAGE_SIZE);
    renderProducts(paginated);
    renderPagination(list.length);
  }

  // ================= CART FUNCTIONS =================
  function renderCart() {
    // Update cart count badge
    const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountEl) {
      cartCountEl.textContent = totalItems;
    }

    // Update cart sidebar
    if (!cartItemsList || !cartSidebarTotal) return;

    if (!cartItems.length) {
      if (cartEmptyMsg) cartEmptyMsg.style.display = "block";
      cartItemsList.innerHTML = "";
      cartSidebarTotal.textContent = "$ 0";
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    if (cartEmptyMsg) cartEmptyMsg.style.display = "none";
    if (checkoutBtn) checkoutBtn.disabled = false;

    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * item.qty,
      0,
    );
    cartSidebarTotal.textContent = "$ " + total.toLocaleString();

    cartItemsList.innerHTML = cartItems
      .map(function (item) {
        const img =
          item.image || "https://picsum.photos/seed/" + item.id + "/200";
        return (
          '<li class="cart-item">' +
          '<img src="' +
          escapeHtml(img) +
          '" alt="' +
          escapeHtml(item.title) +
          '" class="cart-item-image" />' +
          '<div class="cart-item-details">' +
          '<p class="cart-item-title">' +
          escapeHtml(item.title) +
          "</p>" +
          '<p class="cart-item-price">$ ' +
          Number(item.price).toLocaleString() +
          "</p>" +
          '<div class="cart-item-qty">' +
          '<button type="button" class="qty-btn" data-id="' +
          item.id +
          '" data-action="decrease">-</button>' +
          "<span>" +
          item.qty +
          "</span>" +
          '<button type="button" class="qty-btn" data-id="' +
          item.id +
          '" data-action="increase">+</button>' +
          "</div>" +
          "</div>" +
          '<button type="button" class="remove-cart-btn" data-id="' +
          item.id +
          '">' +
          '<i class="fa-solid fa-trash"></i>' +
          "</button>" +
          "</li>"
        );
      })
      .join("");

    // Attach event listeners for qty buttons and remove buttons
    cartItemsList.querySelectorAll(".qty-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = Number(this.dataset.id);
        const action = this.dataset.action;
        updateCartQty(id, action === "increase" ? 1 : -1);
      });
    });

    cartItemsList.querySelectorAll(".remove-cart-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = Number(this.dataset.id);
        removeFromCart(id);
      });
    });
  }

  function addToCart(productId) {
    const product = allProducts.find(function (p) {
      return p.id === productId;
    });
    if (!product) return;

    const found = cartItems.find(function (item) {
      return item.id === productId;
    });

    if (found) {
      found.qty += 1;
    } else {
      cartItems.push({
        id: product.id,
        title: product.title || "Product",
        price: Number(product.price) || 0,
        image: getProductImage(product),
        qty: 1,
      });
    }

    renderCart();
  }

  function updateCartQty(productId, change) {
    const item = cartItems.find(function (i) {
      return i.id === productId;
    });
    if (!item) return;

    item.qty += change;
    if (item.qty <= 0) {
      removeFromCart(productId);
    } else {
      renderCart();
    }
  }

  function removeFromCart(productId) {
    cartItems = cartItems.filter(function (item) {
      return item.id !== productId;
    });
    renderCart();
  }

  function initCartEvents() {
    if (productGrid) {
      productGrid.addEventListener("click", function (e) {
        // Check if cart button or its child was clicked
        const btn = e.target.closest(".cart-icon-btn");
        if (btn) {
          e.stopPropagation(); // Prevent card click
          const id = Number(btn.dataset.id || "0");
          if (id) {
            addToCart(id);
          }
          return;
        }

        // If card was clicked (but not the cart button)
        const card = e.target.closest(".product-card");
        if (card && !btn) {
          const productId = card.dataset.productId;
          if (productId) {
            window.location.href = "product-details.html?id=" + productId;
          }
        }
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        if (!cartItems.length) {
          alert("Cart is empty.");
          return;
        }
        alert("Purchase successful! Thank you for your order.");
        cartItems = [];
        renderCart();
        closeCart();
      });
    }
  }

  // ================= INITIALIZATION =================
  (async function init() {
    if (!auth.requireAuth()) return;
    await auth.loadProfile();
    if (!auth.isAuthenticated()) return;

    if (loadingEl) loadingEl.classList.remove("hidden");
    try {
      allProducts = await productsApi.getProducts();
    } catch (_) {
      if (productGrid)
        productGrid.innerHTML =
          "<p class='error-msg'>Failed to load products.</p>";
      if (loadingEl) loadingEl.classList.add("hidden");
      return;
    }

    initHeroCategories();
    initCartEvents();
    initSearch();
    render();
    renderCart();
  })();
})();
