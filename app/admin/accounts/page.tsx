"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { depositFields, supabase, type DepositSettings } from "@/lib/supabase-browser";

export default function AccountSettings() {
  const [deposit, setDeposit] = useState<DepositSettings | null>(null);
  const [message, setMessage] = useState("Проверяем доступ…");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const db = supabase;
    if (!db) {
      setMessage("Подключение к Supabase ещё не настроено.");
      return;
    }
    let active = true;

    async function load() {
      if (!db) return;
      const { data: { user } } = await db.auth.getUser();
      if (!active) return;
      if (!user) {
        setMessage("Откройте страницу в сессии администратора.");
        return;
      }
      const { data: profile, error: profileError } = await db.from("profiles")
        .select("role").eq("id", user.id).maybeSingle();
      if (!active) return;
      if (profileError || profile?.role !== "admin") {
        setMessage(profileError ? "Не удалось проверить доступ. Обновите страницу." : "Доступ только для администратора.");
        return;
      }
      const { data, error } = await db.from("accounts").select(depositFields)
        .eq("kind", "deposit").order("id").limit(2).returns<DepositSettings[]>();
      if (!active) return;
      if (error || !data) {
        setMessage("Не удалось загрузить вклад. Обновите страницу.");
      } else if (data.length !== 1) {
        setMessage(data.length ? "Найдено несколько вкладов. Для этой демонстрации нужен один." : "Демонстрационный вклад пока не добавлен.");
      } else {
        setDeposit(data[0]);
        setMessage("");
      }
    }

    void load();
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !deposit || saving) return;

    const values = new FormData(event.currentTarget);
    const rate = String(values.get("rate") ?? "").trim();
    const amount = rate === "" ? null : Number(rate);
    if (amount !== null && (!Number.isFinite(amount) || amount < 0 || amount > 999.99)) {
      setMessage("Укажи ставку от 0 до 999,99%.");
      return;
    }

    setSaving(true);
    setMessage("Сохраняем…");
    try {
      const { data, error } = await supabase.from("accounts").update({
        annual_rate: amount,
        ends_on: String(values.get("end") || "") || null,
        note: String(values.get("note") || "").trim() || null,
      }).eq("id", deposit.id).select("id").maybeSingle();
      setMessage(error || !data
        ? "Не удалось сохранить настройки. Проверь доступ и попробуй снова."
        : "Настройки вклада сохранены.");
    } catch {
      setMessage("Не удалось связаться с базой. Попробуй снова.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="horizon-home horizon-admin">
      <Link href="/">На главную</Link>
      <h1>Настройки счетов</h1>
      {deposit && (
        <form onSubmit={save}>
          <h2>Вклад</h2>
          <label>Годовая ставка, %<input name="rate" type="number" min="0" max="999.99" step="0.01" defaultValue={deposit.annual_rate ?? ""} /></label>
          <label>Дата окончания<input name="end" type="date" defaultValue={deposit.ends_on ?? ""} /></label>
          <label>Подпись к счёту<input name="note" defaultValue={deposit.note ?? ""} /></label>
          <Button type="submit" disabled={saving}>Сохранить</Button>
        </form>
      )}
      <p role="status">{message}</p>
    </main>
  );
}
