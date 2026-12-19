import { useMemo, useState } from "react";
import { formatPrice } from "../utils/productUtils";

const DELIVERY_MODES = {
  courier: { label: "Курьер до двери", baseFee: 290, days: "2–4 дня" },
  pickup: { label: "Пункт выдачи (ПВЗ)", baseFee: 150, days: "2–3 дня" },
  express: { label: "Экспресс-доставка", baseFee: 590, days: "сегодня / завтра" },
};

const STEPS = ["Принята", "Сборка", "Передана в доставку", "Готова к выдаче"];

function loadOrdersHistory() {
  try {
    const raw = localStorage.getItem("kr5_shop_orders_history_v1");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function OrderTrackerModal({ isOpen, onClose, cartSubtotal = 0 }) {
  const [city, setCity] = useState("Москва");
  const [mode, setMode] = useState("courier");
  const [orderNumber, setOrderNumber] = useState("1");

  const orders = useMemo(() => (isOpen ? loadOrdersHistory() : []), [isOpen]);

  if (!isOpen) return null;

  const modeInfo = DELIVERY_MODES[mode] || DELIVERY_MODES.courier;
  const isRemoteCity = !["москва", "санкт-петербург", "спб"].includes(city.trim().toLowerCase());
  const freeThreshold = 3000;
  const deliveryFee =
    mode === "express"
      ? modeInfo.baseFee + (isRemoteCity ? 250 : 0)
      : cartSubtotal >= freeThreshold
      ? 0
      : modeInfo.baseFee + (isRemoteCity ? 120 : 0);

  const numericId = Number(orderNumber.replace(/\D/g, "")) || 1;
  const foundOrder = orders.find((o) => Number(o.id) === numericId);
  const activeStepIndex = foundOrder
    ? 1
    : Math.min(STEPS.length - 1, (numericId - 1) % STEPS.length);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Калькулятор доставки и трекер заказа"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Доставка и трекер заказа</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        <div className="controls-grid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: "14px" }}>
          <div className="form-field">
            <label htmlFor="tracker-city">Город</label>
            <input
              id="tracker-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Москва"
            />
          </div>

          <div className="form-field">
            <label htmlFor="tracker-mode">Способ получения</label>
            <select id="tracker-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="courier">Курьер до двери</option>
              <option value="pickup">Пункт выдачи (ПВЗ)</option>
              <option value="express">Экспресс-доставка</option>
            </select>
          </div>
        </div>

        <div className="order-summary-box" style={{ maxWidth: "100%", marginTop: "14px" }}>
          <strong>{modeInfo.label}</strong> · Срок: {modeInfo.days} · Стоимость:{" "}
          <strong>{deliveryFee === 0 ? "бесплатно" : formatPrice(deliveryFee)}</strong>
        </div>

        <div className="form-field" style={{ marginTop: "14px" }}>
          <label htmlFor="tracker-id">Номер заявки для проверки статуса</label>
          <input
            id="tracker-id"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Например, 1"
          />
        </div>

        <div className="tracker-steps" style={{ marginTop: "14px" }}>
          {STEPS.map((step, index) => (
            <div
              key={step}
              className={`tracker-step ${index <= activeStepIndex ? "is-done" : ""}`}
            >
              <span className="tracker-dot">{index + 1}</span>
              <span>{step}</span>
            </div>
          ))}
        </div>

        <p className="cart-item-meta" style={{ marginTop: "10px" }}>
          {foundOrder
            ? `Найдена заявка #${foundOrder.id} (${foundOrder.customerName}).`
            : `Показан демонстрационный статус заявки #${numericId}.`}
        </p>
      </div>
    </div>
  );
}