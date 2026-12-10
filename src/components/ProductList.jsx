import ProductCard from "./ProductCard";

export default function ProductList({ products, onAddToCart }) {
  if (!products.length) {
    return (
      <div className="empty-state">
        <p>По заданным параметрам товары не найдены.</p>
      </div>
    );
  }

  return (
    <div className="products-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
