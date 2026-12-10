import { NavLink } from "react-router-dom";

export default function Header({ cartCount }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="brand">
          ShopProject
        </NavLink>
        <nav className="nav" aria-label="Основная навигация">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Главная
          </NavLink>
          <NavLink to="/catalog" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Каталог
          </NavLink>
          <NavLink to="/order" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Заявка
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Корзина ({cartCount})
          </NavLink>
          <NavLink to="/faq" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            FAQ
          </NavLink>
          <NavLink to="/contacts" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Контакты
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
