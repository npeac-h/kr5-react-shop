import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductById } from "../api/productsApi";
import { formatPrice, getDiscountPercent } from "../utils/productUtils";
import useRecentlyViewed from "../hooks/useRecentlyViewed";

export default function ProductPage({ onAddToCart }) {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addViewed } = useRecentlyViewed();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getProductById(productId)
      .then((item) => {
        if (!active) return;
        setProduct(item);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Ошибка загрузки товара");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (product?.id) {
      addViewed(product.id);
    }
  }, [product, addViewed]);

  if (loading) {
    return (
      <div className="page">
        <p className="status-message">Загрузка товара...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <p className="error-banner">{error}</p>
        <Link to="/catalog" className="btn btn-secondary">
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page not-found-box">
        <h1>Товар не найден</h1>
        <p>Товар с идентификатором «{productId}» отсутствует в каталоге.</p>
        <Link to="/catalog" className="btn btn-primary">
          Перейти в каталог
        </Link>
      </div>
    );
  }

  const imageSrc = product.image
    ? `${import.meta.env.BASE_URL}${product.image.replace(/^\//, "")}`
    : "";

  const discount = getDiscountPercent(product.price, product.oldPrice);

  return (
    <div className="page">
      <Link to="/catalog" className="text-link back-link">
        ← Назад в каталог
      </Link>

      <div className="product-detail product-detail-layout">
        {product.image && (
          <div className="product-detail-media">
            <img
              src={imageSrc}
              alt={product.title}
              className="product-detail-image"
            />
            {discount && (
              <span className="product-discount-badge product-discount-badge--detail">
                -{discount}%
              </span>
            )}
          </div>
        )}

        <div className="product-detail-body">
          <div className="product-detail-meta">
            <span className="product-category">{product.category}</span>
            {product.badge && <span className="product-badge">{product.badge}</span>}
          </div>

          <h1>{product.title}</h1>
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

          <div className="product-stock">
            {product.inStock ? (
              <span className="in-stock">В наличии</span>
            ) : (
              <span className="out-of-stock">Нет в наличии</span>
            )}
          </div>

          <div className="product-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!product.inStock}
              onClick={() => onAddToCart(product)}
            >
              Добавить в корзину
            </button>
            <Link to="/order" className="btn btn-secondary">
              Оформить заявку
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}