import { test, expect } from "@playwright/test";
import { uniqueName } from "../fixtures";
import { env } from "../env";

test.describe("Notes", () => {
  let noteTitle: string;
  let soilName: string;
  let soilId: string;

  test.beforeAll(async ({ browser }) => {
    soilName = uniqueName("NotesTestField");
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
    await page.waitForURL("/soils", { timeout: 15_000 });

    const card = page.getByTestId("soil-card").filter({ hasText: soilName });
    await card.getByTestId("view-soil-button").click();
    await page.waitForURL(/\/soils\/.+/, { timeout: 10_000 });

    soilId = page.url().split("/soils/")[1].split("/")[0];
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
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click();
      const confirmBtn = page.getByTestId("confirm-button");
      if (await confirmBtn.isVisible()) await confirmBtn.click();
    }
    await context.close();
  });

  test("create a note from the Notes page", async ({ page }) => {
    noteTitle = uniqueName("TestNote");

    await page.goto("/notes");
    await page.getByTestId("add-note-button").click();

    // Note form modal should appear
    await expect(page.getByTestId("note-title-input")).toBeVisible();
    await page.getByTestId("note-title-input").fill(noteTitle);
    await page
      .getByTestId("note-description-input")
      .fill("E2E test note description");

    // Add a tag
    await page.getByTestId("note-tag-input").fill("e2e-test");
    await page.getByTestId("note-tag-input").press(" ");

    await page.getByTestId("note-submit-button").click();

    // Note should appear in the list
    await expect(
      page.getByTestId("note-card").filter({ hasText: noteTitle }),
    ).toBeVisible({
      timeout: 10_000,
    });
  });

  test("search finds the created note", async ({ page }) => {
    await page.goto("/notes");

    await page.getByTestId("notes-search-input").fill(noteTitle);

    // Wait for debounce
    await page.waitForTimeout(500);

    await expect(
      page.getByTestId("note-card").filter({ hasText: noteTitle }),
    ).toBeVisible({
      timeout: 10_000,
    });
  });

  test("edit a note", async ({ page }) => {
    await page.goto("/notes");

    const card = page.getByTestId("note-card").filter({ hasText: noteTitle });
    await card.getByTestId("note-edit-button").click();

    const updatedTitle = `${noteTitle}_updated`;
    await expect(page.getByTestId("note-title-input")).toBeVisible();
    await page.getByTestId("note-title-input").clear();
    await page.getByTestId("note-title-input").fill(updatedTitle);
    await page.getByTestId("note-submit-button").click();

    noteTitle = updatedTitle;
    await expect(
      page.getByTestId("note-card").filter({ hasText: noteTitle }),
    ).toBeVisible({
      timeout: 10_000,
    });
  });

  test("delete a note", async ({ page }) => {
    await page.goto("/notes");

    const card = page.getByTestId("note-card").filter({ hasText: noteTitle });
    await card.getByTestId("note-delete-button").click();

    // Confirm deletion
    await expect(page.getByTestId("confirm-button")).toBeVisible();
    await page.getByTestId("confirm-button").click();

    await expect(
      page.getByTestId("note-card").filter({ hasText: noteTitle }),
    ).not.toBeVisible({
      timeout: 10_000,
    });
  });
});
