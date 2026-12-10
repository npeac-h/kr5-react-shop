import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="page not-found-box">
      <h1>404 — Страница не найдена</h1>
      <p>Запрошенный адрес не существует или был перемещён.</p>
      <Link to="/" className="btn btn-primary">
        На главную
      </Link>
    </div>
  );
}
