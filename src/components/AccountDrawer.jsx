import { useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/productUtils";

const PROFILE_KEY = "kr5_shop_profile_v1";
const ORDERS_HISTORY_KEY = "kr5_shop_orders_history_v1";

function loadProfile() {
  try {
    return (
      JSON.parse(localStorage.getItem(PROFILE_KEY)) || {
        name: "Анастасия",
        city: "Москва",
        promo: "HOME10",
      }
    );
  } catch {
    return { name: "Анастасия", city: "Москва", promo: "HOME10" };
  }
}

export function saveOrderToHistory(order) {
  try {
    const prev = JSON.parse(localStorage.getItem(ORDERS_HISTORY_KEY)) || [];
    const next = [{ ...order, savedAt: new Date().toLocaleString("ru-RU") }, ...prev].slice(0, 10);
    localStorage.setItem(ORDERS_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export default function AccountDrawer({
  isOpen,
  onClose,
  favorites,
  onToggleFavorite,
  onAddToCart,
}) {
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(loadProfile);

  if (!isOpen) return null;

  let orders = [];
  try {
    orders = JSON.parse(localStorage.getItem(ORDERS_HISTORY_KEY)) || [];
  } catch {
    orders = [];
  }

  const updateProfile = (field, value) => {
    const next = { ...profile, [field]: value };
    setProfile(next);
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-label="Личный кабинет"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2>Личный кабинет</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        <div className="drawer-tabs">
          <button
            type="button"
            className={`tab-btn ${tab === "profile" ? "active" : ""}`}
            onClick={() => setTab("profile")}
          >
            Профиль
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "favorites" ? "active" : ""}`}
            onClick={() => setTab("favorites")}
          >
            Избранное ({favorites.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "orders" ? "active" : ""}`}
            onClick={() => setTab("orders")}
          >
            Заявки ({orders.length})
          </button>
        </div>

        {tab === "profile" && (
          <div className="drawer-body">
            <div className="form-field">
              <label htmlFor="acc-name">Имя покупателя</label>
              <input
                id="acc-name"
                value={profile.name}
                onChange={(e) => updateProfile("name", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="acc-city">Город доставки</label>
              <input
                id="acc-city"
                value={profile.city}
                onChange={(e) => updateProfile("city", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="acc-promo">Сохранённый промокод</label>
              <input
                id="acc-promo"
                value={profile.promo}
                onChange={(e) => updateProfile("promo", e.target.value.toUpperCase())}
              />
            </div>
            <div className="product-actions">
              <Link to="/cart" className="btn btn-primary" onClick={onClose}>
                Открыть корзину
              </Link>
              <Link to="/order" className="btn btn-secondary" onClick={onClose}>
                Оформить заявку
              </Link>
            </div>
          </div>
        )}

        {tab === "favorites" && (
          <div className="drawer-body">
            {!favorites.length ? (
              <p className="status-message">Пока нет избранных товаров.</p>
            ) : (
              favorites.map((item) => (
                <div key={item.id} className="drawer-item">
                  <div>
                    <strong>{item.title}</strong>
                    <div className="cart-item-meta">{formatPrice(item.price)}</div>
                  </div>
                  <div className="product-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onAddToCart(item)}
                    >
                      В корзину
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onToggleFavorite(item)}
                    >
                      Убрать
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "orders" && (
          <div className="drawer-body">
            {!orders.length ? (
              <p className="status-message">История заявок пока пуста.</p>
            ) : (
              orders.map((order, idx) => (
                <div key={order.id || idx} className="drawer-item">
                  <div>
                    <strong>Заявка #{order.id || idx + 1}</strong>
                    <div className="cart-item-meta">
                      {order.customerName} · {order.savedAt || ""}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </aside>
    </div>
  );
}