/**
 * Product details page. Handles: logout, load product by id from URL, image gallery, add-to-cart (localStorage), related products. Requires auth.
 */
(function () {
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn && window.auth) {
    logoutBtn.addEventListener("click", function () {
      try {
        auth.logout();
      } catch (_) {}
      window.location.replace("login.html");
    });
  }

  const productDetailsContainer = document.getElementById("product-details-container");
  const loadingEl = document.getElementById("loading");
  const errorEl = document.getElementById("error-message");
  const productImagesContainer = document.getElementById("product-thumbnails");
  const mainProductImage = document.getElementById("main-product-image");
  const productTitleEl = document.getElementById("product-title");
  const productPriceEl = document.getElementById("product-price");
  const productDescriptionEl = document.getElementById("product-description");
  const productCategoryEl = document.getElementById("product-category");
  const addToCartBtn = document.getElementById("add-to-cart-btn");
  const relatedProductsGrid = document.getElementById("related-products-grid");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");

  let currentProduct = null;
  let cartItems = [];
  let currentImageIndex = 0;
  let productImages = [];

  function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value || "";
    return div.innerHTML;
  }

  function getProductIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("id");
  }

  function parseImages(images) {
    if (Array.isArray(images) && images.length) return images;
    if (typeof images === "string") {
      try {
        const parsed = JSON.parse(images);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      } catch (_) {}
      return [images];
    }
    return ["https://picsum.photos/seed/default/800/600"];
  }

  function updateImageDisplay() {
    if (mainProductImage && productImages[currentImageIndex]) {
      mainProductImage.src = productImages[currentImageIndex];
    }

    if (!productImagesContainer) return;
    productImagesContainer.querySelectorAll(".thumbnail-item").forEach(function (thumb, index) {
      thumb.classList.toggle("active", index === currentImageIndex);
    });
  }

  function changeImage(direction) {
    if (!productImages.length) return;
    currentImageIndex = (currentImageIndex + direction + productImages.length) % productImages.length;
    updateImageDisplay();
  }

  function renderProductImages(images) {
    productImages = parseImages(images);
    currentImageIndex = 0;

    if (mainProductImage) {
      mainProductImage.src = productImages[0];
      mainProductImage.onerror = function () {
        this.src = "https://picsum.photos/seed/fallback/800/600";
      };
    }

    if (productImagesContainer) {
      productImagesContainer.innerHTML = productImages
        .map(function (img, index) {
          return (
            '<div class="thumbnail-item ' +
            (index === 0 ? "active" : "") +
            '" data-index="' +
            index +
            '">' +
            '<img src="' +
            escapeHtml(img) +
            '" alt="Thumbnail ' +
            (index + 1) +
            '" onerror="this.src=\'https://picsum.photos/seed/fallback/200/200\'" />' +
            "</div>"
          );
        })
        .join("");
    }
  }

  function renderProductDetails(product) {
    if (!product) return;
    currentProduct = product;

    if (productTitleEl) productTitleEl.textContent = product.title || "Product";
    if (productPriceEl) {
      const price = product.price != null ? Number(product.price).toLocaleString() : "0";
      productPriceEl.textContent = "$ " + price;
    }
    if (productDescriptionEl) {
      productDescriptionEl.textContent = product.description || "No description available.";
    }
    if (productCategoryEl && product.category) {
      productCategoryEl.innerHTML =
        '<span class="category-badge">' + escapeHtml(product.category.name || "Uncategorized") + "</span>";
    }

    renderProductImages(product.images);
  }

  async function loadRelatedProducts(categoryId, currentProductId) {
    if (!relatedProductsGrid) return;

    try {
      const response = await api.get("/products?categoryId=" + categoryId + "&limit=4");
      let related = Array.isArray(response.data) ? response.data : [];
      related = related.filter(function (product) {
        return product.id !== currentProductId;
      }).slice(0, 4);

      if (!related.length) {
        relatedProductsGrid.innerHTML = "<p>No related products found.</p>";
        return;
      }

      relatedProductsGrid.innerHTML = related
        .map(function (product) {
          const image = getProductImage(product);
          const title = escapeHtml(product.title || "");
          const price = product.price != null ? Number(product.price).toLocaleString() : "0";

          return (
            '<article class="related-product-card" data-id="' +
            product.id +
            '">' +
            '<div class="related-product-image">' +
            '<img src="' +
            escapeHtml(image) +
            '" alt="' +
            escapeHtml(product.title || "Product") +
            '" onerror="this.onerror=null;this.src=\'https://picsum.photos/seed/fallback-' +
            product.id +
            "/600/400\';" +
            '" />' +
            "</div>" +
            '<div class="related-product-info">' +
            '<p class="related-product-title">' +
            title +
            "</p>" +
            '<p class="related-product-price">$ ' +
            price +
            "</p>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    } catch (_) {
      relatedProductsGrid.innerHTML = "<p>Failed to load related products.</p>";
    }
  }

  function addToCart(product) {
    if (!product) return;

    const found = cartItems.find(function (item) {
      return item.id === product.id;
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

    localStorage.setItem("cart", JSON.stringify(cartItems));
    alert("Product added to cart!");
  }

  function showError(message) {
    if (loadingEl) loadingEl.classList.add("hidden");
    if (productDetailsContainer) productDetailsContainer.classList.add("hidden");
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove("hidden");
    }
  }

  function initUiEvents() {
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        changeImage(-1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        changeImage(1);
      });
    }

    if (productImagesContainer) {
      productImagesContainer.addEventListener("click", function (event) {
        const thumb = event.target.closest(".thumbnail-item");
        if (!thumb) return;

        const index = Number(thumb.dataset.index || "0");
        if (!Number.isNaN(index)) {
          currentImageIndex = index;
          updateImageDisplay();
        }
      });
    }

    if (relatedProductsGrid) {
      relatedProductsGrid.addEventListener("click", function (event) {
        const card = event.target.closest(".related-product-card");
        if (!card) return;

        const productId = card.dataset.id;
        if (productId) {
          window.location.href = "product-details.html?id=" + productId;
        }
      });
    }

    if (addToCartBtn) {
      addToCartBtn.addEventListener("click", function () {
        addToCart(currentProduct);
      });
    }
  }

  async function init() {
    if (!auth.requireAuth()) return;
    await auth.loadProfile();
    if (!auth.isAuthenticated()) return;

    const productId = getProductIdFromUrl();
    if (!productId) {
      showError("Product ID is missing.");
      return;
    }

    if (loadingEl) loadingEl.classList.remove("hidden");

    try {
      const response = await api.get("/products/" + productId);
      const product = response.data;

      if (!product || !product.id) {
        showError("Product not found.");
        return;
      }

      if (loadingEl) loadingEl.classList.add("hidden");
      if (productDetailsContainer) productDetailsContainer.classList.remove("hidden");

      renderProductDetails(product);
      if (product.category && product.category.id) {
        await loadRelatedProducts(product.category.id, product.id);
      }
    } catch (_) {
      showError("Failed to load product details.");
    }
  }

  const savedCart = localStorage.getItem("cart");
  if (savedCart) {
    try {
      cartItems = JSON.parse(savedCart);
    } catch (_) {
      cartItems = [];
    }
  }

  initUiEvents();
  init();
})();
