import { Link } from "react-router-dom";

export default function ContactsPage() {
  return (
    <div className="page contacts-page">
      <h1>Контакты</h1>
      <p className="page-lead">
        Свяжитесь с нами по вопросам подбора товаров, статуса заявок или сотрудничества.
      </p>

      <div className="info-grid contacts-cards">
        <article className="info-card">
          <h3>Телефон и время работы</h3>
          <p className="info-text">+7 (495) 000-00-00</p>
          <p className="info-text">Ежедневно с 09:00 до 21:00</p>
        </article>

        <article className="info-card">
          <h3>Электронная почта</h3>
          <p className="info-text">support@shopproject.local</p>
          <p className="info-text">Отвечаем в течение рабочего дня</p>
        </article>

        <article className="info-card">
          <h3>Пункт выдачи</h3>
          <p className="info-text">г. Москва, ул. Примерная, д. 10</p>
          <Link to="/order" className="text-link">
            Перейти к форме заявки →
          </Link>
        </article>
      </div>

      <section className="contacts-map-section">
        <div className="section-header">
          <h2>Мы на карте</h2>
        </div>
        <div className="contacts-map-wrap">
          <iframe
            className="contacts-map"
            title="Карта — пункт выдачи ShopProject"
            src="https://yandex.ru/map-widget/v1/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D1%83%D0%BB%D0%B8%D1%86%D0%B0%20%D0%9F%D1%80%D0%B8%D0%BC%D0%B5%D1%80%D0%BD%D0%B0%D1%8F%2C%20%D0%B4%D0%BE%D0%BC%2010&z=16"
            loading="lazy"
            allowFullScreen
          />
        </div>
      </section>
    </div>
  );
}