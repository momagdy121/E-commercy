/**
 * Products API + shared product helpers used by page scripts.
 */
const productsApi = {
  async getProducts() {
    const { data } = await api.get("/products");
    return Array.isArray(data) ? data.filter(Boolean) : [];
  },
};

function getProductImage(product, fallbackSize = "600/400") {
  const fallback =
    "https://picsum.photos/seed/product-" + (product.id || "x") + "/" + fallbackSize;
  let image = "";

  if (Array.isArray(product.images) && product.images[0]) {
    image = product.images[0];
  } else if (typeof product.images === "string") {
    try {
      const parsed = JSON.parse(product.images);
      image = Array.isArray(parsed) && parsed[0] ? parsed[0] : product.images;
    } catch (_) {
      image = product.images;
    }
  } else if (product.image) {
    image = product.image;
  }

  return image || fallback;
}
