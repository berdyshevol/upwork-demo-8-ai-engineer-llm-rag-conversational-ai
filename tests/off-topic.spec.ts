import { test, expect } from "@playwright/test";

test("AC4: off-topic question yields a graceful 'I don't know' rather than hallucinating", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByPlaceholder(/ask a question/i)
    .fill("What is the airspeed velocity of an unladen swallow?");
  await page.getByRole("button", { name: /^send$/i }).click();

  const assistant = page.getByTestId("assistant-message").last();
  await expect(assistant).toBeVisible({ timeout: 10_000 });

  // Wait for streaming to settle by polling the inner text
  await expect
    .poll(async () => (await assistant.innerText()).toLowerCase(), {
      timeout: 8_000,
    })
    .toContain("i don't know");

  // No citation markers should be present in the answer
  const citations = assistant.getByTestId("citation");
  expect(await citations.count()).toBe(0);
});
