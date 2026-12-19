import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../api/productsApi";
import ProductList from "../components/ProductList";
import RecentlyViewed from "../components/RecentlyViewed";
import useRecentlyViewed from "../hooks/useRecentlyViewed";

const REVIEWS = [
  {
    id: 1,
    author: "Мария К.",
    text: "Удобный каталог и быстрая обратная связь. Лампа и кружка отлично вписались в рабочее место.",
  },
  {
    id: 2,
    author: "Дмитрий С.",
    text: "Понравилось, что можно сразу сравнить товары и собрать готовый набор со скидкой. Всё приехало аккуратно упакованным.",
  },
];

const HOME_STATS = [
  {
    value: "4.8 / 5",
    label: "средняя оценка товаров покупателями",
  },
  {
    value: "от 3 000 ₽",
    label: "бесплатная доставка по городу и в ПВЗ",
  },
  {
    value: "HOME10",
    label: "промокод на скидку 10% в корзине",
  },
];

const HOME_PERKS = [
  {
    title: "Тёплая эстетика",
    text: "Подбираем вещи из дерева, керамики и мягкого текстиля, которые легко сочетаются друг с другом.",
  },
  {
    title: "Скидка на наборы",
    text: "Соберите комплект для дома, рабочего стола или в подарок — выгода посчитается автоматически.",
  },
  {
    title: "Бережная доставка",
    text: "Надёжно упаковываем хрупкие заказы и привозим бесплатно при сумме от 3 000 ₽.",
  },
];

const HOME_FAQ = [
  {
    q: "Как оформить заказ?",
    a: "Добавьте товары в корзину или соберите готовый набор, затем заполните короткую форму заявки — мы свяжемся для подтверждения.",
  },
  {
    q: "Где посмотреть ответы на частые вопросы и контакты?",
    a: "Откройте разделы «FAQ» и «Контакты», либо напишите нашему онлайн-консультанту в правом нижнем углу.",
  },
];

export default function HomePage({
  onAddToCart,
  onQuickView,
  onToggleCompare,
  onToggleFavorite,
  onOpenBundles,
  favorites,
}) {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { ids: recentlyViewedIds } = useRecentlyViewed();

  const bannerSrc = `${import.meta.env.BASE_URL}images/hero-banner.webp`;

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
      <section className="teplo-banner" aria-label="Главный баннер">
        <div className="teplo-banner__content">
          <h1 className="teplo-banner__title">
            Вещи, к которым хочется возвращаться каждый день
          </h1>
          <p className="teplo-banner__subtitle">
            Артефакты для дома и рабочего стола: тёплый свет, керамика, натуральное дерево, лён.
          </p>
          <div className="teplo-banner__actions">
            {onOpenBundles ? (
              <button
                type="button"
                className="btn btn-primary btn-glow"
                onClick={onOpenBundles}
              >
                Подобрать готовый набор (скидка 10%)
              </button>
            ) : (
              <Link to="/catalog" className="btn btn-primary btn-glow">
                Подобрать готовый набор (скидка 10%)
              </Link>
            )}
            <Link to="/catalog" className="teplo-banner__link">
              Смотреть новинки
            </Link>
          </div>
        </div>

        <div className="teplo-banner__media" aria-hidden="true">
          <img
            src={bannerSrc}
            alt=""
            className="teplo-banner__img"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      </section>

      <section className="section hero-stats-strip" aria-label="Ключевая информация">
        {HOME_STATS.map((item) => (
          <div key={item.value} className="hero-stat-card">
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </section>

      <section className="section">
        <div className="info-grid">
          {HOME_PERKS.map((perk) => (
            <article key={perk.title} className="info-card info-card--hover">
              <h3>{perk.title}</h3>
              <p className="info-text">{perk.text}</p>
            </article>
          ))}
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
          <ProductList
            products={featured}
            onAddToCart={onAddToCart}
            onQuickView={onQuickView}
            onToggleCompare={onToggleCompare}
            onToggleFavorite={onToggleFavorite}
            favorites={favorites}
          />
        )}
      </section>

      <RecentlyViewed ids={recentlyViewedIds} />

      <section className="section">
        <div className="section-header">
          <h2>Отзывы покупателей</h2>
        </div>
        <div className="info-grid">
          {REVIEWS.map((item) => (
            <article key={item.id} className="info-card info-card--hover">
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
            <article key={idx} className="info-card info-card--hover">
              <h3>{item.q}</h3>
              <p className="info-text">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}