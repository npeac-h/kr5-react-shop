import { useEffect, useState } from "react";
import { getProducts } from "../api/productsApi";
import { getCategories } from "../utils/productUtils";
import CatalogControls from "../components/CatalogControls";
import ProductList from "../components/ProductList";

export default function CatalogPage({ onAddToCart }) {
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Все");
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getProducts()
      .then((items) => {
        if (!active) return;
        setAllProducts(items);
      })
      .catch(() => {
        // Категории подтянутся при фильтрации
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProducts({ search, category, sort })
      .then((items) => {
        if (!active) return;
        setProducts(items);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Не удалось загрузить каталог");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, sort]);

  const categories = getCategories(allProducts.length ? allProducts : products);

  const handleReset = () => {
    setSearch("");
    setCategory("Все");
    setSort("");
  };

  return (
    <div className="page">
      <div className="section-header">
        <h1>Каталог товаров</h1>
        <span className="result-counter">Найдено: {products.length}</span>
      </div>

      <CatalogControls
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        sort={sort}
        onSortChange={setSort}
        onReset={handleReset}
      />

      {loading && <p className="status-message">Загрузка каталога...</p>}
      {error && <p className="error-banner">{error}</p>}
      {!loading && !error && (
        <ProductList products={products} onAddToCart={onAddToCart} />
      )}
    </div>
  );
}
