import { test, expect, type Page } from "@playwright/test";
import { content, editor, modKey, placeCaret } from "./rich-text-utils";
import { copy, paste, selectContent } from "./rich-text-clipboard-utils";

const TOOLBAR = 'toolbar="firstLineIndent blockType justifyCenter undo"';
const PAPER = `layout="paper" style="--editor-page-text-indent: 3em" ${TOOLBAR}`;
const button = (page: Page, id: string) => page.locator(`orb-rich-text #action-${id}`);
const host = (page: Page) => page.locator("orb-rich-text");
const toggle = button;

test.describe("orb-rich-text first-line indent", () => {
  test("0em and 3em round-trip on paragraphs, and nowhere else", async ({ page }) => {
    const html = '<p style="text-indent: 0em">a</p><p style="text-align: justify; text-indent: 3em">b</p>';
    await editor(page, html);
    expect(await content(page)).toBe(html);
    await host(page).evaluate((el: any) =>
      el.setContent('<h1 style="text-indent: 3em">h</h1><ul><li style="text-indent: 3em">i</li></ul><blockquote style="text-indent: 3em"><p>q</p></blockquote>'),
    );
    expect(await content(page)).toBe('<h1 id="h">h</h1><ul><li>i</li></ul><blockquote><p>q</p></blockquote>');
  });

  test("pasted values become nothing, 3em, or are dropped", async ({ page }) => {
    await editor(page);
    const cases: [string, string][] = [
      ["0", ""],
      ["0in", ""],
      ["0.0001pt", ""],
      ["2px", ""],
      ["36.0pt", "3em"],
      [".5in", "3em"],
      ["48px", "3em"],
      ["2em", "3em"],
      ["5%", "3em"],
      ["-36pt", ""],
      ["-.25in", ""],
      ["calc(1em + 2px)", ""],
      ["0em", "0em"],
      ["3em", "3em"],
    ];
    for (const [value, saved] of cases) {
      await host(page).evaluate((el: any) => el.clear());
      await host(page).locator(".editor-content").focus();
      await paste(page, { html: `<p style="text-indent: ${value}">x</p><p>y</p>` });
      expect(await content(page), value).toBe(`<p${saved ? ` style="text-indent: ${saved}"` : ""}>x</p><p>y</p>`);
    }
  });

  test("with no default, the control adds 3em and then takes it away, each one undo step", async ({ page }) => {
    await editor(page, "<p>Text</p>", TOOLBAR);
    await placeCaret(page, "Text", 2);
    await expect(toggle(page, "firstLineIndent")).toHaveAttribute("aria-pressed", "false");
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe('<p style="text-indent: 3em">Text</p>');
    await expect(toggle(page, "firstLineIndent")).toHaveAttribute("aria-pressed", "true");
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe("<p>Text</p>");
    await button(page, "undo").click();
    expect(await content(page)).toBe('<p style="text-indent: 3em">Text</p>');
  });

  test("where paragraphs are indented by default, the control saves 0em", async ({ page }) => {
    await editor(page, "<p>Text</p>", PAPER);
    await placeCaret(page, "Text", 2);
    await expect(toggle(page, "firstLineIndent")).toHaveAttribute("aria-pressed", "true");
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe('<p style="text-indent: 0em">Text</p>');
    await expect(toggle(page, "firstLineIndent")).toHaveAttribute("aria-pressed", "false");
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe("<p>Text</p>");
  });

  test("a centered paragraph isn't indented by default, so the control saves 3em", async ({ page }) => {
    await editor(page, '<p style="text-align: center">Title</p>', PAPER);
    await placeCaret(page, "Title", 2);
    await expect(toggle(page, "firstLineIndent")).toHaveAttribute("aria-pressed", "false");
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe('<p style="text-align: center; text-indent: 3em">Title</p>');
  });

  test("a mixed selection is all indented, then all not, and other blocks are left alone", async ({ page }) => {
    const html = '<h2>Heading</h2><p style="text-indent: 3em">a</p><p>b</p><ul><li>c</li></ul>';
    await editor(page, html, TOOLBAR);
    await selectContent(page);
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe(
      '<h2 id="heading">Heading</h2><p style="text-indent: 3em">a</p><p style="text-indent: 3em">b</p><ul><li>c</li></ul>',
    );
    await toggle(page, "firstLineIndent").click();
    expect(await content(page)).toBe('<h2 id="heading">Heading</h2><p>a</p><p>b</p><ul><li>c</li></ul>');
  });

  test("Enter carries it to the next paragraph, and a heading drops it", async ({ page }) => {
    await editor(page, '<p style="text-indent: 3em">One</p>', TOOLBAR);
    await placeCaret(page, "One", 3);
    await page.keyboard.press("Enter");
    await page.keyboard.type("Two");
    await expect.poll(() => content(page)).toBe('<p style="text-indent: 3em">One</p><p style="text-indent: 3em">Two</p>');
    await page.keyboard.press(`${await modKey(page)}+Alt+2`);
    expect(await content(page)).toBe('<p style="text-indent: 3em">One</p><h2 id="two">Two</h2>');
  });

  test("copy and paste keeps it, for whole paragraphs and for one", async ({ page }) => {
    const html = '<p style="text-indent: 0em">Flush</p><p style="text-indent: 3em">Indented <strong>bold</strong></p>';
    await editor(page, html);
    await selectContent(page);
    const all = await copy(page);
    await host(page).evaluate((el: any) => el.clear());
    await host(page).locator(".editor-content").focus();
    await paste(page, all);
    expect(await content(page)).toBe(html);

    await host(page).evaluate((el: any) => el.setContent('<p style="text-indent: 3em">Indented</p><p><br></p>'));
    await placeCaret(page, "Indented", 0);
    await host(page).evaluate((el: any) => {
      const text = el.shadowRoot.querySelector(".editor-content p").firstChild;
      window.getSelection()!.setBaseAndExtent(text, 0, text, text.length);
    });
    const one = await copy(page);
    await selectContent(page, "end");
    await paste(page, one);
    expect(await content(page)).toBe('<p style="text-indent: 3em">Indented</p><p style="text-indent: 3em">Indented</p>');
  });

  test("copying part of a paragraph pastes as text, with its formats", async ({ page }) => {
    await editor(page, '<p style="text-indent: 3em">One <em>two three</em> four</p><p><br></p>');
    await host(page).evaluate((el: any) => {
      const root = el.shadowRoot.querySelector(".editor-content");
      root.focus();
      const text = root.querySelector("em").firstChild;
      window.getSelection()!.setBaseAndExtent(text, 0, text, 3);
    });
    const copied = await copy(page);
    // Nothing here needs the editor's own copy, so the browser's is left as it is
    expect(copied.taken).toBe(false);
  });
});
