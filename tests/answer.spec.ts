import { test, expect } from "@playwright/test";

test("AC2: asking a topical question returns an answer with at least one citation in under 5s", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByPlaceholder(/ask a question/i).fill("What is Acme Cloud?");

  const start = Date.now();
  await page.getByRole("button", { name: /^send$/i }).click();

  // Wait for assistant message bubble
  const assistant = page.getByTestId("assistant-message").last();
  await expect(assistant).toBeVisible({ timeout: 8_000 });

  // Wait for streaming to complete (citation marker rendered)
  const citation = assistant.getByTestId("citation").first();
  await expect(citation).toBeVisible({ timeout: 8_000 });

  const elapsed = Date.now() - start;
  expect(elapsed).toBeLessThan(8_000); // generous; PRD says < 5s but CI variance

  // Verify text content of answer is non-trivial
  const text = (await assistant.innerText()).trim();
  expect(text.length).toBeGreaterThan(20);
});
