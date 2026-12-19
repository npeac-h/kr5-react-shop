import { useState } from "react";
import { formatPrice } from "../utils/productUtils";

export default function CompareBar({ items, onRemove, onClear }) {
  const [expanded, setExpanded] = useState(false);

  if (!items.length) return null;

  return (
    <div className="compare-bar">
      <div className="compare-bar-top">
        <strong>Сравнение товаров ({items.length}/3)</strong>
        <div className="product-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Скрыть таблицу" : "Сравнить"}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClear}>
            Очистить
          </button>
        </div>
      </div>

      {expanded && (
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Параметр</th>
                {items.map((item) => (
                  <th key={item.id}>
                    {item.title}{" "}
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label="Убрать из сравнения"
                    >
                      ×
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Цена</td>
                {items.map((item) => (
                  <td key={item.id}>{formatPrice(item.price)}</td>
                ))}
              </tr>
              <tr>
                <td>Категория</td>
                {items.map((item) => (
                  <td key={item.id}>{item.category}</td>
                ))}
              </tr>
              <tr>
                <td>Рейтинг</td>
                {items.map((item) => (
                  <td key={item.id}>{item.rating ? `${item.rating} / 5` : "—"}</td>
                ))}
              </tr>
              <tr>
                <td>Характеристики</td>
                {items.map((item) => (
                  <td key={item.id}>{item.spec || "—"}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}