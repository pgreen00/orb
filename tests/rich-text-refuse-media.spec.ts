import { test, expect, type Page } from "@playwright/test";
import { content, editor, modKey, placeCaret } from "./rich-text-utils";
import { paste } from "./rich-text-clipboard-utils";

const PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
const host = (page: Page) => page.locator("orb-rich-text");

/** An editor that refuses media, recording each refusal in window.refused */
async function refusing(page: Page, html = "", attrs = "") {
  await editor(page, "", `refuse-media ${attrs}`);
  await host(page).evaluate((el: any) => {
    (window as any).refused = [];
    el.addEventListener("orbMediaRefused", (e: any) =>
      (window as any).refused.push({ kinds: e.detail.kinds, source: e.detail.source, files: e.detail.files.map((f: File) => f.name) }),
    );
  });
  await host(page).evaluate((el: any, h) => el.setContent(h), html);
}

const refused = (page: Page) => page.evaluate(() => (window as any).refused);

const MEDIA =
  `<p>Before <img src="${PIXEL}" alt="x">after</p><figure><img src="${PIXEL}" alt="y"><figcaption>Exhibit A</figcaption></figure>` +
  '<figure data-embed="youtube"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"></iframe></figure>' +
  '<video src="https://example.com/a.mp4"></video><ul><li><input type="checkbox" checked>Task text</li></ul>';
const KEPT = "<p>Before after</p><p>Exhibit A</p><ul><li>Task text</li></ul>";

test.describe("orb-rich-text refuses media", () => {
  test("content set from code loses its media, keeps its text, and says so", async ({ page }) => {
    await refusing(page, MEDIA, 'name="brief"');
    expect(await content(page)).toBe(KEPT);
    expect(await refused(page)).toEqual([{ kinds: ["image", "video", "embed", "task"], source: "content", files: [] }]);
    expect(await host(page).evaluate((el: any) => el.value)).toBe(KEPT);
  });

  test("the toolbar, menus and shortcut list don't offer it", async ({ page }) => {
    await page.setViewportSize({ width: 2400, height: 900 });
    await refusing(page, "<p>x</p>", 'menubar="always"');
    for (const id of ["media", "taskList"]) {
      await expect(host(page).locator(`#action-${id}`)).toHaveCount(0);
      await expect(host(page).locator(`orb-mi[value="${id}"]`)).toHaveCount(0);
    }
    await expect(host(page).locator("#action-table")).toHaveCount(1);
    await expect(host(page).locator(".help-row", { hasText: "Task list" })).toHaveCount(0);
  });

  test("the task shortcut is refused", async ({ page }) => {
    await refusing(page, "<p>x</p>");
    await placeCaret(page, "x", 1);
    await page.keyboard.press(`${await modKey(page)}+Shift+9`);
    expect(await content(page)).toBe("<p>x</p>");
    expect(await refused(page)).toEqual([{ kinds: ["task"], source: "keyboard", files: [] }]);
  });

  test("a task's Markdown shortcut stays as typed", async ({ page }) => {
    await refusing(page);
    await host(page).locator(".editor-content").click();
    await page.keyboard.type("[x] done");
    await expect.poll(() => content(page)).toBe("<p>[x] done</p>");
    expect(await refused(page)).toEqual([{ kinds: ["task"], source: "markdown", files: [] }]);
  });

  test("pasted HTML keeps its text", async ({ page }) => {
    await refusing(page);
    await host(page).locator(".editor-content").focus();
    await paste(page, { html: MEDIA });
    expect(await content(page)).toBe(KEPT);
    expect(await refused(page)).toEqual([{ kinds: ["image", "video", "embed", "task"], source: "paste", files: [] }]);
  });

  test("a paste with a file keeps the text that comes with it", async ({ page }) => {
    await refusing(page, "<p>a</p>");
    await placeCaret(page, "a", 1);
    await paste(page, { text: "bc", files: [["shot.png", "image/png"]] });
    expect(await content(page)).toBe("<p>abc</p>");
    await paste(page, { files: [["brief.pdf", "application/pdf"]] });
    expect(await content(page)).toBe("<p>abc</p>");
    expect(await refused(page)).toEqual([
      { kinds: ["image"], source: "paste", files: ["shot.png"] },
      { kinds: ["file"], source: "paste", files: ["brief.pdf"] },
    ]);
  });

  test("the picture an office app adds beside copied text isn't reported", async ({ page }) => {
    await refusing(page, "<p><br></p>");
    await host(page).locator(".editor-content").click();
    await paste(page, { html: "<p>From Word</p>", text: "From Word", files: [["image.png", "image/png"]] });
    expect(await content(page)).toBe("<p>From Word</p>");
    expect(await refused(page)).toEqual([]);
  });

  test("a video link pasted on an empty line stays a link's text", async ({ page }) => {
    await refusing(page, "<p><br></p>");
    await host(page).locator(".editor-content").click();
    await paste(page, { text: "https://youtu.be/dQw4w9WgXcQ" });
    expect(await content(page)).toContain("youtu.be/dQw4w9WgXcQ");
    expect(await content(page)).not.toContain("<figure");
    expect((await refused(page))[0]).toEqual({ kinds: ["embed"], source: "paste", files: [] });
  });

  test("pasted Markdown loses its picture and keeps the rest", async ({ page }) => {
    await refusing(page);
    await host(page).locator(".editor-content").focus();
    await paste(page, { text: `**Bold** ![pic](https://example.com/a.png)` });
    await expect.poll(() => content(page)).toBe("<p><strong>Bold</strong> </p>");
    expect(await refused(page)).toEqual([{ kinds: ["image"], source: "paste", files: [] }]);
  });

  test("dropped files are refused", async ({ page }) => {
    await refusing(page, "<p>a</p>");
    const prevented = await host(page).evaluate((el: any) => {
      const area = el.shadowRoot.querySelector(".editor-content");
      const dt = new DataTransfer();
      dt.items.add(new File(["x"], "clip.mp4", { type: "video/mp4" }));
      const event = new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true });
      area.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(prevented).toBe(true);
    expect(await content(page)).toBe("<p>a</p>");
    expect(await refused(page)).toEqual([{ kinds: ["video"], source: "drop", files: ["clip.mp4"] }]);
  });

  test("imported content is held to the same rule", async ({ page }) => {
    await refusing(page);
    await host(page).evaluate((el: any, html) => el.importFrom("html", html), MEDIA);
    expect(await content(page)).toBe(KEPT);
    expect((await refused(page))[0].source).toBe("content");
  });

  test("turning it on removes what's there", async ({ page }) => {
    await editor(page, MEDIA);
    await host(page).evaluate((el: any) => (el.refuseMedia = true));
    await expect.poll(() => content(page)).toBe(KEPT);
  });

  test("without it, media stays", async ({ page }) => {
    await editor(page, MEDIA);
    expect(await content(page)).toContain("<img");
    expect(await content(page)).toContain('type="checkbox"');
  });
});

test.describe("orb-rich-text quick characters", () => {
  const picker = (page: Page) => host(page).locator(".symbol-picker");
  const names = (page: Page, grid: string) =>
    picker(page).locator(`[role="grid"][aria-label="${grid}"] .picker-cell`).allTextContents();

  test("are offered first, insert, and aren't repeated as recent ones", async ({ page }) => {
    await editor(page, "<p>See </p>", 'toolbar="specialCharacter" quick-characters="§ ¶ – — “ ”"');
    await placeCaret(page, "See", 4);
    await host(page).locator("#action-specialCharacter").click();
    expect(await names(page, "Quick picks")).toEqual(["§", "¶", "–", "—", "“", "”"]);
    await expect(picker(page).locator('[aria-label="Quick picks"] .picker-cell').first()).toHaveAttribute("aria-label", "section sign");
    await picker(page).locator('[aria-label="Quick picks"] .picker-cell', { hasText: "§" }).click();
    await expect.poll(() => content(page)).toBe("<p>See §</p>");
    await host(page).locator("#action-specialCharacter").click();
    expect(await names(page, "Recently used")).toEqual([]);
    await picker(page).locator('input[type="search"]').fill("euro");
    await expect(picker(page).locator('[aria-label="Quick picks"]')).toBeHidden();
  });

  test("the picker is as before without them", async ({ page }) => {
    await editor(page, "<p>x</p>", 'toolbar="specialCharacter"');
    await placeCaret(page, "x", 1);
    await host(page).locator("#action-specialCharacter").click();
    await expect(picker(page)).toBeVisible();
    await expect(picker(page).locator('[aria-label="Quick picks"]')).toBeHidden();
  });
});
