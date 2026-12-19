import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <div className="page">
      <h1>О магазине ShopProject</h1>
      <p className="page-lead">
        Мы собираем продуманные товары для дома и рабочего пространства: тёплое освещение,
        керамику, текстиль и аккуратные аксессуары, которые помогают навести порядок и создать уют.
      </p>

      <div className="info-grid">
        <article className="info-card">
          <h3>Отбор по материалам</h3>
          <p className="info-text">
            Проверяем качество сборки, фактуру тканей и безопасность покрытий до попадания в каталог.
          </p>
        </article>

        <article className="info-card">
          <h3>Честная витрина</h3>
          <p className="info-text">
            Показываем реальное наличие, характеристики и размер скидки без скрытых условий.
          </p>
        </article>

        <article className="info-card">
          <h3>Бережная доставка</h3>
          <p className="info-text">
            Упаковываем хрупкие позиции в защитные материалы и отправляем по всей России.
          </p>
        </article>
      </div>

      <section className="section">
        <div className="section-header">
          <h2>Как мы работаем</h2>
        </div>
        <div className="info-grid">
          <article className="info-card">
            <h3>1. Подбор и консультация</h3>
            <p className="info-text">
              Можно сравнить товары прямо в каталоге, открыть быстрый предпросмотр или задать вопрос
              онлайн-консультанту.
            </p>
          </article>
          <article className="info-card">
            <h3>2. Расчёт и заявка</h3>
            <p className="info-text">
              Корзина сохраняется в браузере, а итоговая сумма и промокоды проверяются на стороне сервера.
            </p>
          </article>
          <article className="info-card">
            <h3>3. История в кабинете</h3>
            <p className="info-text">
              Избранные позиции и отправленные заявки доступны в личном кабинете без лишних переходов.
            </p>
          </article>
        </div>
      </section>

      <div className="hero-actions" style={{ marginTop: "24px" }}>
        <Link to="/catalog" className="btn btn-primary">
          Перейти в каталог
        </Link>
        <Link to="/faq" className="btn btn-secondary">
          FAQ
        </Link>
        <Link to="/order" className="btn btn-secondary">
          Оставить заявку
        </Link>
      </div>
    </div>
  );
}