import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    PLAYWRIGHT_BASE_URL: z.url().default("http://localhost:3000"),
    CLERK_TEST_EMAIL: z.string().email(),
    CLERK_TEST_PASSWORD: z.string().min(1),
    CI: z.string().optional(),
  },

  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
