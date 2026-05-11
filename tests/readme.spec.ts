import { test, expect } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

test("AC5: README documents how to run locally and how to swap seeded docs", () => {
  const readmePath = join(process.cwd(), "README.md");
  expect(existsSync(readmePath)).toBe(true);

  const contents = readFileSync(readmePath, "utf8").toLowerCase();
  expect(contents).toContain("docschat");
  expect(contents).toMatch(/pnpm (dev|install)/);
  expect(contents).toContain("data/docs");
  expect(contents).toMatch(/deploy|vercel/);
});

test("AC5: sample-question chips trigger the chat without manual typing", async ({ page }) => {
  await page.goto("/");
  const chip = page.getByRole("button", { name: /Acme/i }).first();
  await expect(chip).toBeVisible();
  await chip.click();

  const assistant = page.getByTestId("assistant-message").last();
  await expect(assistant).toBeVisible({ timeout: 10_000 });
  const citation = assistant.getByTestId("citation").first();
  await expect(citation).toBeVisible({ timeout: 10_000 });
});
