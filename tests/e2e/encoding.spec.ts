import {
    test,
    expect
} from "@playwright/test";

import { readFile } from "node:fs/promises";


test.beforeEach(async function ({ page }) {
    await page.goto("/");
});


test("initializes the Encoding Lab correctly", async function ({ page }) {
    await expect(
        page.getByLabel("Your message")
    ).toHaveValue("ADA LOVELACE");

    await expect(
        page.locator("#encoding-count")
    ).toHaveText("12 / 80");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("ADA LOVELACE");

    await expect(
        page.locator("#encoding-column option")
    ).toHaveCount(80);

    await expect(
        page.locator(".punch-toggle")
    ).toHaveCount(12);
});


test("encodes messages in real time", async function ({ page }) {
    await page.getByLabel("Your message").fill("hello world");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("HELLO WORLD");

    await expect(
        page.locator("#encoding-count")
    ).toHaveText("11 / 80");
});


test("rejects invalid characters while retaining the previous card", async function ({ page }) {
    const input = page.getByLabel("Your message");

    await input.fill("TEST");
    await input.fill("HELLO!");

    await expect(input).toHaveAttribute(
        "aria-invalid",
        "true"
    );

    await expect(
        page.locator("#encoding-error")
    ).toContainText("Use letters");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("TEST");

    await input.fill("ADA");

    await expect(input).toHaveAttribute(
        "aria-invalid",
        "false"
    );

    await expect(
        page.locator("#encoding-error")
    ).toBeEmpty();

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("ADA");
});


test("enforces the 80-character limit", async function ({ page }) {
    const input = page.getByLabel("Your message");

    await input.fill("ADA");

    await input.fill("A".repeat(81));

    await expect(
        page.locator("#encoding-count")
    ).toHaveText("81 / 80");

    await expect(
        page.locator("#encoding-error")
    ).toContainText("only 80 characters");

    await expect(
        input
    ).toHaveAttribute("aria-invalid", "true");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("ADA");
});


test("inspects a column using the dropdown", async function ({ page }) {
    await page.getByLabel("Your message").fill("ADA");

    await page.getByLabel("Inspect column").selectOption("1");

    await expect(
        page.locator("#encoding-character")
    ).toHaveText("D");

    await expect(
        page.locator("#encoding-pattern")
    ).toHaveText("Rows: 12 + 4");

    await expect(
        page.locator("#encoding-binary")
    ).toHaveText("Binary: 100000100000");
});


test("selects a column directly from the SVG", async function ({ page }) {
    await page.getByLabel("Your message").fill("ABCDE");

    await page.locator(
        '#encoding-card [data-column="4"]'
    ).click();

    await expect(
        page.getByLabel("Inspect column")
    ).toHaveValue("4");

    await expect(
        page.locator("#encoding-character")
    ).toHaveText("E");
});


test("supports manual punching", async function ({ page }) {
    await page.getByLabel("Your message").fill("");

    const row12 = page.getByRole("button", {
        name: "Punch row 12",
        exact: true
    });

    const row1 = page.getByRole("button", {
        name: "Punch row 1",
        exact: true
    });

    await row12.click();
    await row1.click();

    await expect(row12).toHaveAttribute(
        "aria-pressed",
        "true"
    );

    await expect(row1).toHaveAttribute(
        "aria-pressed",
        "true"
    );

    await expect(
        page.locator("#encoding-character")
    ).toHaveText("A");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("A");

    await expect(
        page.locator("#encoding-binary")
    ).toHaveText("Binary: 100100000000");
});


test("identifies unsupported manual punch patterns", async function ({ page }) {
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
        page.locator("#encoding-character")
    ).toHaveText("?");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("�");

    await expect(
        page.locator("#encoding-status")
    ).toContainText("Unsupported punch patterns in columns: 1");
});


test("clears the punch card and resets column selection", async function ({ page }) {
    const input = page.getByLabel("Your message");
    const selector = page.getByLabel("Inspect column");

    await input.fill("HELLO");
    await selector.selectOption("4");

    await page.getByRole("button", {
        name: "Clear card",
        exact: true
    }).click();

    await expect(input).toHaveValue("");

    await expect(selector).toHaveValue("0");

    await expect(
        page.locator("#encoding-output")
    ).toHaveText("(Blank card)");

    await expect(
        page.locator("#encoding-count")
    ).toHaveText("0 / 80");

    await expect(
        page.locator('.punch-toggle[aria-pressed="true"]')
    ).toHaveCount(0);
});


test("exports a valid standalone SVG", async function ({ page }) {
    const downloadPromise =
        page.waitForEvent("download");

    await page.getByRole("button", {
        name: /Export card/
    }).click();

    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe(
        "the-lovelace-card.svg"
    );

    const filePath = await download.path();

    const svg = await readFile(filePath, "utf8");

    expect(svg).toContain('width="900"');
    expect(svg).toContain('height="397"');

    expect(svg).not.toContain("data-ui=");
    expect(svg).not.toContain("data-column=");

    const validSVG = await page.evaluate(function (content) {
        const parsed = new DOMParser().parseFromString(
            content,
            "image/svg+xml"
        );

        return (
            parsed.documentElement.localName === "svg" &&
            !parsed.querySelector("parsererror")
        );
    }, svg);

    expect(validSVG).toBe(true);
});