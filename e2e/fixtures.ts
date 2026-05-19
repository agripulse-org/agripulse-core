import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

export function uniqueName(label: string = "Item"): string {
  return `E2E_${Date.now()}_${label}`;
}

type CleanupFixtures = {
  cleanupItems: string[];
  registerCleanup: (soilId: string) => void;
};

export const test = base.extend<CleanupFixtures>({
  cleanupItems: async ({}, use) => {
    const items: string[] = [];
    await use(items);
  },
  registerCleanup: async ({ cleanupItems }, use) => {
    await use((id: string) => cleanupItems.push(id));
  },
});
