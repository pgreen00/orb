import { test, expect, type Page } from "@playwright/test";
import { content, editor, placeCaret } from "./rich-text-utils";
import { copy, paste, selectContent } from "./rich-text-clipboard-utils";

/** What the legal app sets */
const BRIEF = `
  --editor-page-font-family: 'Times New Roman', serif;
  --editor-page-font-size: 12pt;
  --editor-page-line-height: 2.33;
  --editor-page-text-align: justify;
  --editor-page-text-indent: 3em;
  --editor-page-quote-line-height: normal;
  --editor-page-quote-indent-start: 3em;
  --editor-page-quote-indent-end: 3em;
  --editor-page-h1-size: 12pt; --editor-page-h1-weight: 400; --editor-page-h1-align: center;
  --editor-page-h2-size: 12pt; --editor-page-h2-weight: 400; --editor-page-h2-align: center;
  --editor-page-h3-size: 12pt; --editor-page-h3-weight: 400; --editor-page-h3-decoration: underline;
`.replace(/\s+/g, " ");

const DOC =
  "<h1>Brief</h1><h2>Statement</h2><h3>Facts</h3><p>Ordinary</p>" +
  '<p style="text-align: center">Centered</p><p style="text-align: right">Right</p>' +
  '<p style="margin-inline-start: 2em">Indented</p><p style="text-align: left">Left</p>' +
  '<p style="text-indent: 0em">Flush</p><ul><li>Item</li></ul><blockquote><p>Quoted</p></blockquote>' +
  "<table><tbody><tr><td>Plain cell</td></tr></tbody></table>" +
  "<table><thead><tr><th>Head</th></tr></thead><tbody><tr><td>Ruled cell</td></tr></tbody></table>";

const host = (page: Page) => page.locator("orb-rich-text");
const button = (page: Page, id: string) => page.locator(`orb-rich-text #action-${id}`);

/** Computed styles of the first element matching a selector in the writing area */
const styles = (page: Page, selector: string, names: string[]) =>
  host(page).evaluate(
    (el, [selector, names]) => {
      const root = el.shadowRoot!.querySelector(".editor-content")!;
      const target = selector === ":root" ? root : root.querySelector(selector as string)!;
      const computed = getComputedStyle(target);
      return (names as string[]).map((name) => computed.getPropertyValue(name));
    },
    [selector, names] as const,
  );

/** The app sets its properties on an ancestor, not on the editor itself */
const mountBrief = async (page: Page, html = DOC, attrs = 'layout="paper"') => {
  await editor(page, html, attrs);
  await page.locator("#root").evaluate((el, css) => el.setAttribute("style", css), BRIEF);
};

test.describe("orb-rich-text paper layout", () => {
  test("is a Letter sheet with 1in margins, centered on a desk", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await editor(page, DOC, 'layout="paper"');
    expect(await styles(page, ":root", ["width", "padding-left", "padding-top", "font-size"])).toEqual(["816px", "96px", "96px", "16px"]);
    const { left, right, desk, sheet } = await host(page).evaluate((el) => {
      const area = el.shadowRoot!.querySelector<HTMLElement>(".editor-content")!;
      const wrapper = area.parentElement!;
      const a = area.getBoundingClientRect();
      const w = wrapper.getBoundingClientRect();
      return { left: a.left - w.left, right: w.right - a.right, desk: getComputedStyle(wrapper).backgroundColor, sheet: getComputedStyle(area).backgroundColor };
    });
    expect(Math.abs(left - right)).toBeLessThan(1);
    expect(desk).not.toBe(sheet);
  });

  test("shrinks on a narrow screen without scrolling sideways", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await mountBrief(page);
    const size = await host(page).evaluate((el) => {
      const area = el.shadowRoot!.querySelector<HTMLElement>(".editor-content")!;
      return {
        width: area.getBoundingClientRect().width,
        padding: parseFloat(getComputedStyle(area).paddingLeft),
        overflow: area.scrollWidth - area.clientWidth,
        page: document.documentElement.scrollWidth,
      };
    });
    expect(size.width).toBeLessThanOrEqual(360);
    expect(size.padding).toBeGreaterThan(20);
    expect(size.padding).toBeLessThan(50);
    expect(size.overflow).toBeLessThanOrEqual(0);
    expect(size.page).toBeLessThanOrEqual(360);
  });

  test("takes the page's typography from custom properties", async ({ page }) => {
    await mountBrief(page);
    const [size, line, family] = await styles(page, "p", ["font-size", "line-height", "font-family"]);
    expect(size).toBe("16px");
    expect(parseFloat(line)).toBeCloseTo(37.28, 1);
    expect(family).toContain("Times New Roman");
    expect(await styles(page, "p", ["text-align", "text-indent"])).toEqual(["justify", "48px"]);
    for (const tag of ["h1", "h2"]) {
      expect(await styles(page, tag, ["font-size", "font-weight", "text-align"]), tag).toEqual(["16px", "400", "center"]);
    }
    expect(await styles(page, "h3", ["font-size", "font-weight", "text-decoration-line"])).toEqual(["16px", "400", "underline"]);
    expect(await styles(page, "h1", ["text-decoration-line", "text-indent"])).toEqual(["none", "0px"]);
    expect(await styles(page, "blockquote", ["margin-left", "margin-right", "padding-left", "border-left-width", "line-height"])).toEqual([
      "48px",
      "48px",
      "0px",
      "0px",
      "normal",
    ]);
  });

  test("indents only ordinary paragraphs", async ({ page }) => {
    await mountBrief(page);
    const indents = await host(page).evaluate((el) =>
      Array.from(el.shadowRoot!.querySelectorAll(".editor-content :is(p, li, td, th)"), (node) => [
        node.textContent,
        getComputedStyle(node).textIndent,
      ]),
    );
    expect(Object.fromEntries(indents)).toEqual({
      Ordinary: "48px",
      Centered: "0px",
      Right: "0px",
      Indented: "0px",
      Left: "48px",
      Flush: "0px",
      Item: "0px",
      Quoted: "0px",
      "Plain cell": "0px",
      Head: "0px",
      "Ruled cell": "0px",
    });
    expect(await content(page)).toContain("<p>Ordinary</p>");
  });

  test("a table with no header row shows dotted guides, and one with a header its lines", async ({ page }) => {
    await mountBrief(page);
    expect(await styles(page, "table:first-of-type td", ["border-top-style"])).toEqual(["dotted"]);
    expect(await styles(page, "table:last-of-type td", ["border-top-style"])).toEqual(["solid"]);
    await host(page).evaluate((el) => el.removeAttribute("layout"));
    expect(await styles(page, "table:first-of-type td", ["border-top-style"])).toEqual(["solid"]);
  });

  test("print() draws no lines on a table with no header row, only in the paper layout", async ({ page }) => {
    for (const [attrs, style] of [["", "solid"], ['layout="paper"', "none"]]) {
      await editor(page, DOC, attrs);
      await page.evaluate(() => {
        (window as any).borders = null;
        new MutationObserver((records) => {
          for (const record of records)
            for (const node of Array.from(record.addedNodes))
              if (node instanceof HTMLIFrameElement && node.title === "Print")
                node.addEventListener("load", () => {
                  const doc = node.contentDocument!;
                  (window as any).borders = Array.from(doc.querySelectorAll("td"), (cell) => doc.defaultView!.getComputedStyle(cell).borderTopStyle);
                }, { once: true });
        }).observe(document.body, { childList: true });
      });
      await host(page).evaluate((el: any) => el.print());
      await expect.poll(() => page.evaluate(() => (window as any).borders)).toEqual([style, "solid"]);
    }
  });

  test("without the layout, and in the compact variant, nothing changes", async ({ page }) => {
    const names = ["width", "padding-left", "font-size", "line-height", "font-family", "background-color", "box-shadow", "box-sizing", "min-height"];
    for (const attrs of ["", 'variant="compact"']) {
      await editor(page, DOC, attrs);
      const plain = await styles(page, ":root", names);
      const quote = await styles(page, "blockquote", ["margin-left", "padding-left", "border-left-width"]);
      await mountBrief(page, DOC, attrs);
      expect(await styles(page, ":root", names)).toEqual(plain);
      expect(await styles(page, "blockquote", ["margin-left", "padding-left", "border-left-width"])).toEqual(quote);
      expect(await styles(page, "p", ["text-indent"])).toEqual(["0px"]);
    }
    await mountBrief(page, DOC, 'variant="compact" layout="paper"');
    expect(await styles(page, "p", ["text-indent"])).toEqual(["0px"]);
  });

  test("the alignment controls show what's on the page, and can override the default", async ({ page }) => {
    await mountBrief(page, "<h1>Title</h1><p>Text</p>", 'layout="paper" toolbar="justifyLeft justifyCenter justifyFull"');
    await placeCaret(page, "Text", 1);
    await expect(button(page, "justifyFull")).toHaveAttribute("aria-pressed", "true");
    await expect(button(page, "justifyLeft")).toHaveAttribute("aria-pressed", "false");
    await button(page, "justifyLeft").click();
    expect(await content(page)).toContain('<p style="text-align: left">Text</p>');
    await placeCaret(page, "Title", 1);
    await expect(button(page, "justifyCenter")).toHaveAttribute("aria-pressed", "true");
    await button(page, "justifyLeft").click();
    expect(await content(page)).toContain('<h1 id="title" style="text-align: left">Title</h1>');
  });

  test("full screen keeps the sheet, sized to the window", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 400 });
    await mountBrief(page);
    await host(page).evaluate((el: any) => (el.fullscreen = true));
    await expect
      .poll(() =>
        host(page).evaluate((el) => {
          const area = el.shadowRoot!.querySelector<HTMLElement>(".editor-content")!;
          const box = area.getBoundingClientRect();
          return [Math.round(box.width), box.bottom <= window.innerHeight, area.scrollHeight > area.clientHeight];
        }),
      )
      .toEqual([816, true, true]);
  });

  test("copy and paste doesn't stamp the page's typography on the text", async ({ page }) => {
    const html = "<p>One two</p><p>Three <sup>4</sup></p>";
    await mountBrief(page, html);
    await selectContent(page);
    const copied = await copy(page);
    expect(copied.taken).toBe(true);
    await host(page).evaluate((el: any) => el.clear());
    await host(page).locator(".editor-content").focus();
    await paste(page, copied);
    expect(await content(page)).toBe(html);
  });

  test("the browser's own copy and paste keeps the content as it is", async ({ page, context, browserName }) => {
    // Headless Chromium keeps its clipboard to itself. Other browsers would replace the system's.
    test.skip(browserName !== "chromium", "uses the real clipboard");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await mountBrief(page, '<h2>One</h2><p style="text-indent: 0em">Two spaces <sub>2</sub></p><hr data-break="page"><p style="text-indent: 3em">Three</p>');
    // Two spaces, as typing leaves them. setContent would collapse them.
    await host(page).evaluate((el) => ((el.shadowRoot!.querySelector("p")!.firstChild as Text).data = "Two  spaces "));
    const html =
      '<h2 id="one">One</h2><p style="text-indent: 0em">Two  spaces <sub>2</sub></p><hr data-break="page"><p style="text-indent: 3em">Three</p>';
    await selectContent(page);
    const mod = process.platform === "darwin" ? "Meta" : "Control";
    await page.keyboard.press(`${mod}+KeyC`);
    await host(page).evaluate((el: any) => el.clear());
    await host(page).locator(".editor-content").focus();
    await page.keyboard.press(`${mod}+KeyV`);
    await expect.poll(() => content(page)).toBe(html);
  });
});
