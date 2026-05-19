import { chromium, type FullConfig } from "@playwright/test";
import * as fs from "fs/promises";
import * as path from "path";
import { env } from "./env";

const authFile = path.join(process.cwd(), ".auth", "user.json");

export default async function globalSetup(_config: FullConfig) {
  const {
    PLAYWRIGHT_BASE_URL: baseURL,
    CLERK_TEST_EMAIL: email,
    CLERK_TEST_PASSWORD: password,
  } = env;

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(`${baseURL}/auth/login`);

  await page.getByTestId("login-email").fill(email);
  await page.getByTestId("login-password").fill(password);
  await page.getByTestId("login-submit").click();

  await page.waitForURL(`${baseURL}/`, { timeout: 30_000 });

  await fs.mkdir(path.dirname(authFile), { recursive: true });
  await context.storageState({ path: authFile });

  await browser.close();
}
