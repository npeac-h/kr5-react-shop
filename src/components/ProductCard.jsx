import { Link } from "react-router-dom";
import { formatPrice, getDiscountPercent } from "../utils/productUtils";

export default function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  onToggleCompare,
  onToggleFavorite,
  isFavorite = false,
  isCompared = false,
}) {
  const imageSrc = product.image
    ? `${import.meta.env.BASE_URL}${product.image.replace(/^\//, "")}`
    : "";

  const discount = getDiscountPercent(product.price, product.oldPrice);

  return (
    <article className="product-card">
      {product.image && (
        <div className="product-thumb-wrap">
          <Link to={`/catalog/${product.id}`}>
            <img
              src={imageSrc}
              alt={product.title}
              className="product-thumb"
              loading="lazy"
            />
          </Link>
          {discount && <span className="product-discount-badge">-{discount}%</span>}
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
        {onQuickView ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onQuickView(product)}
          >
            Быстрый просмотр
          </button>
        ) : (
          <Link to={`/catalog/${product.id}`} className="btn btn-secondary btn-sm">
            Подробнее
          </Link>
        )}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!product.inStock}
          onClick={() => onAddToCart(product)}
        >
          В корзину
        </button>
        {onToggleCompare && (
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${isCompared ? "is-active" : ""}`}
            onClick={() => onToggleCompare(product)}
            aria-pressed={isCompared}
          >
            {isCompared ? "В сравнении" : "Сравнить"}
          </button>
        )}
        {onToggleFavorite && (
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${isFavorite ? "is-active" : ""}`}
            onClick={() => onToggleFavorite(product)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        )}
      </div>
    </article>
  );
}