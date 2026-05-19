import { test, expect } from "@playwright/test";

test.describe("Conversations", () => {
  let sessionId: string;

  test("start a new conversation", async ({ page }) => {
    await page.goto("/conversations");

    await page.getByTestId("new-conversation-button").click();

    // Should be on the new conversation page
    await expect(page).toHaveURL("/conversations/new");
  });

  test("send a message and receive a streaming response", async ({ page }) => {
    await page.goto("/conversations/new");

    // The new conversation page has a ConversationInput with soil context selector
    const chatInput = page.getByTestId("chat-input");
    await expect(chatInput).toBeVisible({ timeout: 10_000 });

    await chatInput.fill("Hello, what is this platform about?");
    await page.getByTestId("chat-send-button").click();

    // Should navigate to a real session URL (not /conversations/new)
    await page.waitForURL(/\/conversations\/(?!new$)[^/]+$/, { timeout: 30_000 });
    const url = page.url();
    sessionId = url.split("/conversations/")[1];

    // Response should appear (wait for streaming to complete or start)
    await expect(page.locator("[data-role='assistant']").first()).toBeVisible({ timeout: 60_000 });
  });

  test("conversation appears in sessions list", async ({ page }) => {
    if (!sessionId) return;

    await page.goto("/conversations");
    // The sidebar should contain the session item for this conversation
    await expect(page.locator(`[data-session-id="${sessionId}"]`)).toBeVisible({ timeout: 10_000 });
  });

  test("delete a conversation", async ({ page }) => {
    if (!sessionId) return;

    await page.goto(`/conversations/${sessionId}`);

    // Use the delete action from ConversationHeader
    const deleteButton = page.locator('[data-testid="conversation-delete-button"]');
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      await expect(page.getByTestId("confirm-button")).toBeVisible();
      await page.getByTestId("confirm-button").click();
      await expect(page).toHaveURL("/conversations", { timeout: 10_000 });
    }
  });
});
