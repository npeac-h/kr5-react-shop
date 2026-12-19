import { useState } from "react";

const QUICK_QUESTIONS = [
  "Как работает доставка?",
  "Есть ли промокод?",
  "Как оформить возврат?",
];

function getBotReply(question) {
  const q = question.toLowerCase();
  if (q.includes("достав")) {
    return "Доставляем курьером и в пункты выдачи. При заказе от 3 000 ₽ доставка бесплатная.";
  }
  if (q.includes("промокод")) {
    return "Попробуйте промокод HOME10 — он даёт скидку 10%, расчёт проверяется на Go API.";
  }
  if (q.includes("возврат")) {
    return "Возврат товара надлежащего качества возможен в течение 14 дней в заводской упаковке.";
  }
  return "Подскажите категорию (освещение, декор, посуда или рабочее место) — помогу с выбором.";
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, from: "bot", text: "Здравствуйте! Я консультант ShopProject. Чем помочь?" },
  ]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), from: "user", text: trimmed },
      { id: Date.now() + 1, from: "bot", text: getBotReply(trimmed) },
    ]);
    setInput("");
  };

  return (
    <div className="chat-widget">
      {open && (
        <div className="chat-window" role="dialog" aria-label="Онлайн-консультант">
          <div className="chat-header">
            <strong>Онлайн-консультант</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label="Свернуть чат">
              ✕
            </button>
          </div>
          <div className="chat-messages">
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg chat-msg--${m.from}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="chat-quick">
            {QUICK_QUESTIONS.map((q) => (
              <button key={q} type="button" className="chat-chip" onClick={() => sendMessage(q)}>
                {q}
              </button>
            ))}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Напишите вопрос..."
            />
            <button type="submit" className="btn btn-primary btn-sm">
              →
            </button>
          </form>
        </div>
      )}

      <button type="button" className="chat-fab" onClick={() => setOpen((v) => !v)}>
        {open ? "✕" : "💬 Консультант"}
      </button>
    </div>
  );
}