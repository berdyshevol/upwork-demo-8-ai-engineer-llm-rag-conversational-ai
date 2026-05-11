import { test, expect } from "@playwright/test";

test("AC3: clicking a citation reveals the exact source chunk in the side panel", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByPlaceholder(/ask a question/i).fill("How much does Acme Cloud cost?");
  await page.getByRole("button", { name: /^send$/i }).click();

  // Wait for assistant + at least one citation
  const assistant = page.getByTestId("assistant-message").last();
  const citation = assistant.getByTestId("citation").first();
  await expect(citation).toBeVisible({ timeout: 10_000 });

  // The side panel should be empty (or show a placeholder) before clicking
  const panel = page.getByTestId("source-panel");
  await expect(panel).toBeVisible();

  // Click the first citation
  await citation.click();

  // Side panel must reveal the source chunk content
  const activeChunk = page.getByTestId("active-source");
  await expect(activeChunk).toBeVisible();
  const text = (await activeChunk.innerText()).trim();
  expect(text.length).toBeGreaterThan(30);
  expect(text.toLowerCase()).toMatch(/acme|pricing|plan|price|cost|tier/);
});
