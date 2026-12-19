import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { calculateCart } from "../api/productsApi";
import { formatPrice } from "../utils/productUtils";

export default function CartPage({
  items = [],
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState("");
  const [bundleDiscount, setBundleDiscount] = useState(false);
  const [summary, setSummary] = useState(() => ({
    subtotal: 0,
    bundleDiscount: 0,
    promoDiscount: 0,
    deliveryFee: 0,
    freeDelivery: true,
    freeDeliveryLeft: 0,
    total: 0,
    appliedPromo: "",
  }));

  useEffect(() => {
    let active = true;
    calculateCart({
      items,
      promoCode: appliedPromoCode,
      bundleDiscount,
    }).then((calc) => {
      if (active) setSummary(calc);
    });
    return () => {
      active = false;
    };
  }, [items, appliedPromoCode, bundleDiscount]);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setAppliedPromoCode(promoInput.trim());
  };

  if (!items.length) {
    return (
      <div className="page empty-state">
        <h1>Корзина пуста</h1>
        <p className="info-text">Добавьте товары из каталога, чтобы рассчитать стоимость и оформить заказ.</p>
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
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClearCart}>
          Очистить
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item.id} className="cart-item-card">
              <div>
                <h3>{item.title}</h3>
                <p className="info-text">{formatPrice(item.price)} за шт.</p>
              </div>
              <div className="cart-item-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onRemoveItem(item.id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="cart-summary info-card">
          <h2>Итого</h2>
          <form onSubmit={handleApplyPromo} className="promo-form">
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Промокод (например, HOME10)"
            />
            <button type="submit" className="btn btn-secondary btn-sm">
              Применить
            </button>
          </form>

          <label className="checkbox-inline" style={{ marginTop: "10px" }}>
            <input
              type="checkbox"
              checked={bundleDiscount}
              onChange={(e) => setBundleDiscount(e.target.checked)}
            />
            Скидка набора 10%
          </label>

          <div className="summary-rows">
            <div><span>Товары</span><strong>{formatPrice(summary.subtotal)}</strong></div>
            {summary.bundleDiscount > 0 && (
              <div><span>Скидка набора</span><strong>−{formatPrice(summary.bundleDiscount)}</strong></div>
            )}
            {summary.promoDiscount > 0 && (
              <div>
                <span>Промокод {summary.appliedPromo}</span>
                <strong>−{formatPrice(summary.promoDiscount)}</strong>
              </div>
            )}
            <div>
              <span>Доставка</span>
              <strong>{summary.freeDelivery ? "Бесплатно" : formatPrice(summary.deliveryFee)}</strong>
            </div>
            {!summary.freeDelivery && (
              <p className="info-text">
                До бесплатной доставки осталось {formatPrice(summary.freeDeliveryLeft)}
              </p>
            )}
            <div className="summary-total">
              <span>К оплате</span>
              <strong>{formatPrice(summary.total)}</strong>
            </div>
          </div>

          <Link to="/order" className="btn btn-primary" style={{ marginTop: "14px", width: "100%" }}>
            Перейти к оформлению
          </Link>
        </aside>
      </div>
    </div>
  );
}