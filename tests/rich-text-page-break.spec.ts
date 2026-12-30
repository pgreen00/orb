import { test, expect, type Page } from "@playwright/test";
import { content, editor, modKey, placeCaret, selectText, text } from "./rich-text-utils";
import { copy, paste, selectContent } from "./rich-text-clipboard-utils";

const BREAK = '<hr data-break="page">';
const DOC = `<p>First page</p>${BREAK}<p>Second page</p>`;
const TOOLBAR = 'toolbar="pageBreak separator undo redo bulletList quote"';
const button = (page: Page, id: string) => page.locator(`orb-rich-text #action-${id}`);
const host = (page: Page) => page.locator("orb-rich-text");

test.describe("orb-rich-text page break", () => {
  test("round-trips through setContent and getContent, and is in the form value", async ({ page }) => {
    await editor(page, `${DOC}<hr><p>x</p>`, 'name="brief"');
    expect(await content(page)).toBe(`${DOC}<hr><p>x</p>`);
    const value = await host(page).evaluate((el: any) => {
      const form = document.createElement("form");
      el.before(form);
      form.append(el);
      return new Promise((resolve) => requestAnimationFrame(() => resolve(new FormData(form).get("brief"))));
    });
    expect(value).toBe(`${DOC}<hr><p>x</p>`);
  });

  test("any other data-break value is dropped, leaving a plain rule", async ({ page }) => {
    await editor(page, '<p data-break="page">a</p><hr data-break="column"><hr data-break="PAGE"><p>b</p>');
    expect(await content(page)).toBe("<p>a</p><hr><hr><p>b</p>");
  });

  test("shows as a labelled dashed line with an accessible name, which isn't saved", async ({ page }) => {
    await editor(page, `${DOC}<hr><p>x</p>`);
    await expect(page.getByRole("separator", { name: "Page break" })).toHaveCount(1);
    const shown = await host(page)
      .locator(".editor-content hr")
      .evaluateAll((rules) => rules.map((rule) => [getComputedStyle(rule, "::after").content, getComputedStyle(rule).backgroundImage.includes("gradient")]));
    expect(shown[0][0]).toContain("Page break");
    expect(shown[0][1]).toBe(true);
    expect(shown[1]).toEqual(["none", false]);
    expect(await content(page)).not.toContain("aria-label");
  });

  test("the control splits a paragraph at the caret, and is one undo step", async ({ page }) => {
    await editor(page, "<p>OneTwo</p>", TOOLBAR);
    await placeCaret(page, "OneTwo", 3);
    await button(page, "pageBreak").click();
    await page.keyboard.type("x");
    await expect.poll(() => content(page)).toBe(`<p>One</p>${BREAK}<p>xTwo</p>`);
    await button(page, "undo").click(); // the typed letter
    await button(page, "undo").click(); // the break
    expect(await content(page)).toBe("<p>OneTwo</p>");
    await button(page, "redo").click();
    expect(await content(page)).toBe(`<p>One</p>${BREAK}<p>Two</p>`);
  });

  test("at the start of a heading it goes before it, and the heading stays a heading", async ({ page }) => {
    await editor(page, "<p>Facts</p><h2>Argument</h2>", TOOLBAR);
    await placeCaret(page, "Argument", 0);
    await button(page, "pageBreak").click();
    await page.keyboard.type("x");
    await expect.poll(() => content(page)).toBe(`<p>Facts</p>${BREAK}<h2 id="argument">xArgument</h2>`);
  });

  test("in the middle of a heading both halves are headings, and at its end a paragraph follows", async ({ page }) => {
    await editor(page, "<h2>OneTwo</h2>", TOOLBAR);
    await placeCaret(page, "OneTwo", 3);
    await button(page, "pageBreak").click();
    // The first half keeps its id, as it does when Enter splits a heading
    const halves = `<h2 id="onetwo">One</h2>${BREAK}<h2 id="two">Two</h2>`;
    expect(await content(page)).toBe(halves);
    await placeCaret(page, "Two", 3);
    await button(page, "pageBreak").click();
    expect(await content(page)).toBe(`${halves}${BREAK}<p><br></p>`);
  });

  test("Mod+Shift+Enter inserts one, and Mod+Enter still submits", async ({ page }) => {
    await editor(page, "<p>Message</p>", 'enter-action="submit"');
    await host(page).evaluate((el: any) => {
      (window as any).sent = [];
      el.addEventListener("orbSubmit", (e: any) => {
        (window as any).sent.push(e.detail.html);
        e.preventDefault();
      });
    });
    const mod = await modKey(page);
    await placeCaret(page, "Message", 7);
    await page.keyboard.press(`${mod}+Shift+Enter`);
    expect(await content(page)).toBe(`<p>Message</p>${BREAK}<p><br></p>`);
    expect(await page.evaluate(() => (window as any).sent)).toEqual([]);
    await page.keyboard.press(`${mod}+Enter`);
    expect(await page.evaluate(() => (window as any).sent)).toHaveLength(1);
    expect(await content(page)).toBe(`<p>Message</p>${BREAK}<p><br></p>`);
  });

  test("the shortcut does nothing in the compact variant", async ({ page }) => {
    await editor(page, "<p>Message</p>", 'variant="compact" enter-action="submit"');
    await placeCaret(page, "Message", 7);
    await page.keyboard.press(`${await modKey(page)}+Shift+Enter`);
    expect(await content(page)).not.toContain("data-break");
  });

  test("the Insert menu has it", async ({ page }) => {
    await editor(page, "<p>Text</p>", 'menubar="always"');
    await placeCaret(page, "Text", 4);
    await host(page).locator("#bar-insert").click();
    await host(page).locator("orb-mi", { hasText: "Page break" }).filter({ visible: true }).click();
    await expect.poll(() => content(page)).toBe(`<p>Text</p>${BREAK}<p><br></p>`);
  });

  test("Backspace selects the whole break, then removes it, and undo brings it back", async ({ page }) => {
    await editor(page, DOC, TOOLBAR);
    await placeCaret(page, "Second page", 0);
    await page.keyboard.press("Backspace");
    await expect(host(page).locator(".editor-content hr")).toHaveAttribute("data-selected", "");
    expect(await content(page)).toBe(DOC);
    await page.keyboard.press("Backspace");
    expect(await content(page)).toBe("<p>First page</p><p>Second page</p>");
    await page.keyboard.press(`${await modKey(page)}+z`);
    expect(await content(page)).toBe(DOC);
  });

  test("Delete at the end of the block before selects it too, and a click selects it", async ({ page }) => {
    await editor(page, DOC, TOOLBAR);
    await placeCaret(page, "First page", 10);
    await page.keyboard.press("Delete");
    await expect(host(page).locator(".editor-content hr")).toHaveAttribute("data-selected", "");
    await placeCaret(page, "First page", 2);
    await expect(host(page).locator(".editor-content hr")).not.toHaveAttribute("data-selected", "");
    await host(page).locator(".editor-content hr").click();
    await expect(host(page).locator(".editor-content hr")).toHaveAttribute("data-selected", "");
    await page.keyboard.press("Delete");
    expect(await content(page)).toBe("<p>First page</p><p>Second page</p>");
  });

  test("it never goes inside a list, quote or table", async ({ page }) => {
    await editor(page, "<ul><li>One</li><li>Two</li></ul>", TOOLBAR);
    await placeCaret(page, "One", 3);
    await button(page, "pageBreak").click();
    expect(await content(page)).toBe(`<ul><li>One</li><li>Two</li></ul>${BREAK}<p><br></p>`);

    await host(page).evaluate((el: any) => el.setContent("<blockquote><p>Quoted</p></blockquote>"));
    await placeCaret(page, "Quoted", 0);
    await button(page, "pageBreak").click();
    expect(await content(page)).toBe(`${BREAK}<blockquote><p>Quoted</p></blockquote>`);

    const table = "<table><tbody><tr><td>Cell</td></tr></tbody></table>";
    await host(page).evaluate((el: any, html) => el.setContent(html), table);
    await placeCaret(page, "Cell", 2);
    await button(page, "pageBreak").click();
    await page.keyboard.press(`${await modKey(page)}+Shift+Enter`);
    expect(await content(page)).toBe(table);
  });

  test("one inside a list, quote or table in outside HTML is moved out, keeping the order", async ({ page }) => {
    await editor(page, `<blockquote><p>a</p>${BREAK}<p>b</p></blockquote>`);
    expect(await content(page)).toBe(`<blockquote><p>a</p></blockquote>${BREAK}<blockquote><p>b</p></blockquote>`);
    await host(page).evaluate((el: any) => el.setContent('<ol><li>a</li><li><hr data-break="page">b</li></ol>'));
    expect(await content(page)).toBe(`<ol><li>a</li></ol>${BREAK}<ol start="2"><li>b</li></ol>`);
    await host(page).evaluate((el: any) => el.setContent('<table><tbody><tr><td>c<hr data-break="page"></td></tr></tbody></table><p>d</p>'));
    expect(await content(page)).toBe(`<table><tbody><tr><td>c</td></tr></tbody></table>${BREAK}<p>d</p>`);
  });

  test("pasting one into a list item or cell doesn't leave it inside", async ({ page }) => {
    await editor(page, "<ul><li>ab</li></ul>");
    await placeCaret(page, "ab", 1);
    await paste(page, { html: `<p>x</p>${BREAK}<p>y</p>` });
    expect(await host(page).locator(".editor-content :is(ul, li, blockquote) hr").count()).toBe(0);
    expect(await content(page)).toContain(BREAK);

    await host(page).evaluate((el: any) => el.setContent("<table><tbody><tr><td>ab</td></tr></tbody></table>"));
    await placeCaret(page, "ab", 1);
    await paste(page, { html: `<p>x</p>${BREAK}<p>y</p>` });
    expect(await host(page).locator(".editor-content td hr").count()).toBe(0);
  });

  test("a list made across a break doesn't move text to the other page", async ({ page }) => {
    await editor(page, DOC, TOOLBAR);
    await selectContent(page);
    await button(page, "bulletList").click();
    expect(await content(page)).toBe(`<ul><li>First page</li></ul>${BREAK}<ul><li>Second page</li></ul>`);
  });

  test("copy and paste keeps it", async ({ page }) => {
    await editor(page, DOC);
    await selectContent(page);
    const copied = await copy(page);
    expect(copied.taken).toBe(true);
    expect(copied.html).toContain(BREAK);
    expect(copied.text).toBe("First page\n\fSecond page");
    await host(page).evaluate((el: any) => el.clear());
    await host(page).locator(".editor-content").focus();
    await paste(page, copied);
    expect(await content(page)).toBe(DOC);
  });

  test("cut removes it with the text, as one undo step", async ({ page }) => {
    await editor(page, `<p>a</p>${DOC}<p>z</p>`);
    await selectText(page, "a");
    await host(page).evaluate((el: any) => {
      const [, first, , second] = el.shadowRoot.querySelector(".editor-content").children;
      window.getSelection()!.setBaseAndExtent(first.firstChild, 0, second.firstChild, second.textContent.length);
    });
    const cut = await copy(page, "cut");
    expect(cut.html).toContain(BREAK);
    expect(await content(page)).not.toContain("page");
    await page.keyboard.press(`${await modKey(page)}+z`);
    expect(await content(page)).toBe(`<p>a</p>${DOC}<p>z</p>`);
  });

  test("cut does nothing to a read-only editor, and code copied from a block isn't inline code", async ({ page }) => {
    await editor(page, DOC, "readonly");
    await selectContent(page);
    expect((await copy(page, "cut")).taken).toBe(false);
    expect(await content(page)).toBe(DOC);

    await editor(page, '<pre><code class="language-css">a { b: c }</code></pre>', 'layout="paper"');
    await selectText(page, "b: c");
    expect((await copy(page)).html).toBe("<!--orb-rich-text-->b: c");
  });

  test("its label isn't counted as words, and cutting everything leaves a working editor", async ({ page }) => {
    await editor(page, DOC, 'layout="paper"');
    await expect(host(page).locator(".word-count")).toContainText("Words: 4 ");
    await selectContent(page);
    await copy(page, "cut");
    expect(await content(page)).toBe("");
    await page.keyboard.press(`${await modKey(page)}+z`);
    expect(await content(page)).toBe(DOC);
    await selectContent(page);
    await copy(page, "cut");
    await page.keyboard.type("new");
    await expect.poll(() => content(page)).toBe("<p>new</p>");
  });

  test("exports: text has a form feed, Markdown a comment and JSON a node, and imports bring it back", async ({ page }) => {
    await editor(page, DOC);
    const exportAs = (format: string) => host(page).evaluate((el: any, f) => el.exportAs(f), format);
    expect(await text(page)).toBe("First page\n\fSecond page");
    expect(await exportAs("text")).toBe("First page\n\fSecond page");
    expect(await exportAs("html")).toBe(DOC);
    const markdown = (await exportAs("markdown")) as string;
    expect(markdown).toBe("First page\n\n<!-- pagebreak -->\n\nSecond page\n");
    expect((await exportAs("json") as any[]).map((node) => node.type)).toEqual(["paragraph", "pageBreak", "paragraph"]);

    for (const [format, data] of [["markdown", markdown], ["text", "First page\n\fSecond page"], ["html", DOC]]) {
      await host(page).evaluate((el: any) => el.clear());
      await host(page).evaluate((el: any, [f, d]) => el.importFrom(f, d), [format, data]);
      expect(await content(page), format).toBe(DOC);
    }
  });

  test("an escaped or quoted pagebreak comment in Markdown stays text", async ({ page }) => {
    await editor(page);
    await host(page).evaluate((el: any) => el.importFrom("markdown", "\\<!-- pagebreak -->\n\n> <!-- pagebreak -->"));
    expect(await content(page)).not.toContain("data-break");
  });

  test("print() starts a new page at each break", async ({ page, browserName }) => {
    await editor(page, DOC);
    await page.evaluate(() => {
      new MutationObserver((records) => {
        for (const record of records)
          for (const node of Array.from(record.addedNodes))
            if (node instanceof HTMLIFrameElement && node.title === "Print")
              node.addEventListener("load", () => {
                const doc = node.contentDocument!;
                (window as any).printed = doc.documentElement.outerHTML;
                const style = doc.defaultView!.getComputedStyle(doc.querySelector("hr")!);
                (window as any).broke = [style.breakAfter, style.pageBreakAfter];
              }, { once: true });
      }).observe(document.body, { childList: true });
    });
    await host(page).evaluate((el: any) => el.print());
    await expect.poll(() => page.evaluate(() => (window as any).printed ?? "")).toContain('data-break="page"');
    expect(await page.evaluate(() => (window as any).broke)).toEqual(expect.arrayContaining([expect.stringMatching(/page|always/)]));
    // Only Chromium can make a PDF, which shows the pages there really are
    if (browserName !== "chromium") return;
    await page.setContent(await page.evaluate(() => (window as any).printed));
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  });
});
