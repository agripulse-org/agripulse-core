import { test, expect } from "@playwright/test";
import { env } from "../env";

// Override stored auth state — these tests exercise the login flow itself
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("Authentication", () => {
  test("login with valid credentials redirects to dashboard", async ({
    page,
  }) => {
    const email = env.CLERK_TEST_EMAIL;
    const password = env.CLERK_TEST_PASSWORD;

    await page.goto("/auth/login");

    await expect(page.getByTestId("login-email")).toBeVisible();
    await expect(page.getByTestId("login-password")).toBeVisible();
    await expect(page.getByTestId("login-submit")).toBeVisible();

    await page.getByTestId("login-email").fill(email);
    await page.getByTestId("login-password").fill(password);
    await page.getByTestId("login-submit").click();

    await page.waitForURL("/", { timeout: 30_000 });
    await expect(page).toHaveURL("/");
  });

  test("login with wrong password shows error", async ({ page }) => {
    await page.goto("/auth/login");

    await page.getByTestId("login-email").fill("wrong@example.com");
    await page.getByTestId("login-password").fill("wrongpassword123");
    await page.getByTestId("login-submit").click();

    await expect(page.locator("p.text-destructive")).toBeVisible({
      timeout: 10_000,
    });
  });

  test("unauthenticated access to protected route redirects to login", async ({
    page,
  }) => {
    await page.goto("/soils");

    await expect(page).toHaveURL(/auth\/login/, { timeout: 10_000 });
  });

  test("logout redirects to login page", async ({ page, browser }) => {
    const email = env.CLERK_TEST_EMAIL;
    const password = env.CLERK_TEST_PASSWORD;

    // Sign in first
    await page.goto("/auth/login");
    await page.getByTestId("login-email").fill(email);
    await page.getByTestId("login-password").fill(password);
    await page.getByTestId("login-submit").click();
    await page.waitForURL("/", { timeout: 30_000 });

    // Now log out
    await page.getByTestId("logout-button").click();
    await expect(page).toHaveURL(/auth\/login/, { timeout: 15_000 });
  });
});
