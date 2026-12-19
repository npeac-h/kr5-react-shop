import { useMemo, useState } from "react";
import { formatPrice } from "../utils/productUtils";

const SCENARIOS = [
  {
    id: "workspace",
    title: "Рабочее место",
    categories: ["Освещение", "Рабочее место"],
    discountRate: 0.1,
  },
  {
    id: "cozy",
    title: "Вечерний уют",
    categories: ["Декор и аромат", "Текстиль", "Освещение"],
    discountRate: 0.12,
  },
  {
    id: "gift",
    title: "Подарок",
    categories: ["Посуда", "Декор и аромат", "Рабочее место"],
    discountRate: 0.1,
  },
];

export default function BundleBuilder({ isOpen, onClose, products = [], onAddBundleToCart }) {
  const [scenarioId, setScenarioId] = useState("workspace");
  const [maxBudget, setMaxBudget] = useState(5000);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];

  const bundleItems = useMemo(() => {
    const inStock = products.filter((p) => p.inStock);
    const prioritized = [
      ...inStock.filter((p) => scenario.categories.includes(p.category)),
      ...inStock.filter((p) => !scenario.categories.includes(p.category)),
    ];

    const selected = [];
    let runningSum = 0;

    for (const item of prioritized) {
      if (selected.length >= 3) break;
      if (runningSum + item.price <= maxBudget || selected.length === 0) {
        selected.push(item);
        runningSum += item.price;
      }
    }
    return selected;
  }, [products, scenario, maxBudget]);

  if (!isOpen) return null;

  const subtotal = bundleItems.reduce((sum, item) => sum + item.price, 0);
  const savings = Math.round(subtotal * scenario.discountRate);
  const bundlePrice = Math.max(0, subtotal - savings);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Конструктор готового набора"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Конструктор готового набора</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        <p className="page-lead" style={{ marginTop: "8px" }}>
          Выберите задачу и бюджет — подберём связку из каталога и посчитаем выгоду комплекта.
        </p>

        <div className="drawer-tabs">
          {SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tab-btn ${scenarioId === item.id ? "active" : ""}`}
              onClick={() => setScenarioId(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="form-field" style={{ marginTop: "14px" }}>
          <label htmlFor="bundle-budget">
            Бюджет набора: <strong>{formatPrice(maxBudget)}</strong>
          </label>
          <input
            id="bundle-budget"
            type="range"
            min={1500}
            max={9000}
            step={500}
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
          />
        </div>

        <div className="drawer-body" style={{ marginTop: "14px" }}>
          {bundleItems.map((item) => (
            <div key={item.id} className="drawer-item">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                <div>
                  <strong>{item.title}</strong>
                  <div className="cart-item-meta">{item.category}</div>
                </div>
                <strong>{formatPrice(item.price)}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-footer" style={{ marginTop: "16px" }}>
          <div className="cart-total-box">
            <span className="cart-item-meta">
              Без набора: {formatPrice(subtotal)} · Экономия: −{formatPrice(savings)} ·
            </span>
            <span>Итого:</span>
            <strong>{formatPrice(bundlePrice)}</strong>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={!bundleItems.length}
            onClick={() => {
              onAddBundleToCart(bundleItems);
              onClose();
            }}
          >
            Добавить набор в корзину
          </button>
        </div>
      </div>
    </div>
  );
}