# УютЛавка — SPA интернет-магазин (Контрольная работа №5)

Одностраничное веб-приложение (SPA) интернет-магазина товаров для дома и уюта на **React + Vite** с маршрутизацией через **React Router**, API-слоем и опциональным REST API бэкендом на **Go**.

## Студент и группа
* **ФИО:** Укажите свои ФИО
* **Группа:** Укажите свою группу

## Инструкция по запуску

### 1. Запуск Frontend (React + Vite)
```bash
npm install
npm run dev
```
Приложение будет доступно по адресу: `http://localhost:5173/`

### 2. Запуск Backend на Go (опционально, для работы через REST API)
В отдельном терминале:
```bash
cd backend
go run main.go
```
Сервер запустится на `http://localhost:8080`. Чтобы фронтенд отправлял запросы на Go-сервер, создайте файл `.env` на основе `.env.example`:
```env
VITE_API_URL=http://localhost:8080
```

## Реализованные маршруты
* `/` — главная страница интернет-магазина
* `/catalog` — каталог товаров с поиском, фильтрацией по категориям и сортировкой
* `/catalog/:id` — детальная страница товара (например, `/catalog/1`; при `/catalog/999` выводится «Товар не найден»)
* `/order` — форма заявки с клиентской и серверной валидацией
* `/cart` — корзина с изменением количества товаров и подсчётом итоговой суммы
* `*` — страница 404 «Страница не найдена» для несуществующих URL

## Архитектура проекта
* `public/products.json` — база товаров
* `src/api/productsApi.js` — слой работы с данными (`getProducts`, `getProductById`, `submitOrder`) с поддержкой Go API и локального fallback на `/products.json`
* `src/components/` — `Header.jsx`, `CatalogControls.jsx`, `ProductCard.jsx`, `ProductList.jsx`, `FormField.jsx`
* `src/pages/` — `HomePage.jsx`, `CatalogPage.jsx`, `ProductPage.jsx`, `OrderPage.jsx`, `CartPage.jsx`, `NotFoundPage.jsx`
* `src/utils/` — `productUtils.js`, `formValidation.js`
* `backend/main.go` — REST API на Go (`GET /api/products`, `GET /api/products/{id}`, `POST /api/orders`, `GET /api/orders`, CORS)

## Самостоятельные доработки
* Реализован REST API на Go (`backend/main.go`) с серверной фильтрацией, поиском и сортировкой товаров, обработкой `404` и валидацией/сохранением заявок в `orders.json`.
* Добавлена интерактивная корзина (`/cart`) с сохранением состояния в `localStorage`, изменением количества и подсчётом суммы.
