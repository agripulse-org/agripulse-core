import { test, expect } from "@playwright/test";
import { uniqueName } from "../fixtures";
import { env } from "../env";

test.describe("Soil Analyses", () => {
  let soilId: string;
  const soilName = uniqueName("AnalysisTestField");

  test.beforeAll(async ({ browser }) => {
    // Create a soil profile to use for analysis tests
    const context = await browser.newContext({
      storageState: ".auth/user.json",
      baseURL: env.PLAYWRIGHT_BASE_URL,
    });
    const page = await context.newPage();
    await page.goto("/soils/create");

    await page.getByTestId("latitude-input").fill("41.9981");
    await page.getByTestId("longitude-input").fill("21.4254");
    await page.getByTestId("soil-next-button").click();
    await page.getByTestId("soil-name-input").fill(soilName);
    await page.getByTestId("soil-submit-button").click();

    // Soil creation calls reverse geocoding (Nominatim) which can be slow
    await page.waitForURL("/soils", { timeout: 30_000 });

    // Navigate to the soil to get its ID
    const card = page.getByTestId("soil-card").filter({ hasText: soilName });
    await card.getByTestId("view-soil-button").click();
    await page.waitForURL(/\/soils\/.+/, { timeout: 10_000 });

    const currentUrl = page.url();
    soilId = currentUrl.split("/soils/")[1].split("/")[0];

    await context.close();
  });

  test.afterAll(async ({ browser }) => {
    if (!soilId) return;

    const context = await browser.newContext({
      storageState: ".auth/user.json",
      baseURL: env.PLAYWRIGHT_BASE_URL,
    });
    const page = await context.newPage();
    await page.goto("/soils");
    const card = page.getByTestId("soil-card").filter({ hasText: soilName });
    const deleteBtn = card.getByTestId("delete-soil-button");
    const count = await deleteBtn.count();
    if (count > 0) {
      await deleteBtn.click();
      const confirmBtn = page.getByTestId("confirm-button");
      if (await confirmBtn.isVisible()) {
        await confirmBtn.click();
      }
    }
    await context.close();
  });

  test("create analysis via auto-load and poll for completion", async ({
    page,
  }) => {
    await page.goto(`/soils/${soilId}`);

    await page.getByTestId("tab-analyses").click();
    await page.getByTestId("new-analysis-button").click();

    // Modal should open
    await expect(page.getByTestId("mode-auto-button")).toBeVisible();
    await expect(page.getByTestId("mode-import-button")).toBeVisible();

    // Select first depth option
    const firstDepthOption = page.getByTestId(/^depth-option-/).first();
    await firstDepthOption.click();

    await page.getByTestId("create-analysis-button").click();

    // Should navigate to analysis detail page
    await page.waitForURL(/\/soils\/.+\/analyses\/.+/, { timeout: 15_000 });
    await expect(page).toHaveURL(/\/analyses\//);
  });

  test("analysis appears in analyses tab with status", async ({ page }) => {
    await page.goto(`/soils/${soilId}`);

    await page.getByTestId("tab-analyses").click();

    // Should see at least one analysis card
    await expect(page.getByTestId("analysis-card").first()).toBeVisible({
      timeout: 10_000,
    });

    // Status indicator should be present
    const statusEl = page.getByTestId("analysis-status").first();
    await expect(statusEl).toBeVisible();

    const status = await statusEl.getAttribute("data-status");
    expect(["PENDING", "SUCCESS", "FAILED"]).toContain(status);
  });

  test("poll for analysis completion (SUCCESS or FAILED)", async ({ page }) => {
    await page.goto(`/soils/${soilId}`);
    await page.getByTestId("tab-analyses").click();

    const statusEl = page.getByTestId("analysis-status").first();
    await expect(statusEl).toBeVisible({ timeout: 10_000 });

    // Poll until not PENDING (up to 90s)
    await expect(async () => {
      await page.reload();
      await page.getByTestId("tab-analyses").click();
      const el = page.getByTestId("analysis-status").first();
      await expect(el).toBeVisible();
      const status = await el.getAttribute("data-status");
      expect(status).not.toBe("PENDING");
    }).toPass({ timeout: 90_000, intervals: [5_000] });
  });

  test("view analysis results page", async ({ page }) => {
    await page.goto(`/soils/${soilId}`);
    await page.getByTestId("tab-analyses").click();

    const firstCard = page.getByTestId("analysis-card").first();
    await expect(firstCard).toBeVisible({ timeout: 10_000 });
    await firstCard.click();

    await expect(page).toHaveURL(/\/analyses\//, { timeout: 10_000 });
  });
});
