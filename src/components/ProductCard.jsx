import { Link } from "react-router-dom";
import { formatPrice } from "../utils/productUtils";

export default function ProductCard({ product, onAddToCart }) {
  return (
    <article className="product-card">
      {product.image && (
        <div className="product-thumb-wrap">
          <Link to={`/catalog/${product.id}`}>
            <img
              src={product.image}
              alt={product.title}
              className="product-thumb"
              loading="lazy"
            />
          </Link>
        </div>
      )}

      <div className="product-card-top">
        <span className="product-category">{product.category}</span>
        {product.badge && <span className="product-badge">{product.badge}</span>}
      </div>

      <h3 className="product-title">
        <Link to={`/catalog/${product.id}`}>{product.title}</Link>
      </h3>

      <p className="product-desc">{product.description}</p>

      <div className="product-price-row">
        <span className="product-price">{formatPrice(product.price)}</span>
        {product.oldPrice && (
          <span className="product-old-price">{formatPrice(product.oldPrice)}</span>
        )}
      </div>

      <div className="product-stock">
        {product.inStock ? (
          <span className="in-stock">В наличии</span>
        ) : (
          <span className="out-of-stock">Нет в наличии</span>
        )}
      </div>

      <div className="product-actions">
        <Link to={`/catalog/${product.id}`} className="btn btn-secondary">
          Подробнее
        </Link>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!product.inStock}
          onClick={() => onAddToCart(product)}
        >
          В корзину
        </button>
      </div>
    </article>
  );
}
