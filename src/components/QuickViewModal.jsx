import { Link } from "react-router-dom";
import { formatPrice, getDiscountPercent } from "../utils/productUtils";

export default function QuickViewModal({ product, onClose, onAddToCart }) {
  if (!product) return null;

  const discount = getDiscountPercent(product.price, product.oldPrice);
  const imageSrc = product.image
    ? `${import.meta.env.BASE_URL}${product.image.replace(/^\//, "")}`
    : "";

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>

        <div className="quick-view-grid">
          {imageSrc && (
            <div className="product-detail-media">
              <img src={imageSrc} alt={product.title} className="product-detail-image" />
              {discount && <span className="product-discount-badge">-{discount}%</span>}
            </div>
          )}

          <div className="product-detail-body">
            <span className="product-category">{product.category}</span>
            <h2>{product.title}</h2>
            <p className="product-detail-desc">{product.description}</p>
            {product.spec && (
              <p className="product-spec">
                <strong>Характеристики:</strong> {product.spec}
              </p>
            )}
            {product.rating && (
              <p className="product-rating">
                <strong>Рейтинг:</strong> {product.rating} / 5
              </p>
            )}
            <div className="product-price-row">
              <span className="product-price">{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <span className="product-old-price">{formatPrice(product.oldPrice)}</span>
              )}
            </div>
            <div className="product-actions">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!product.inStock}
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
              >
                В корзину
              </button>
              <Link to={`/catalog/${product.id}`} className="btn btn-secondary" onClick={onClose}>
                Страница товара
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}