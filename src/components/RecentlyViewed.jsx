import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/productsApi";
import { formatPrice, getDiscountPercent } from "../utils/productUtils";

export default function RecentlyViewed({ ids }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!ids.length) {
      setProducts([]);
      return;
    }
    let active = true;
    getProducts()
      .then((items) => {
        if (!active) return;
        const byId = new Map(items.map((p) => [p.id, p]));
        const ordered = ids.map((id) => byId.get(id)).filter(Boolean);
        setProducts(ordered);
      })
      .catch(() => {
        if (active) setProducts([]);
      });
    return () => {
      active = false;
    };
  }, [ids]);

  if (!products.length) return null;

  return (
    <section className="section recently-viewed">
      <div className="section-header">
        <h2>Вы недавно смотрели</h2>
        <Link to="/catalog" className="text-link">
          Весь каталог →
        </Link>
      </div>
      <div className="recently-viewed-grid">
        {products.map((product) => {
          const discount = getDiscountPercent(product.price, product.oldPrice);
          const imageSrc = product.image
            ? `${import.meta.env.BASE_URL}${product.image.replace(/^\//, "")}`
            : "";
          return (
            <Link
              key={product.id}
              to={`/catalog/${product.id}`}
              className="recently-viewed-card"
            >
              <div className="recently-viewed-thumb-wrap">
                {product.image && (
                  <img
                    src={imageSrc}
                    alt={product.title}
                    className="recently-viewed-thumb"
                    loading="lazy"
                  />
                )}
                {discount && (
                  <span className="product-discount-badge">-{discount}%</span>
                )}
              </div>
              <div className="recently-viewed-info">
                <span className="recently-viewed-title">{product.title}</span>
                <span className="recently-viewed-price">
                  {formatPrice(product.price)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}