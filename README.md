# Teplo — интернет-магазин товаров для дома (React + Vite + Go)

Учебный проект интернет-магазина **Teplo** (`kr5-react-shop`): фронтенд на React и Vite с публикацией на GitHub Pages и companion-бэкенд на Go для расчёта корзины и поиска по каталогу.

## Основные возможности

* **Интерфейс и дизайн**
  * Шапка с быстрым поиском, переключателем светлой/тёмной темы и иконкой корзины с бейджем-счётчиком товаров.
  * Главный баннер с `hero-banner.webp` и адаптивной сеткой каталога.
* **5 ключевых фич на React**
  * **Личный кабинет (`AccountDrawer`)** — избранные товары, история заказов и сохранение состояния в `localStorage`.
  * **Конструктор наборов (`BundleBuilder`)** — подбор готовых комплектов и добавление позиций в корзину.
  * **Трекер доставки (`OrderTrackerModal`)** — отображение этапов заказа с учётом суммы корзины.
  * **Сравнение товаров (`CompareBar`)** — сравнение до 3 товаров с подсветкой активного состояния в карточках (`is-active`, `aria-pressed`).
  * **Виджет чата (`ChatWidget`)** — окно консультанта на страницах магазина.
* **API-слой и fallback для статики**
  * `src/api/productsApi.js` использует Go API при заданном `VITE_API_URL` и автоматически откатывается на локальный `products.json` и клиентские расчёты для GitHub Pages.
  * Включены функции `getProducts`, `getProductById`, `calculateCart` / `calculateCartFallback` и `submitOrder`.

## Бэкенд на Go (`backend/main.go`)

* **`CalculateCart`** — вычисляет промежуточную сумму, скидку набора (10%), промокод (`HOME10`), порог бесплатной доставки (от 3 000 ₽) и итоговую сумму (`POST /api/cart/calculate`).
* **`SearchCatalog`** — фильтрует товары по строке поиска, категории, наличию и сортировке (`GET /api/products`).

## Структура проекта

```text
kr5-react-shop/
├── backend/
│   └── main.go              # HTTP-сервер и доменные функции Go
├── public/
│   ├── images/
│   └── products.json        # Локальный каталог для fallback / GitHub Pages
├── src/
│   ├── api/
│   │   └── productsApi.js   # Клиент API + fallback-логика
│   ├── components/          # Header, Footer, AccountDrawer, BundleBuilder, CompareBar и др.
│   ├── pages/               # HomePage, CatalogPage, ProductPage, CartPage, OrderPage и др.
│   └── App.jsx
└── package.json