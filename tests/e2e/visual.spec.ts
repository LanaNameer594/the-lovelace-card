import {
    test,
    expect
} from "@playwright/test";

import type { Page } from "@playwright/test";


/* Visual test environment */

test.use({
    viewport: {
        width: 1440,
        height: 900
    },

    deviceScaleFactor: 1
});


/* Wait for the complete page and its fonts */

async function loadPage(page: Page): Promise<void> {
    await page.goto("/");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("ADA LOVELACE");

    await page.evaluate(async function () {
        await document.fonts.ready;
    });
}


/* Desktop snapshots */

test("desktop exhibition layout", async function ({ page }) {
    await loadPage(page);

    await expect(page).toHaveScreenshot(
        "desktop-exhibition.png",
        {
            fullPage: true,
            animations: "disabled"
        }
    );
});


test("desktop chapter reader", async function ({ page }) {
    await loadPage(page);

    await page.locator(".hotspot").first().click();

    await expect(
        page.locator("#story-image")
    ).toBeVisible();

    await page.mouse.move(0, 0);

    await expect(
        page.locator("#reader")
    ).toHaveScreenshot(
        "desktop-reader.png",
        {
            animations: "disabled"
        }
    );
});


test("desktop Encoding Lab", async function ({ page }) {
    await loadPage(page);

    await page.getByLabel("Inspect column").selectOption("1");

    await expect(
        page.locator("#encoding-character")
    ).toHaveText("D");

    await expect(
        page.locator("#encoding")
    ).toHaveScreenshot(
        "desktop-encoding.png",
        {
            animations: "disabled",
            caret: "hide"
        }
    );
});


/* Mobile snapshots */

test("mobile exhibition layout", async function ({ page }) {
    await page.setViewportSize({
        width: 390,
        height: 844
    });

    await loadPage(page);

    await expect(page).toHaveScreenshot(
        "mobile-exhibition.png",
        {
            fullPage: true,
            animations: "disabled"
        }
    );
});


test("mobile chapter reader", async function ({ page }) {
    await page.setViewportSize({
        width: 390,
        height: 844
    });

    await loadPage(page);

    await page.locator(".hotspot").first().click();

    await expect(
        page.locator("#story-image")
    ).toBeVisible();

    await page.mouse.move(0, 0);

    await expect(
        page.locator("#reader")
    ).toHaveScreenshot(
        "mobile-reader.png",
        {
            animations: "disabled"
        }
    );
});