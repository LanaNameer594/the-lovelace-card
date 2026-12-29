import {
    test,
    expect
} from "@playwright/test";

import type { Page } from "@playwright/test";

import AxeBuilder from "@axe-core/playwright";


/* Accessibility audit helper */

async function auditAccessibility(page: Page): Promise<void> {
    const results = await new AxeBuilder({ page })
        .options({
            runOnly: {
                type: "tag",

                values: [
                    "wcag2a",
                    "wcag2aa",
                    "wcag21a",
                    "wcag21aa",
                    "wcag22aa"
                ]
            },

            rules: {
                "target-size": {
                    enabled: true
                }
            }
        })
        .analyze();

    // Store detailed findings in the Playwright report
    await test.info().attach("accessibility-results", {
        body: JSON.stringify({
            violations: results.violations,
            incomplete: results.incomplete
        }, null, 4),

        contentType: "application/json"
    });

    // Format violations for easier debugging
    const details = results.violations.map(function (violation) {
        const nodes = violation.nodes.map(function (node) {
            return [
                `Element: ${JSON.stringify(node.target)}`,
                node.failureSummary ?? ""
            ].join("\n");
        }).join("\n\n");

        return [
            `${violation.id} (${violation.impact})`,
            violation.help,
            violation.helpUrl,
            nodes
        ].join("\n");
    }).join("\n\n");

    expect(
        results.violations.length,
        details
    ).toBe(0);
}


/* Initial page state */

test.beforeEach(async function ({ page }) {
    await page.goto("/");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("ADA LOVELACE");
});


/* Automated WCAG accessibility audits */

test("initial page has no detectable WCAG violations", async function ({ page }) {
    await auditAccessibility(page);
});


test("open chapter has no detectable WCAG violations", async function ({ page }) {
    await page.locator(".hotspot").first().click();

    await expect(
        page.locator("#reader")
    ).toBeVisible();

    await expect(
        page.locator("#story-image")
    ).toBeVisible();

    await auditAccessibility(page);
});


test("invalid input state has no detectable WCAG violations", async function ({ page }) {
    const input = page.getByLabel("Your message");

    await input.fill("HELLO!");

    await expect(input).toHaveAttribute(
        "aria-invalid",
        "true"
    );

    await expect(
        page.locator("#encoding-error")
    ).not.toBeEmpty();

    await auditAccessibility(page);
});


test("unsupported punch state has no detectable WCAG violations", async function ({ page }) {
    await page.getByLabel("Your message").fill("");

    await page.getByRole("button", {
        name: "Punch row 12",
        exact: true
    }).click();

    await page.getByRole("button", {
        name: "Punch row 11",
        exact: true
    }).click();

    await expect(
        page.locator("#encoding-status")
    ).toContainText("Unsupported punch patterns");

    await auditAccessibility(page);
});


/* Mobile accessibility */

test("narrow mobile layout has no detectable WCAG violations", async function ({ page }) {
    await page.setViewportSize({
        width: 320,
        height: 800
    });

    await auditAccessibility(page);
});


test("page reflows at 320 pixels without horizontal overflow", async function ({ page }) {
    await page.setViewportSize({
        width: 320,
        height: 800
    });

    const dimensions = await page.evaluate(function () {
        const cardViewport = document.querySelector(
            ".encoding-card-scroll"
        );

        if (!(cardViewport instanceof HTMLElement)) {
            throw new Error(
                "Encoding card viewport not found."
            );
        }

        return {
            viewportWidth:
                document.documentElement.clientWidth,

            pageWidth: Math.max(
                document.documentElement.scrollWidth,
                document.body.scrollWidth
            ),

            cardViewportWidth:
                cardViewport.clientWidth,

            cardContentWidth:
                cardViewport.scrollWidth
        };
    });

    // The overall page must not scroll horizontally
    expect(
        dimensions.pageWidth
    ).toBeLessThanOrEqual(
        dimensions.viewportWidth + 1
    );

    // The punch card can scroll within its own container
    expect(
        dimensions.cardContentWidth
    ).toBeGreaterThan(
        dimensions.cardViewportWidth
    );
});


/* Keyboard interaction */

test("supports keyboard column selection and manual punching", async function ({ page }) {
    const selector = page.getByLabel("Inspect column");

    await selector.focus();

    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowDown");

    await expect(selector).toHaveValue("1");

    await expect(
        page.locator("#encoding-character")
    ).toHaveText("D");

    const row12 = page.getByRole("button", {
        name: "Punch row 12",
        exact: true
    });

    await page.keyboard.press("Tab");

    await expect(row12).toBeFocused();

    await page.keyboard.press("Space");

    await expect(row12).toHaveAttribute(
        "aria-pressed",
        "false"
    );

    await expect(
        page.locator("#encoding-character")
    ).toHaveText("4");
});


/* Reduced motion preferences */

test("respects reduced-motion preferences", async function ({ page }) {
    await page.emulateMedia({
        reducedMotion: "reduce"
    });

    await expect(
        page.locator("html")
    ).toHaveCSS("scroll-behavior", "auto");

    await page.locator(".hotspot").first().click();

    await expect(
        page.locator("#reader")
    ).toHaveCSS("animation-name", "none");
});

test("supports keyboard scrolling of the punch card on mobile", async function ({ page }) {
    await page.setViewportSize({
        width: 320,
        height: 800
    });

    const viewport = page.getByRole("region", {
        name: "Encoded punch card",
        exact: true
    });

    await page.getByLabel("Your message").focus();

    await page.keyboard.press("Tab");

    await expect(viewport).toBeFocused();

    await page.keyboard.press("ArrowRight");

    await expect.poll(async function () {
        return viewport.evaluate(function (element) {
            return element.scrollLeft;
        });
    }).toBeGreaterThan(0);
});
test("provides a keyboard-accessible skip navigation link", async function ({ page }) {
    const skipLink = page.getByRole("link", {
        name: "Skip to main content"
    });

    await page.keyboard.press("Tab");

    await expect(skipLink).toBeFocused();

    await page.keyboard.press("Enter");

    await expect(
        page.locator("#home")
    ).toBeFocused();
});


test("describes the historical SVG and groups punch controls", async function ({ page }) {
    await expect(
        page.getByRole("img", {
            name: "Reconstructed IBM 80-column punch card with 12 rows and five chapter locations",
            exact: true
        })
    ).toBeVisible();

    const group = page.getByRole("group", {
        name: "Modify the punches",
        exact: true
    });

    await expect(
        group.getByRole("button")
    ).toHaveCount(12);
});


test("provides accessible column inspection feedback", async function ({ page }) {
    await page.getByLabel("Inspect column").selectOption("1");

    await expect(
        page.locator("#encoding-inspector-status")
    ).toHaveText(
        "Column 2: D. Punched rows 12, 4."
    );
});


test("does not dismiss a chapter when Escape is pressed in the Encoding Lab", async function ({ page }) {
    const hotspot = page.locator(".hotspot").first();

    await hotspot.click();

    const input = page.getByLabel("Your message");

    await input.focus();

    await page.keyboard.press("Escape");

    await expect(
        page.locator("#reader")
    ).toBeVisible();

    await expect(input).toBeFocused();

    await page.locator("#story-title").focus();

    await page.keyboard.press("Escape");

    await expect(
        page.locator("#reader")
    ).toBeHidden();

    await expect(hotspot).toBeFocused();
});