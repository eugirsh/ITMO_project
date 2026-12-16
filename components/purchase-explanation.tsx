"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export function PurchaseExplanation({ option, demo }: { option: string; demo?: string }) {
  const [question, setQuestion] = useState("Объясни расчёт простыми словами.");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function explain(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/purchase-explanation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ option, question }),
      });
      const result = await response.json();
      setMessage(response.ok ? result.explanation : result.error);
    } catch {
      setMessage("Не удалось получить пояснение. Попробуй ещё раз.");
    } finally {
      setPending(false);
    }
  }

  const demoMessage = demo === "error" ? "Модель не ответила. Попробуй ещё раз."
    : demo === "timeout" ? "Ответ занял слишком много времени. Попробуй ещё раз."
    : "";
  const loading = pending || demo === "loading";

  return (
    <form onSubmit={explain}>
      <label htmlFor="purchase-question">Вопрос о расчёте</label>
      <input id="purchase-question" value={question} maxLength={300}
        onChange={(event) => setQuestion(event.target.value)} />
      <Button type="submit" disabled={loading}>Объяснить расчёт</Button>
      {(loading || message || demoMessage) && (
        <p role="status">{loading ? "Готовим пояснение…" : message || demoMessage}</p>
      )}
    </form>
  );
}
