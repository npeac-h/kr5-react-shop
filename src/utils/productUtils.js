export function formatPrice(price) {
  return new Intl.NumberFormat("ru-RU").format(Number(price) || 0) + " ₽";
}

export function getCategories(products) {
  const unique = new Set(products.map((item) => item.category).filter(Boolean));
  return ["Все", ...Array.from(unique)];
}

export function getDiscountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return null;
  const percent = Math.round(((oldPrice - price) / oldPrice) * 100);
  return percent > 0 ? percent : null;
}