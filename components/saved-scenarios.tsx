"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { purchaseAmount, type PurchaseOption } from "@/lib/purchase-options";
import { supabase } from "@/lib/supabase-browser";

const fields = "id,title,amount,payment_on,projected_free_balance";
const money = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" });
const calendar = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

type Scenario = {
  id: string;
  title: string;
  amount: number;
  payment_on: string;
  projected_free_balance: number;
};

type Access = "loading" | "unconfigured" | "guest" | "forbidden" | "failed" | "client";

export function SavedScenarios({ saveOption }: { saveOption?: PurchaseOption }) {
  const [access, setAccess] = useState<Access>("loading");
  const [owner, setOwner] = useState("");
  const [scenarios, setScenarios] = useState<Scenario[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const db = supabase;
    if (!db) {
      setAccess("unconfigured");
      return;
    }

    let active = true;
    async function load() {
      if (!db) return;
      try {
        const { data: { user }, error: authError } = await db.auth.getUser();
        if (!active) return;
        if (!user) {
          setAccess(authError && authError.name !== "AuthSessionMissingError" ? "failed" : "guest");
          return;
        }

        const { data: profile, error: profileError } = await db.from("profiles")
          .select("role").eq("id", user.id).maybeSingle();
        if (!active) return;
        if (profileError || profile?.role !== "client") {
          setAccess(profileError ? "failed" : "forbidden");
          return;
        }

        setOwner(user.id);
        setAccess("client");
        if (saveOption) return;
        const { data, error } = await db.from("purchase_scenarios").select(fields)
          .order("saved_at", { ascending: false }).order("id").returns<Scenario[]>();
        if (!active) return;
        if (error) {
          setMessage("Не удалось загрузить сценарии. Обнови страницу и попробуй снова.");
        } else {
          setScenarios(data);
        }
      } catch {
        if (active) setAccess("failed");
      }
    }

    void load();
    return () => { active = false; };
  }, [saveOption]);

  async function save() {
    if (!supabase || !owner || !saveOption || saving || saved) return;
    setSaving(true);
    setMessage("");
    try {
      const { data, error } = await supabase.from("purchase_scenarios")
        .insert({
          owner_id: owner,
          title: "Ремонт квартиры",
          amount: purchaseAmount,
          requested_on: "2026-11-28",
          selected_option: saveOption.title,
          payment_on: saveOption.date,
          projected_free_balance: saveOption.remainder,
          savings_change: -saveOption.savings,
        })
        .select(fields).single<Scenario>();
      if (error || !data) {
        setMessage("Не удалось сохранить сценарий. Попробуй ещё раз.");
        return;
      }
      setSaved(true);
      setMessage("Сценарий сохранён.");
    } catch {
      setMessage("Не удалось связаться с базой. Попробуй ещё раз.");
    } finally {
      setSaving(false);
    }
  }

  async function update(event: FormEvent<HTMLFormElement>, scenario: Scenario) {
    event.preventDefault();
    if (!supabase || saving) return;
    const values = new FormData(event.currentTarget);
    const title = String(values.get("title") ?? "").trim();
    const rawAmount = String(values.get("amount") ?? "").trim().replace(",", ".");
    const amount = Number(rawAmount);
    if (!title || !/^\d+(\.\d{1,2})?$/.test(rawAmount) || amount <= 0 || amount > 999999999999.99) {
      setMessage("Введи название и сумму больше нуля, не более двух знаков после запятой.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const { data, error } = await supabase.from("purchase_scenarios").update({
        title,
        amount,
        projected_free_balance: scenario.projected_free_balance + scenario.amount - amount,
        saved_at: new Date().toISOString(),
      }).eq("id", scenario.id).select(fields).single<Scenario>();
      if (error || !data) {
        setMessage("Не удалось изменить сценарий. Проверь подключение и попробуй ещё раз.");
        return;
      }
      setScenarios((items) => items?.map((item) => item.id === data.id ? data : item) ?? null);
      setEditing(null);
      setMessage("Изменения сохранены.");
    } catch {
      setMessage("Не удалось связаться с базой. Попробуй ещё раз.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!supabase || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const { data, error } = await supabase.from("purchase_scenarios").delete()
        .eq("id", id).select("id").maybeSingle();
      if (error || !data) {
        setMessage("Не удалось удалить сценарий. Обнови страницу и попробуй ещё раз.");
        return;
      }
      setScenarios((items) => items?.filter((item) => item.id !== id) ?? null);
      setDeleting(null);
      setMessage("Сценарий удалён.");
    } catch {
      setMessage("Не удалось связаться с базой. Попробуй ещё раз.");
    } finally {
      setSaving(false);
    }
  }

  if (access === "loading" || access === "unconfigured") return null;

  if (saveOption) {
    return (
      <div className="horizon-details-save">
        {access === "client" && !saved && (
          <Button type="button" className="horizon-purchase-submit" disabled={saving} onClick={save}>
            {saving ? "Сохраняем…" : "Сохранить сценарий"}
          </Button>
        )}
        {saved && <Button asChild><Link href="/#horizon-saved-title">Открыть мои сценарии</Link></Button>}
        {access === "guest" && <p><Link href={`/access?option=${saveOption.id}`}>Войди как клиент</Link>, чтобы сохранить сценарий.</p>}
        {access === "forbidden" && <p>Сохранять сценарии может клиент.</p>}
        {access === "failed" && <p>Не удалось проверить доступ. Обнови страницу.</p>}
        {message && <p role="status">{message}</p>}
      </div>
    );
  }

  if (access === "forbidden") return null;

  return (
    <section className="horizon-saved" aria-labelledby="horizon-saved-title">
      <h2 id="horizon-saved-title">Мои сценарии</h2>
      {access === "guest" && <p><Link href="/access">Войди как клиент</Link>, чтобы открыть свои сценарии.</p>}
      {access === "failed" && <p>Не удалось проверить доступ. Обнови страницу.</p>}
      {access === "client" && (
        <>
          {scenarios === null && !message && <p>Загружаем сценарии…</p>}
          {scenarios?.length === 0 && <p>Сохранённых сценариев пока нет.</p>}
          {scenarios && scenarios.length > 0 && (
            <ul>
              {scenarios.map((scenario) => (
                <li key={scenario.id}>
                  <h3>{scenario.title}</h3>
                  <strong className="horizon-scenario-amount">{money.format(scenario.amount)}</strong>
                  <time dateTime={scenario.payment_on}>{calendar.format(new Date(scenario.payment_on))}</time>
                  {editing === scenario.id ? (
                    <form className="horizon-scenario-edit" onSubmit={(event) => update(event, scenario)}>
                      <label>Название<input name="title" defaultValue={scenario.title} required /></label>
                      <label>Сумма, ₽<input name="amount" inputMode="decimal" defaultValue={scenario.amount} required /></label>
                      <div className="horizon-scenario-actions">
                        <Button type="submit" size="sm" disabled={saving}>Сохранить изменения</Button>
                        <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setEditing(null); setMessage(""); }}>Отмена</Button>
                      </div>
                    </form>
                  ) : deleting === scenario.id ? (
                    <>
                      <p>Удалить этот сценарий?</p>
                      <div className="horizon-scenario-actions">
                        <Button type="button" size="sm" variant="destructive" disabled={saving} onClick={() => remove(scenario.id)}>Подтвердить удаление</Button>
                        <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setDeleting(null); setMessage(""); }}>Отмена</Button>
                      </div>
                    </>
                  ) : (
                    <div className="horizon-scenario-actions">
                      <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setDeleting(null); setEditing(scenario.id); setMessage(""); }}>Изменить</Button>
                      <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => { setEditing(null); setDeleting(scenario.id); setMessage(""); }}>Удалить</Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p role="status">{message}</p>
        </>
      )}
    </section>
  );
}
