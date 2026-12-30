import { test, expect, type Page } from "@playwright/test";
import { content, editor, placeCaret, selectText } from "./rich-text-utils";
import { copy, paste, selectContent } from "./rich-text-clipboard-utils";

const TOOLBAR = 'toolbar="subscript superscript undo"';
const button = (page: Page, id: string) => page.locator(`orb-rich-text #action-${id}`);

test.describe("orb-rich-text subscript and superscript", () => {
  test("toggle on the selection, replace each other, and undo in one step", async ({ page }) => {
    await editor(page, "<p>H2O</p>", TOOLBAR);
    await selectText(page, "2");
    await button(page, "subscript").click();
    expect(await content(page)).toBe("<p>H<sub>2</sub>O</p>");
    await expect(button(page, "subscript")).toHaveAttribute("aria-pressed", "true");
    await button(page, "superscript").click();
    expect(await content(page)).toBe("<p>H<sup>2</sup>O</p>");
    await expect(button(page, "subscript")).toHaveAttribute("aria-pressed", "false");
    await button(page, "undo").click();
    expect(await content(page)).toBe("<p>H<sub>2</sub>O</p>");
    await selectText(page, "2");
    await button(page, "subscript").click();
    expect(await content(page)).toBe("<p>H2O</p>");
  });

  test("with nothing selected they apply to the text typed next", async ({ page }) => {
    await editor(page, "<p>x</p>", TOOLBAR);
    await placeCaret(page, "x", 1);
    await button(page, "superscript").click();
    await page.keyboard.type("2");
    await expect.poll(() => content(page)).toBe("<p>x<sup>2</sup></p>");
    // Turning subscript on inside superscript leaves it
    await button(page, "subscript").click();
    await page.keyboard.type("n");
    await expect.poll(() => content(page)).toBe("<p>x<sup>2</sup><sub>n</sub></p>");
  });

  test("round-trip, export their text, and survive copy and paste", async ({ page }) => {
    const html = "<p>1<sup>st</sup> H<sub>2</sub>O</p>";
    await editor(page, html);
    expect(await content(page)).toBe(html);
    expect(await page.locator("orb-rich-text").evaluate((el: any) => el.exportAs("markdown"))).toBe("1st H2O\n");
    await selectContent(page);
    const copied = await copy(page);
    await page.locator("orb-rich-text").evaluate((el: any) => el.clear());
    await page.locator("orb-rich-text .editor-content").focus();
    await paste(page, copied.taken ? copied : { html });
    expect(await content(page)).toBe(html);
  });

  test("copying just the raised or lowered text keeps it so", async ({ page }) => {
    await editor(page, "<p>H<sub>2</sub>O</p><p>x</p>");
    await selectText(page, "2");
    const copied = await copy(page);
    expect(copied.html).toBe("<!--orb-rich-text--><sub>2</sub>");
    await selectContent(page, "end");
    await paste(page, copied);
    expect(await content(page)).toBe("<p>H<sub>2</sub>O</p><p>x<sub>2</sub></p>");
  });

  test("the Format menu has them", async ({ page }) => {
    await editor(page, "<p>note1</p>", 'menubar="always"');
    await selectText(page, "1");
    await page.locator("orb-rich-text #bar-format").click();
    await page.locator("orb-rich-text orb-mi", { hasText: "Superscript" }).filter({ visible: true }).click();
    await expect.poll(() => content(page)).toBe("<p>note<sup>1</sup></p>");
  });
});
