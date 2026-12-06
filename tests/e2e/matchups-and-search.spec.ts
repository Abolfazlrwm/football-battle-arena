import { expect, test, type Page } from "@playwright/test";

/**
 * Freeform matchups and global search — the two interactive surfaces
 * that v1.2.0 changed. Covers the regressions fixed there (same club on
 * both sides, Enter on the close button navigating away) and the new
 * behaviour (seeded share links for any pairing, swap, keyboard search).
 */

test.describe("freeform matchups", () => {
  test("a lone ?a= never puts the same club on both sides", async ({ page }) => {
    // Barcelona is the default "Team B"; v1.1.0 rendered Barcelona vs Barcelona here.
    await page.goto("/battles?a=barcelona");
    const pickerA = page.getByLabel("Team A");
    const pickerB = page.getByLabel("Team B");
    await expect(pickerA).toHaveValue("barcelona");
    await expect(pickerB).not.toHaveValue("barcelona");
  });

  test("a seeded custom matchup link replays the identical match", async ({ page }) => {
    const url = "/battles?a=lyon&b=liverpool&seed=2468";
    await page.goto(url);
    const whistle = page.getByText(/Full time · match #2468/);
    await expect(whistle).toBeVisible({ timeout: 15_000 });
    const firstRun = await page.getByText(/^Final score/).innerText();
    const report = (await page.getByText(/Arena match #2468\./).innerText()).trim();

    await page.reload();
    await expect(whistle).toBeVisible({ timeout: 15_000 });
    expect(await page.getByText(/^Final score/).innerText()).toBe(firstRun);
    await expect(page.getByText(/Arena match #2468\./)).toHaveText(report);
    await expect(page.getByText("Copy match link")).toBeVisible();
  });

  test("full-time stats replay identically with the seed", async ({ page }) => {
    await page.goto("/battles?a=lyon&b=liverpool&seed=2468");
    const panel = page.getByRole("region", { name: "Match stats" });
    await expect(panel).toBeVisible({ timeout: 15_000 });
    await expect(panel.getByText("Possession %")).toBeVisible();
    const first = await panel.innerText();
    await page.reload();
    await expect(panel).toBeVisible({ timeout: 15_000 });
    expect(await panel.innerText()).toBe(first);
  });

  test("swap sides flips the pairing and the shareable URL", async ({ page }) => {
    await page.goto("/battles?a=lyon&b=liverpool");
    await page.waitForLoadState("networkidle"); // hydrated: the click must reach React
    await page.getByRole("button", { name: "Swap sides" }).click();
    await expect(page.getByLabel("Team A")).toHaveValue("liverpool");
    await expect(page.getByLabel("Team B")).toHaveValue("lyon");
    await expect(page).toHaveURL(/\/battles\?a=liverpool&b=lyon$/);
  });

  test("changing the pairing drops a stale seed instead of replaying it", async ({ page }) => {
    await page.goto("/battles?a=lyon&b=liverpool&seed=2468");
    await expect(page.getByText(/Full time · match #2468/)).toBeVisible({ timeout: 15_000 });
    await page.getByLabel("Team B").selectOption("arsenal");
    await expect(page).toHaveURL(/\/battles\?a=lyon&b=arsenal$/);
    await expect(page.getByRole("button", { name: "Simulate Match" })).toBeVisible();
    await expect(page.getByText(/match #2468/)).toHaveCount(0);
  });

  test("a curated pairing links to its full battle page", async ({ page }) => {
    await page.goto("/battles?a=barcelona&b=real-madrid");
    await page.getByRole("link", { name: /El Clásico: full page/ }).click();
    await expect(page).toHaveURL(/\/battles\/real-madrid-vs-barcelona$/);
  });

  test("skip to full time lands on the final whistle", async ({ page }) => {
    await page.goto("/battles/real-madrid-vs-barcelona");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: "Simulate Match" }).click();
    await page.getByRole("button", { name: "Skip to full time" }).click();
    await expect(page.getByText(/Full time · match #\d+/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip to full time" })).toHaveCount(0);
  });
});

/**
 * Opens the search palette. A click that lands before hydration is a
 * no-op, so retry until the dialog is actually up.
 */
async function openSearch(page: Page) {
  await expect(async () => {
    await page.getByRole("button", { name: /Search/ }).first().click({ timeout: 2_000 });
    await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
}

test.describe("global search", () => {
  test("keyboard search finds a captain by an unaccented name", async ({ page }) => {
    await page.goto("/");
    await openSearch(page);
    const box = page.getByRole("combobox", { name: /Search teams, captains, leagues/ });
    await expect(box).toBeFocused();
    await box.fill("odegaard");
    await expect(page.getByRole("option", { name: /Ødegaard/ })).toBeVisible();
    await box.press("Enter");
    await expect(page).toHaveURL(/\/captains\/martin-odegaard$/);
  });

  test("Enter on the close button closes instead of navigating", async ({ page }) => {
    await page.goto("/teams");
    await openSearch(page);
    const close = page.getByRole("button", { name: "Close search" });
    await close.focus();
    await close.press("Enter");
    await expect(page.getByRole("dialog", { name: "Search" })).toHaveCount(0);
    await expect(page).toHaveURL(/\/teams$/);
  });

  test("Tab stays inside the open dialog", async ({ page }) => {
    await page.goto("/");
    await openSearch(page);
    const dialog = page.getByRole("dialog", { name: "Search" });
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside).toBe(true);
    }
  });

  test("an empty result explains itself", async ({ page }) => {
    await page.goto("/");
    await openSearch(page);
    await page.getByRole("combobox").fill("zzzz-no-such-club");
    await expect(page.getByText(/No matches for/)).toBeVisible();
  });
});
