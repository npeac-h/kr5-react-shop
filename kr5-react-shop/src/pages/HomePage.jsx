import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/productsApi";
import ProductList from "../components/ProductList";

export default function HomePage({ onAddToCart }) {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProducts()
      .then((items) => {
        if (!active) return;
        const hits = items.filter((item) => item.badge === "Хит" || item.badge === "Новинка");
        setFeatured(hits.slice(0, 3));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Ошибка загрузки товаров");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <section className="hero">
        <h1>Товары для тёплого и уютного дома</h1>
        <p>
          Лаконичный каталог светильников, ароматов, текстиля и посуды. Выбирайте товары в каталоге,
          добавляйте в корзину или оставьте заявку на подбор.
        </p>
        <div className="hero-actions">
          <Link to="/catalog" className="btn btn-primary">
            Перейти в каталог
          </Link>
          <Link to="/order" className="btn btn-secondary">
            Оставить заявку
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Популярное и новинки</h2>
          <Link to="/catalog" className="text-link">
            Все товары →
          </Link>
        </div>

        {loading && <p className="status-message">Загрузка товаров...</p>}
        {error && <p className="error-banner">{error}</p>}
        {!loading && !error && (
          <ProductList products={featured} onAddToCart={onAddToCart} />
        )}
      </section>
    </div>
  );
}
