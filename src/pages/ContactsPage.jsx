import { Link } from "react-router-dom";

export default function ContactsPage() {
  return (
    <div className="page">
      <h1>Контакты</h1>
      <p className="page-lead">
        Свяжитесь с нами по вопросам подбора товаров, статуса заявок или сотрудничества.
      </p>

      <div className="info-grid">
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
    </div>
  );
}
