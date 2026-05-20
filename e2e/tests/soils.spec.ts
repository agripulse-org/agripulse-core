import { test, expect } from "@playwright/test";
import { uniqueName } from "../fixtures";

test.describe("Soil Profiles", () => {
  let soilName: string;
  let soilId: string;

  test("create soil profile via two-step form", async ({ page }) => {
    soilName = uniqueName("TestField");

    await page.goto("/soils");
    await page.getByTestId("add-soil-button").click();

    await expect(page).toHaveURL("/soils/create");

    // Step 1: Set coordinates via latitude/longitude inputs
    await page.getByTestId("latitude-input").fill("41.8780");
    await page.getByTestId("longitude-input").fill("-93.0977");

    await page.getByTestId("soil-next-button").click();

    // Step 2: Fill in name and description
    await page.getByTestId("soil-name-input").fill(soilName);
    await page.getByTestId("soil-description-input").fill("E2E test soil profile description");

    await page.getByTestId("soil-submit-button").click();

    // Should redirect to soils list after creation (reverse geocoding can be slow)
    await page.waitForURL("/soils", { timeout: 30_000 });
    await expect(page.getByTestId("soil-card").filter({ hasText: soilName })).toBeVisible();
  });

  test("view soil details and navigate tabs", async ({ page }) => {
    await page.goto("/soils");

    const card = page.getByTestId("soil-card").filter({ hasText: soilName });
    await expect(card).toBeVisible();
    await card.getByTestId("view-soil-button").click();

    await expect(page).toHaveURL(/\/soils\/.+/, { timeout: 10_000 });

    // Extract soil ID from URL
    const url = page.url();
    soilId = url.split("/soils/")[1].split("/")[0];

    // Verify tabs are present and navigable
    await expect(page.getByTestId("tab-overview")).toBeVisible();
    await expect(page.getByTestId("tab-analyses")).toBeVisible();
    await expect(page.getByTestId("tab-notes")).toBeVisible();
    await expect(page.getByTestId("tab-chat")).toBeVisible();

    // Navigate to analyses tab
    await page.getByTestId("tab-analyses").click();
    await expect(page.getByTestId("new-analysis-button")).toBeVisible();

    // Navigate to notes tab
    await page.getByTestId("tab-notes").click();
  });

  test("edit soil profile", async ({ page }) => {
    await page.goto("/soils");

    const card = page.getByTestId("soil-card").filter({ hasText: soilName });
    await card.getByTestId("edit-soil-button").click();

    await expect(page).toHaveURL(/\/soils\/.+\/edit/, { timeout: 10_000 });

    const updatedName = `${soilName}_edited`;
    await page.getByTestId("soil-name-input").clear();
    await page.getByTestId("soil-name-input").fill(updatedName);
    await page.getByTestId("soil-submit-button").click();

    // Edit form navigates back to the soils list on success
    await page.waitForURL("/soils", { timeout: 20_000 });

    soilName = updatedName;
    await expect(page.getByTestId("soil-card").filter({ hasText: updatedName })).toBeVisible();
  });

  test("delete soil profile", async ({ page }) => {
    await page.goto("/soils");

    const card = page.getByTestId("soil-card").filter({ hasText: soilName }).first();
    await card.getByTestId("delete-soil-button").click();

    // Confirm deletion dialog
    await expect(page.getByTestId("confirm-button")).toBeVisible();
    await page.getByTestId("confirm-button").click();

    // Card should be gone
    await expect(page.getByTestId("soil-card").filter({ hasText: soilName })).not.toBeVisible({
      timeout: 10_000,
    });
  });
});
