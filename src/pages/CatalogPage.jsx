import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../api/productsApi";
import ProductList from "../components/ProductList";

export default function CatalogPage({
  onAddToCart,
  onQuickView,
  onToggleCompare,
  onToggleFavorite,
  favorites,
  compareItems,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["Все"]);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("Все");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuery(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((all) => {
        if (!active) return;
        const unique = Array.from(new Set(all.map((p) => p.category).filter(Boolean)));
        setCategories(["Все", ...unique]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProducts({ search: query, category, inStock: onlyInStock, sort })
      .then((items) => {
        if (!active) return;
        setProducts(items);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Ошибка загрузки каталога");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, category, onlyInStock, sort]);

  const handleQueryChange = (value) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
  };

  const countLabel = useMemo(() => `${products.length} товаров`, [products.length]);

  return (
    <div className="page">
      <div className="section-header">
        <div>
          <h1>Каталог Teplo</h1>
          <p className="info-text">{countLabel}</p>
        </div>
      </div>

      <div className="catalog-toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Поиск по названию, категории или описанию..."
          aria-label="Поиск в каталоге"
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Категория">
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Сортировка">
          <option value="default">По умолчанию</option>
          <option value="price_asc">Сначала дешевле</option>
          <option value="price_desc">Сначала дороже</option>
        </select>

        <label className="checkbox-inline">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
          />
          Только в наличии
        </label>
      </div>

      {loading && <p className="status-message">Загрузка товаров...</p>}
      {error && <p className="error-banner">{error}</p>}
      {!loading && !error && (
        <ProductList
          products={products}
          onAddToCart={onAddToCart}
          onQuickView={onQuickView}
          onToggleCompare={onToggleCompare}
          onToggleFavorite={onToggleFavorite}
          favorites={favorites}
          compareItems={compareItems}
        />
      )}
    </div>
  );
}