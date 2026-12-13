"use client";

import { useEffect, useState } from "react";
import { depositFields, supabase, type DepositSettings } from "@/lib/supabase-browser";

export function DepositDetail({ fallback }: { fallback: string }) {
  const [detail, setDetail] = useState(fallback);

  useEffect(() => {
    const db = supabase;
    if (!db) return;
    let active = true;

    async function refresh() {
      if (!db) return;
      const { data: { user } } = await db.auth.getUser();
      if (!active) return;
      if (!user) {
        setDetail(fallback);
        return;
      }

      const { data, error } = await db.from("accounts").select(depositFields)
        .eq("owner_id", user.id).eq("kind", "deposit").order("id").limit(1)
        .maybeSingle<DepositSettings>();
      if (!active) return;
      if (error || !data) {
        setDetail(error ? "Не удалось загрузить условия вклада" : "Вклад пока не добавлен");
        return;
      }
      const date = data.ends_on && new Date(data.ends_on + "T00:00:00Z").toLocaleDateString("ru-RU", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
      });
      setDetail([
        data.annual_rate === null ? null : data.annual_rate.toLocaleString("ru-RU") + "%",
        date ? "до " + date : null,
        data.note,
      ].filter(Boolean).join(" · ") || "Условия не указаны");
    }

    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
    };
  }, [fallback]);

  return <p className="horizon-account-detail">{detail}</p>;
}
