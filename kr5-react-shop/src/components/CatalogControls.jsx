export default function CatalogControls({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories,
  sort,
  onSortChange,
  onReset,
}) {
  return (
    <section className="controls-panel" aria-label="Фильтры и сортировка каталога">
      <div className="controls-grid">
        <div className="control-group">
          <label htmlFor="catalog-search">Поиск по названию</label>
          <input
            id="catalog-search"
            type="search"
            placeholder="Например: лампа, свеча, кружка..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="control-group">
          <label htmlFor="catalog-category">Категория</label>
          <select
            id="catalog-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="catalog-sort">Сортировка</label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="">По умолчанию</option>
            <option value="price-asc">Цена: по возрастанию</option>
            <option value="price-desc">Цена: по убыванию</option>
            <option value="title-asc">Название: А–Я</option>
          </select>
        </div>

        <div className="control-actions">
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Сбросить
          </button>
        </div>
      </div>
    </section>
  );
}
