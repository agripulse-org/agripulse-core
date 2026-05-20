import { test, expect } from "@playwright/test";
import { uniqueName } from "../fixtures";
import { env } from "../env";

test.describe("Soil Analyses", () => {
  let soilId: string;
  let analysisId: string;
  const soilName = uniqueName("AnalysisTestField");

  test.beforeAll(async ({ browser }) => {
    // Create a soil profile to use for analysis tests
    const context = await browser.newContext({
      storageState: ".auth/user.json",
      baseURL: env.PLAYWRIGHT_BASE_URL,
    });
    const page = await context.newPage();
    await page.goto("/soils/create");

    await page.getByTestId("latitude-input").fill("41.8780");
    await page.getByTestId("longitude-input").fill("-93.0977");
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
    await expect(card).toBeVisible({ timeout: 15_000 });
    await card.getByTestId("delete-soil-button").click();
    const confirmBtn = page.getByTestId("confirm-button");
    await expect(confirmBtn).toBeVisible({ timeout: 5_000 });
    await confirmBtn.click();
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

    const currentUrl = page.url();
    analysisId = currentUrl.split("/analyses/")[1].split("/")[0];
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
    expect(["PENDING", "FINISHED", "FAILED"]).toContain(status);
  });

  test("poll for analysis completion (FINISHED)", async ({ page }) => {
    test.setTimeout(120_000);

    await page.goto(`/soils/${soilId}`);
    await page.getByTestId("tab-analyses").click();
    await expect(page.getByTestId("analysis-status").first()).toBeVisible({ timeout: 10_000 });

    // Poll until status is FINISHED (up to 90s)
    await expect(async () => {
      await page.reload();
      await page.getByTestId("tab-analyses").click();
      const el = page.getByTestId("analysis-status").first();
      await expect(el).toBeVisible();
      const status = await el.getAttribute("data-status");
      expect(status).toBe("FINISHED");
    }).toPass({ timeout: 90_000, intervals: [5_000] });
  });

  test("view analysis results page", async ({ page }) => {
    await page.goto(`/soils/${soilId}/analyses/${analysisId}`);

    await expect(page).toHaveURL(/\/analyses\//, { timeout: 10_000 });
    await expect(page.getByTestId("soil-parameters-section")).toBeVisible({ timeout: 10_000 });
  });

  test("analysis results show soil parameters, weather and recommendations", async ({ page }) => {
    await page.goto(`/soils/${soilId}/analyses/${analysisId}`);

    // Soil parameters section must be present with a real pH value
    await expect(page.getByTestId("soil-parameters-section")).toBeVisible({ timeout: 10_000 });
    const phCard = page.getByTestId("metric-ph");
    await expect(phCard).toBeVisible();
    await expect(phCard).not.toContainText("—");

    // Weather section must be present with a real temperature value
    await expect(page.getByTestId("weather-section")).toBeVisible();
    const tempCard = page.getByTestId("metric-temperature");
    await expect(tempCard).toBeVisible();
    await expect(tempCard).not.toContainText("—");

    // At least one crop recommendation must be present
    await expect(page.getByTestId("recommendations-section")).toBeVisible();
    await expect(page.getByTestId("recommendation-card").first()).toBeVisible();
  });
});
