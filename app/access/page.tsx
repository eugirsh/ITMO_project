"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { purchaseOptions } from "@/lib/purchase-options";
import { supabase } from "@/lib/supabase-browser";

export default function TestAccess() {
  const [signedIn, setSignedIn] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const db = supabase;
    if (!db) return;
    const { data: { subscription } } = db.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || pending) return;
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(fields.get("email") ?? "").trim(),
        password: String(fields.get("password") ?? ""),
      });
      if (error || !data.user) {
        setMessage("Не удалось войти. Проверь email и пароль тестового аккаунта.");
        return;
      }

      const { data: profile, error: profileError } = await supabase.from("profiles")
        .select("role").eq("id", data.user.id).maybeSingle();
      if (profileError || !profile) {
        setMessage("Вход выполнен, но профиль роли не найден. Проверь настройки аккаунта.");
        return;
      }
      const requestedOption = new URLSearchParams(window.location.search).get("option");
      const option = purchaseOptions.find((item) => item.id === requestedOption);
      const clientPage = option ? `/purchase/details?option=${option.id}` : "/";
      window.location.assign(profile.role === "admin" ? "/admin/accounts" : clientPage);
    } catch {
      setMessage("Не удалось связаться с Supabase. Попробуй ещё раз.");
    } finally {
      setPending(false);
    }
  }

  async function signOut() {
    if (!supabase || pending) return;
    setPending(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      setMessage(error ? "Не удалось выйти. Попробуй ещё раз." : "Вы вышли из тестовой сессии.");
    } catch {
      setMessage("Не удалось выйти. Попробуй ещё раз.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="horizon-home horizon-admin">
      <Link href="/">На главную</Link>
      <h1>Тестовый вход</h1>
      {!supabase ? (
        <p>Подключение к Supabase ещё не настроено.</p>
      ) : signedIn ? (
        <Button type="button" disabled={pending} onClick={signOut}>Выйти</Button>
      ) : (
        <form onSubmit={signIn}>
          <label>Email<input name="email" type="email" autoComplete="username" required /></label>
          <label>Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
          <Button type="submit" disabled={pending}>Войти</Button>
        </form>
      )}
      <p role="status">{message}</p>
    </main>
  );
}
