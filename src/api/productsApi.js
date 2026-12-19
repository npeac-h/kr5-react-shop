const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function getProducts(filters = {}) {
  const { search = "", category = "Все", inStock = false, sort = "default" } = filters;

  let items = [];
  if (API_BASE) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category && category !== "Все") params.set("category", category);
    if (inStock) params.set("inStock", "true");
    if (sort && sort !== "default") params.set("sort", sort);

    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    if (!res.ok) throw new Error("Не удалось загрузить каталог с сервера");
    items = await res.json();
    return Array.isArray(items) ? items : [];
  }

  const res = await fetch(`${import.meta.env.BASE_URL}products.json`);
  if (!res.ok) throw new Error("Не удалось загрузить локальный каталог");
  items = await res.json();
  if (!Array.isArray(items)) return [];

  const q = search.trim().toLowerCase();
  const filtered = items.filter((p) => {
    if (category && category !== "Все" && p.category !== category) return false;
    if (inStock && !p.inStock) return false;
    if (q) {
      const text = `${p.title || ""} ${p.category || ""} ${p.description || ""}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  if (sort === "price_asc") return [...filtered].sort((a, b) => a.price - b.price);
  if (sort === "price_desc") return [...filtered].sort((a, b) => b.price - a.price);
  return filtered;
}

export async function getProductById(productId) {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(productId)}`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback к локальному каталогу
    }
  }

  const items = await getProducts();
  return items.find((item) => String(item.id) === String(productId)) || null;
}

export function calculateCartFallback({ items = [], promoCode = "", bundleDiscount = false }) {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(0, Number(item.quantity) || 0),
    0
  );
  const bundle = bundleDiscount && subtotal > 0 ? Math.floor((subtotal * 10) / 100) : 0;
  const normalizedPromo = promoCode.trim().toUpperCase();
  const appliedPromo = normalizedPromo === "HOME10" && subtotal > 0 ? "HOME10" : "";
  const promo = appliedPromo ? Math.floor(((subtotal - bundle) * 10) / 100) : 0;

  const discountedSubtotal = Math.max(0, subtotal - bundle - promo);
  const freeDeliveryThreshold = 3000;
  const freeDelivery = discountedSubtotal >= freeDeliveryThreshold || discountedSubtotal === 0;
  const deliveryFee = freeDelivery ? 0 : 350;
  const freeDeliveryLeft = freeDelivery ? 0 : freeDeliveryThreshold - discountedSubtotal;

  return {
    subtotal,
    bundleDiscount: bundle,
    promoDiscount: promo,
    deliveryFee,
    freeDelivery,
    freeDeliveryLeft,
    total: discountedSubtotal + deliveryFee,
    appliedPromo,
  };
}

export async function calculateCart(payload) {
  if (!API_BASE) {
    return calculateCartFallback(payload);
  }
  try {
    const res = await fetch(`${API_BASE}/api/cart/calculate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Ошибка расчёта корзины");
    return await res.json();
  } catch {
    return calculateCartFallback(payload);
  }
}

export async function submitOrder(orderPayload) {
  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback для статического деплоя без запущенного бэкенда
    }
  }

  const orderNumber = `TPL-${Date.now().toString().slice(-6)}`;
  return {
    id: orderNumber,
    orderNumber,
    status: "accepted",
    createdAt: new Date().toISOString(),
    ...orderPayload,
  };
}