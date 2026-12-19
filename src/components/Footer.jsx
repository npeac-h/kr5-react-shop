import { Link } from "react-router-dom";

export default function Footer({
  onOpenAccount,
  onOpenBundles,
  onOpenTracker,
}) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-columns">
          <div>
            <div className="footer-logo">Teplo</div>
            <p className="footer-desc">
              Предметы для дома и рабочего стола: мягкий свет, керамика,
              текстиль и аккуратные детали без лишнего шума.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Разделы</h3>
            <ul className="footer-nav-list">
              <li><Link to="/">Главная</Link></li>
              <li><Link to="/catalog">Каталог</Link></li>
              <li><Link to="/about">О нас</Link></li>
              <li><Link to="/contacts">Контакты</Link></li>
            </ul>

            <h3 className="footer-heading" style={{ marginTop: "20px" }}>Сервисы</h3>
            <ul className="footer-nav-list">
              <li><button type="button" className="footer-link-btn" onClick={onOpenBundles}>Наборы</button></li>
              <li><button type="button" className="footer-link-btn" onClick={onOpenTracker}>Доставка</button></li>
              <li><button type="button" className="footer-link-btn" onClick={onOpenAccount}>Кабинет</button></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Связь</h3>
            <ul className="footer-contact-list">
              <li><span>г. Москва, ул. Примерная, д. 12</span></li>
              <li><span>+7 (999) 123-45-67</span></li>
              <li><span>hello@teplo.example</span></li>
            </ul>
            <button type="button" className="footer-cta-btn" onClick={onOpenBundles}>
              Собрать набор
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 Teplo. Все права защищены.
        </div>
      </div>
    </footer>
  );
}