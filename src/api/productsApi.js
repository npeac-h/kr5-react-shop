const API_BASE_URL = import.meta.env.VITE_API_URL?.trim() || "";

function applyClientFilters(list, { search = "", category = "Все", sort = "" } = {}) {
  let result = [...list];

  if (category && category !== "Все") {
    result = result.filter(
      (item) => item.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter((item) => item.title.toLowerCase().includes(q));
  }

  if (sort === "price-asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === "title-asc") {
    result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  }

  return result;
}

export async function getProducts(params = {}) {
  if (API_BASE_URL) {
    try {
      const qs = new URLSearchParams();
      if (params.search) qs.set("search", params.search);
      if (params.category && params.category !== "Все") qs.set("category", params.category);
      if (params.sort) qs.set("sort", params.sort);

      const queryString = qs.toString();
      const url = `${API_BASE_URL}/api/products${queryString ? `?${queryString}` : ""}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      // Fallback на локальный JSON, если Go-сервер не запущен
    }
  }

  const res = await fetch("/products.json");
  if (!res.ok) {
    throw new Error("Не удалось загрузить каталог товаров");
  }
  const data = await res.json();
  return applyClientFilters(data, params);
}

export async function getProductById(productId) {
  const numericId = Number(productId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  if (API_BASE_URL) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${numericId}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      // Fallback на локальный JSON
    }
  }

  const res = await fetch("/products.json");
  if (!res.ok) {
    throw new Error("Не удалось загрузить данные товара");
  }
  const data = await res.json();
  return data.find((item) => Number(item.id) === numericId) || null;
}

export async function submitOrder(orderPayload) {
  if (API_BASE_URL) {
    const res = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.error || "Ошибка при отправке заявки");
      err.fields = data.fields || {};
      throw err;
    }
    return data;
  }

  return {
    id: Date.now(),
    ...orderPayload,
    createdAt: new Date().toISOString(),
  };
}
