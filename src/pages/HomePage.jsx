import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/productsApi";
import { formatPrice } from "../utils/productUtils";
import ProductList from "../components/ProductList";

const REVIEWS = [
  {
    id: 1,
    author: "Мария К.",
    text: "Удобный каталог и быстрая обратная связь по заявке. Лампа и кружка отлично подошли для рабочего места.",
  },
  {
    id: 2,
    author: "Дмитрий С.",
    text: "Понравилась фильтрация по категориям и корзина с подсчётом суммы. Всё работает без перезагрузки страницы.",
  },
];

const HOME_FAQ = [
  {
    q: "Как оформить заказ или заявку?",
    a: "Добавьте товары в корзину или перейдите на страницу «Заявка», заполните контактные данные и подтвердите согласие.",
  },
  {
    q: "Где посмотреть ответы на частые вопросы и контакты?",
    a: "Для подробной информации откройте разделы «FAQ» и «Контакты» в верхнем меню.",
  },
];

export default function HomePage({ onAddToCart }) {
  const [allProducts, setAllProducts] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProducts()
      .then((items) => {
        if (!active) return;
        setAllProducts(items);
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

  const galleryProducts = allProducts.filter((item) => Boolean(item.image)).slice(0, 6);

  return (
    <div className="page">
      <section className="hero hero-with-media">
        <div className="hero-content">
          <h1>Интернет-магазин товаров для дома</h1>
          <p>
            SPA-версия проекта из КР №4 на React: каталог товаров, карточка товара, форма заявки,
            корзина, FAQ и контакты.
          </p>
          <div className="hero-actions">
            <Link to="/catalog" className="btn btn-primary">
              Перейти в каталог
            </Link>
            <Link to="/order" className="btn btn-secondary">
              Оставить заявку
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Популярные товары и новинки</h2>
          <Link to="/catalog" className="text-link">
            Весь каталог →
          </Link>
        </div>

        {loading && <p className="status-message">Загрузка товаров...</p>}
        {error && <p className="error-banner">{error}</p>}
        {!loading && !error && (
          <ProductList products={featured} onAddToCart={onAddToCart} />
        )}
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Отзывы покупателей</h2>
        </div>
        <div className="info-grid">
          {REVIEWS.map((item) => (
            <article key={item.id} className="info-card">
              <p className="info-text">«{item.text}»</p>
              <strong className="info-author">{item.author}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Частые вопросы</h2>
          <Link to="/faq" className="text-link">
            Все вопросы →
          </Link>
        </div>
        <div className="info-grid">
          {HOME_FAQ.map((item, idx) => (
            <article key={idx} className="info-card">
              <h3>{item.q}</h3>
              <p className="info-text">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
