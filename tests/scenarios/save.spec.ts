import { test, expect } from "@playwright/test";

test("клиент сохраняет расчёт и видит его после обновления", async ({ page }) => {
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    email: "client@example.test",
    aud: "authenticated",
  };
  const scenarios: Record<string, unknown>[] = [];
  const api = "https://horizon-test.invalid";

  await page.route(`${api}/auth/v1/token?*`, (route) => route.fulfill({
    json: {
      access_token: "playwright-access-token",
      refresh_token: "playwright-refresh-token",
      expires_in: 3600,
      token_type: "bearer",
      user,
    },
  }));
  await page.route(`${api}/auth/v1/user`, (route) => route.fulfill({ json: user }));
  await page.route(`${api}/rest/v1/profiles?*`, (route) => route.fulfill({
    json: { role: "client" },
  }));
  await page.route(`${api}/rest/v1/accounts?*`, (route) => route.fulfill({ json: null }));
  await page.route(`${api}/rest/v1/purchase_scenarios?*`, async (route) => {
    if (route.request().method() === "POST") {
      const scenario = { ...route.request().postDataJSON(), id: "saved-purchase" };
      scenarios.push(scenario);
      await route.fulfill({ status: 201, json: scenario });
      return;
    }
    await route.fulfill({ json: scenarios });
  });

  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/access");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Пароль").fill("playwright-fixture");
  await page.getByRole("button", { name: "Войти" }).click();
  await page.getByRole("link", { name: "Проверить покупку" }).click();
  await page.getByRole("link", { name: "Рассчитать последствия" }).click();
  await page.getByRole("link", { name: /Дождаться зарплаты/ }).click();
  await expect(page.getByRole("list", { name: "Выбранный вариант" })).toContainText("10 декабря");
  await expect(page.locator(".horizon-result-summary")).toContainText(/110\s000/);

  await page.getByRole("button", { name: "Сохранить сценарий" }).click();
  await expect(page.getByRole("status")).toHaveText("Сценарий сохранён.");
  expect(scenarios).toEqual([expect.objectContaining({
    owner_id: user.id,
    title: "Ремонт квартиры",
    amount: 300000,
    selected_option: "Дождаться зарплаты",
    payment_on: "2026-12-10",
    projected_free_balance: 110000,
  })]);

  const saved = page.getByRole("region", { name: "Мои сценарии" })
    .getByRole("listitem").filter({ hasText: "Ремонт квартиры" });
  await page.getByRole("link", { name: "Открыть мои сценарии" }).click();
  await expect(saved).toContainText(/300\s000/);

  const loaded = page.waitForResponse((response) =>
    response.url().startsWith(`${api}/rest/v1/purchase_scenarios?`) &&
    response.request().method() === "GET" && response.ok(),
  );
  await page.reload();
  await loaded;
  await expect(saved).toHaveCount(1);
  await expect(saved).toContainText(/300\s000/);
});
