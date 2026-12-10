import { Link } from "react-router-dom";
import { formatPrice } from "../utils/productUtils";

export default function CartPage({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (!items.length) {
    return (
      <div className="page empty-state">
        <h1>Корзина пуста</h1>
        <p>Добавьте товары из каталога, чтобы перейти к оформлению заявки.</p>
        <Link to="/catalog" className="btn btn-primary">
          Перейти в каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="section-header">
        <h1>Корзина</h1>
        <button type="button" className="btn btn-secondary" onClick={onClearCart}>
          Очистить корзину
        </button>
      </div>

      <div className="cart-list">
        {items.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-item-info">
              <Link to={`/catalog/${item.id}`} className="cart-item-title">
                {item.title}
              </Link>
              <span className="cart-item-meta">
                {item.category} · {formatPrice(item.price)} за шт.
              </span>
            </div>

            <div className="cart-item-controls">
              <button
                type="button"
                className="qty-btn"
                aria-label="Уменьшить количество"
                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              >
                −
              </button>
              <span className="qty-value">{item.quantity}</span>
              <button
                type="button"
                className="qty-btn"
                aria-label="Увеличить количество"
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              >
                +
              </button>
            </div>

            <div className="cart-item-total">
              {formatPrice(item.price * item.quantity)}
            </div>

            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => onRemoveItem(item.id)}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>

      <div className="cart-footer">
        <div className="cart-total-box">
          <span>Итого к оплате:</span>
          <strong>{formatPrice(totalAmount)}</strong>
        </div>
        <Link to="/order" className="btn btn-primary">
          Перейти к оформлению заявки
        </Link>
      </div>
    </div>
  );
}
