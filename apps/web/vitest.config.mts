import { defineConfig } from "vitest/config";

// Testuojamos tik grynosios bibliotekos; React komponentams naudojami
// Playwright scenarijai su realia programa.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
