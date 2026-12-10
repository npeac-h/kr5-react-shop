import { Link } from "react-router-dom";

const FAQ_ITEMS = [
  {
    q: "Как работает поиск, фильтрация и сортировка в каталоге?",
    a: "На странице «Каталог» можно искать товары по названию, выбирать категорию и сортировать позиции по цене или названию.",
  },
  {
    q: "Сохраняются ли товары в корзине при обновлении страницы?",
    a: "Да, состояние корзины сохраняется в localStorage браузера.",
  },
  {
    q: "Как отправляются заявки со страницы «Заявка»?",
    a: "Форма проходит клиентскую проверку полей и отправляет данные через API-слой (в Go backend при запущенном сервере или в mock-режиме при локальном запуске).",
  },
  {
    q: "Что происходит при переходе по несуществующему адресу товара или страницы?",
    a: "Для несуществующего ID товара отображается сообщение «Товар не найден», а для неизвестных маршрутов — страница 404 со ссылкой на главную.",
  },
];

export default function FaqPage() {
  return (
    <div className="page">
      <h1>Частые вопросы (FAQ)</h1>
      <p className="page-lead">
        Ответы на основные вопросы по работе каталога, корзины и формы заявки.
      </p>

      <div className="faq-list">
        {FAQ_ITEMS.map((item, index) => (
          <article key={index} className="info-card">
            <h3>{item.q}</h3>
            <p className="info-text">{item.a}</p>
          </article>
        ))}
      </div>

      <div className="hero-actions" style={{ marginTop: "20px" }}>
        <Link to="/catalog" className="btn btn-primary">
          В каталог
        </Link>
        <Link to="/contacts" className="btn btn-secondary">
          Контакты
        </Link>
      </div>
    </div>
  );
}
