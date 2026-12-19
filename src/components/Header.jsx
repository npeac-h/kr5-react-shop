import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import useTheme from "../hooks/useTheme";

export default function Header({
  onOpenAccount,
  onOpenBundles,
  onOpenTracker,
  favoritesCount = 0,
  cartCount = 0,
}) {
  const { theme, toggleTheme } = useTheme();
  const [quickSearch, setQuickSearch] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/catalog?search=${encodeURIComponent(q)}` : "/catalog");
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          <span className="brand-dot" aria-hidden="true" />
          <span>Teplo</span>
        </NavLink>

        <nav className="nav" aria-label="Основная навигация">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Главная
          </NavLink>
          <NavLink to="/catalog" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Каталог
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            О нас
          </NavLink>
          <NavLink to="/contacts" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Контакты
          </NavLink>
        </nav>

        <form className="header-search" onSubmit={handleSearchSubmit} role="search">
          <input
            type="search"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Поиск..."
            aria-label="Поиск товаров"
          />
        </form>

        <div className="header-actions" aria-label="Инструменты магазина">
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenBundles}
            aria-label="Конструктор наборов"
            title="Конструктор наборов"
          >
            <span aria-hidden="true">❖</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenTracker}
            aria-label="Доставка и трекер заказа"
            title="Доставка и трекер заказа"
          >
            <span aria-hidden="true">✈</span>
          </button>

          <NavLink
            to="/cart"
            className={({ isActive }) => (isActive ? "icon-btn is-active" : "icon-btn")}
            aria-label="Корзина"
            title="Корзина"
          >
            <span aria-hidden="true">🛒</span>
            {cartCount > 0 && (
              <span className="icon-badge">{cartCount > 99 ? "99+" : cartCount}</span>
            )}
          </NavLink>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenAccount}
            aria-label="Личный кабинет"
            title="Личный кабинет"
          >
            <span aria-hidden="true">☺</span>
            {favoritesCount > 0 && <span className="icon-badge">{favoritesCount}</span>}
          </button>

          <button
            type="button"
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            aria-label="Переключить тему"
            title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
      </div>
    </header>
  );
}