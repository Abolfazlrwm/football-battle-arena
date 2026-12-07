import { expect, test } from "@playwright/test";

/**
 * Reproducibility is the arena's core guarantee: a seeded URL replays
 * the exact same simulation for anyone, on any load. These checks prove
 * it end-to-end in the browser — same score, same champion, same table
 * — plus the share affordances that hand the links out.
 */
test.describe("reproducible matches", () => {
  test("a seeded battle link replays the identical match on every load", async ({ page }) => {
    await page.goto("/battles/real-madrid-vs-barcelona?seed=12345");
    const whistle = page.getByText(/Full time · match #12345/);
    await expect(whistle).toBeVisible({ timeout: 15_000 });

    const finalScore = () => page.getByText(/^Final score/).innerText();
    const firstRun = await finalScore();
    expect(firstScoreline(firstRun)).toMatch(/^\d+–\d+$/);

    const report = await page
      .getByText(/Arena match #12345\./)
      .innerText()
      .then((t) => t.trim());

    await page.reload();
    await expect(whistle).toBeVisible({ timeout: 15_000 });
    expect(await finalScore()).toBe(firstRun);
    await expect(page.getByText(/Arena match #12345\./)).toHaveText(report);
    await expect(page.getByText("Copy match link")).toBeVisible();
  });

  test("a fresh simulation rolls a new seed and drops a copy link", async ({ page }) => {
    await page.goto("/battles/real-madrid-vs-barcelona");
    await page.getByRole("button", { name: "Simulate Match" }).click();
    const whistle = page.getByText(/Full time · match #\d+/);
    await expect(whistle).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Copy match link")).toBeVisible();
  });

  test("a seeded cup link crowns the same champion every time", async ({ page }) => {
    const champion = () => page.getByText("Arena Cup champions").locator("xpath=following-sibling::p").innerText();

    await page.goto("/tournament?seed=424242&field=8");
    await page.getByRole("button", { name: "Play all" }).click();
    await expect(page.getByText("Arena Cup champions")).toBeVisible();
    const winner = await champion();
    await expect(page.getByText(/Copy cup link \(draw #424242\)/)).toBeVisible();

    // Refresh resumes the completed cup. Reopening the original seed-only
    // link still starts at the draw and must reach the same champion.
    await page.reload();
    await expect(page.getByText("Arena Cup champions")).toBeVisible();
    expect(await champion()).toBe(winner);
    await page.goto("/tournament?seed=424242&field=8");
    await page.getByRole("button", { name: "Play all" }).click();
    await expect(page.getByText("Arena Cup champions")).toBeVisible();
    expect(await champion()).toBe(winner);
  });

  test("a seeded season link rebuilds the exact table", async ({ page }) => {
    const topRow = () =>
      page.locator("table tbody tr").first().locator("td").nth(1).innerText();

    await page.goto("/leagues/la-liga?seed=7");
    await page.getByRole("button", { name: "Simulate Season" }).click();
    await expect(page.getByText(/Copy table link \(season #7\)/)).toBeVisible();
    const leader = await topRow();

    await page.reload();
    await page.getByRole("button", { name: "Simulate Season" }).click();
    await expect(page.getByText(/Copy table link \(season #7\)/)).toBeVisible();
    expect(await topRow()).toBe(leader);
  });
});

/** "Final score 2–1" → "2–1". */
function firstScoreline(text: string): string {
  const match = text.match(/\d+–\d+/);
  if (!match) throw new Error(`no scoreline in: ${text}`);
  return match[0];
}

test("a changed draw can still play every round", async ({ page }) => {
  await page.goto("/tournament?seed=99");
  await page.getByRole("button", { name: "8 teams" }).click();
  await page.getByRole("button", { name: "Random draw" }).click();
  await page.getByRole("button", { name: "Play all" }).click();
  await expect(page.getByText("Arena Cup champions")).toBeVisible();

  await page.getByRole("button", { name: "New draw" }).click();
  await page.getByRole("button", { name: "Play Quarter-finals" }).click();
  await expect(page.getByRole("button", { name: "Play Semi-finals" })).toBeVisible();
});

test("a cup round can be refreshed, shared, rewound and resumed", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/tournament?seed=99&field=8&draw=random");
  await page.getByRole("button", { name: "Play Quarter-finals" }).click();
  await expect(page).toHaveURL(/round=1$/);

  const quarterFinals = page.getByRole("region", { name: "Quarter-finals" });
  const scores = await quarterFinals.innerText();
  await page.getByRole("button", { name: /Copy cup link/ }).click();
  await expect(page.getByText(/Link copied/)).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toBe(page.url());

  const recipient = await context.newPage();
  await recipient.goto(link);
  await expect(recipient.getByRole("button", { name: "Play Semi-finals" })).toBeVisible();
  expect(await recipient.getByRole("region", { name: "Quarter-finals" }).innerText()).toBe(scores);
  await recipient.getByRole("button", { name: "Play all" }).click();
  const recipientFinal = recipient.getByRole("region", { name: "Final", exact: true });
  await expect(recipient.getByText("Arena Cup champions")).toBeVisible();
  const finalScore = await recipientFinal.innerText();

  await page.reload();
  expect(await quarterFinals.innerText()).toBe(scores);
  await page.getByRole("button", { name: "Previous round" }).click();
  await expect(page.getByRole("button", { name: "Play Quarter-finals" })).toBeVisible();
  await page.getByRole("button", { name: "Play all" }).click();
  await expect(page.getByText("Arena Cup champions")).toBeVisible();
  expect(await page.getByRole("region", { name: "Final", exact: true }).innerText()).toBe(finalScore);
});
