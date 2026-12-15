import { test, expect } from "@playwright/test";

test("клиент продолжает вход после временной ошибки загрузки роли", async ({ page }) => {
  const api = "https://horizon-test.invalid";
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    email: "client@example.test",
    aud: "authenticated",
  };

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

  let failProfile = true;
  await page.route(`${api}/rest/v1/profiles?*`, (route) => {
    if (failProfile) {
      failProfile = false;
      return route.fulfill({ status: 500, json: { message: "Temporary profile error" } });
    }
    return route.fulfill({ json: { role: "client" } });
  });

  await page.goto("/access?option=salary");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Пароль").fill("playwright-fixture");
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("профиль роли не найден");

  await page.reload();
  const retry = page.getByRole("button", { name: "Продолжить вход" });
  await expect(retry).toBeVisible();
  await retry.click();

  await expect(page).toHaveURL(/\/purchase\/details\?option=salary$/);
  await expect(page.getByRole("button", { name: "Сохранить сценарий" })).toBeVisible();
});
