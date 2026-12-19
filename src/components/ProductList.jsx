import ProductCard from "./ProductCard";

export default function ProductList({
  products,
  onAddToCart,
  onQuickView,
  onToggleCompare,
  onToggleFavorite,
  favorites = [],
  compareItems = [],
}) {
  if (!products.length) {
    return (
      <div className="empty-state">
        <p>По заданным параметрам товары не найдены.</p>
      </div>
    );
  }

  const favoriteIds = new Set(favorites.map((item) => String(item.id)));
  const compareIds = new Set(compareItems.map((item) => String(item.id)));

  return (
    <div className="products-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
          onToggleCompare={onToggleCompare}
          onToggleFavorite={onToggleFavorite}
          isFavorite={favoriteIds.has(String(product.id))}
          isCompared={compareIds.has(String(product.id))}
        />
      ))}
    </div>
  );
}