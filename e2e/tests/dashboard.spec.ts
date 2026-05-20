import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("dashboard renders stat cards", async ({ page }) => {
    await page.goto("/");

    // Wait for auth to initialize and sidebar to appear
    await page.waitForSelector('[data-testid="nav-dashboard"]', {
      timeout: 20_000,
    });

    // Dashboard title should be visible (the large h1 in the main content, not the hidden mobile header)
    await expect(
      page
        .getByRole("heading", { level: 1 })
        .filter({ hasText: /dashboard/i })
        .first(),
    ).toBeVisible();

    // At least one stat card should render
    const statCards = page.locator(".bg-card.border");
    await expect(statCards.first()).toBeVisible({ timeout: 10_000 });
  });

  test("language switch changes UI text", async ({ page }) => {
    await page.goto("/");

    // Get current language indicator text
    const langToggle = page.getByTestId("lang-toggle");
    await expect(langToggle).toBeVisible();

    const initialText = await langToggle.innerText();

    await langToggle.click();

    // Language should have switched
    const newText = await langToggle.innerText();
    expect(newText).not.toBe(initialText);

    // Switch back
    await langToggle.click();
    await expect(langToggle).toHaveText(initialText);
  });

  test("sidebar navigation links are present", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByTestId("nav-dashboard")).toBeVisible();
    await expect(page.getByTestId("nav-soils")).toBeVisible();
    await expect(page.getByTestId("nav-notes")).toBeVisible();
    await expect(page.getByTestId("nav-conversations")).toBeVisible();
  });

  test("navigate to soils via sidebar", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("nav-soils").click();
    await expect(page).toHaveURL("/soils");
  });

  test("navigate to notes via sidebar", async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("nav-notes").click();
    await expect(page).toHaveURL("/notes");
  });
});
