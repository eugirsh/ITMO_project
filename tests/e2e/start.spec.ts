import { test, expect } from "@playwright/test";

test("главная «Горизонта» и серверный маршрут доступны без ключей", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Горизонт" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Счета" })).toBeVisible();
  await page.getByRole("link", { name: "Проверить покупку" }).click();
  await expect(page.getByRole("heading", { name: "Симуляция траты" })).toBeVisible();
  await expect(page.getByText("Копилка", { exact: true })).toBeVisible();
  await expect(page.locator("input")).toHaveCount(0);
  await page.getByRole("link", { name: "Рассчитать последствия" }).click();
  await expect(page.getByRole("list", { name: "Варианты оплаты" }).getByRole("listitem")).toHaveCount(3);
  await page.getByRole("link", { name: /Дождаться зарплаты/ }).click();
  await expect(page.getByRole("heading", { name: "Как рассчитали" })).toBeVisible();
  await expect(page.locator(".horizon-result-summary")).toContainText(/110\s000/);
  await page.getByRole("link", { name: "Назад к сравнению" }).click();
  await page.getByRole("link", { name: "Назад к симуляции" }).click();
  await page.getByRole("link", { name: "Назад на главную" }).click();
  await expect(page.getByRole("heading", { name: "Горизонт" })).toBeVisible();

  const health = await request.get("/api/health");
  expect(health.ok()).toBe(true);
  expect(await health.json()).toMatchObject({ ok: true });
});
