import {
    test,
    expect
} from "@playwright/test";


test.beforeEach(async function ({ page }) {
    await page.goto("/");
});


test("renders the historical exhibition", async function ({ page }) {
    await expect(
        page.getByRole("heading", { level: 1 })
    ).toBeVisible();

    await expect(
        page.locator(".hotspot")
    ).toHaveCount(5);

    await expect(
        page.locator(".index-button")
    ).toHaveCount(5);

    await expect(
        page.locator("#source-list li")
    ).toHaveCount(5);

    await expect(
        page.locator("#reader")
    ).toBeHidden();
});


test("opens a chapter through a punch card hotspot", async function ({ page }) {
    const hotspot = page.getByRole("button", {
        name: "01 Before the computer.",
        exact: true
    });

    await hotspot.click();

    await expect(
        page.locator("#reader")
    ).toBeVisible();

    await expect(
        page.locator("#story-title")
    ).toHaveText("Before the computer.");

    await expect(
        hotspot
    ).toHaveAttribute("aria-expanded", "true");

    await expect(
        page.locator("#story-title")
    ).toBeFocused();

    await expect(
        page.locator("#story-image")
    ).toBeVisible();
});


test("opens a chapter through the historical index", async function ({ page }) {
    const entry = page.locator(".index-button").filter({
        hasText: "The women of ENIAC."
    });

    await entry.click();

    await expect(
        page.locator("#story-title")
    ).toHaveText("The women of ENIAC.");

    await expect(
        page.locator("#chapter-progress")
    ).toHaveText("03 / 05");

    await expect(
        entry
    ).toHaveAttribute("aria-expanded", "true");
});


test("navigates between chapters and enforces navigation boundaries", async function ({ page }) {
    await page.locator(".hotspot").first().click();

    const previous = page.locator("#previous-story");
    const next = page.locator("#next-story");

    await expect(previous).toBeDisabled();

    await next.click();

    await expect(
        page.locator("#story-title")
    ).toHaveText("The invisible workforce.");

    await expect(previous).toBeEnabled();

    await previous.click();

    await expect(
        page.locator("#story-title")
    ).toHaveText("Before the computer.");

    await page.locator(".index-button").last().click();

    await expect(
        page.locator("#chapter-progress")
    ).toHaveText("05 / 05");

    await expect(next).toBeDisabled();
});


test("supports keyboard activation and Escape dismissal", async function ({ page }) {
    const hotspot = page.locator(".hotspot").first();

    await hotspot.focus();
    await page.keyboard.press("Enter");

    await expect(
        page.locator("#reader")
    ).toBeVisible();

    await expect(
        page.locator("#story-title")
    ).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(
        page.locator("#reader")
    ).toBeHidden();

    await expect(hotspot).toBeFocused();

    await expect(
        hotspot
    ).toHaveAttribute("aria-expanded", "false");
});


test("restores focus to the index entry after closing", async function ({ page }) {
    const entry = page.locator(".index-button").nth(2);

    await entry.click();

    await page.locator("#close-story").click();

    await expect(
        page.locator("#reader")
    ).toBeHidden();

    await expect(entry).toBeFocused();

    await expect(
        entry
    ).toHaveAttribute("aria-expanded", "false");
});