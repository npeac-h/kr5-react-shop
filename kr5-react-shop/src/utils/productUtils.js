export function formatPrice(price) {
  return new Intl.NumberFormat("ru-RU").format(Number(price) || 0) + " ₽";
}

export function getCategories(products) {
  const unique = new Set(products.map((item) => item.category).filter(Boolean));
  return ["Все", ...Array.from(unique)];
}
