import { test, expect } from "@playwright/test";

test("AC1: chat UI loads quickly and shows clickable sample questions", async ({ page }) => {
  const start = Date.now();
  await page.goto("/", { waitUntil: "domcontentloaded" });

  // Heading + chat input must be visible
  await expect(page.getByRole("heading", { name: /DocsChat/i })).toBeVisible();
  await expect(page.getByPlaceholder(/ask a question/i)).toBeVisible();

  // Sample question chips must be visible and clickable
  const chips = page.getByRole("button", { name: /Acme/i });
  await expect(chips.first()).toBeVisible();
  expect(await chips.count()).toBeGreaterThanOrEqual(3);

  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(5_000);
});
