import type { Page } from "@playwright/test";

/** Pastes what's given at the caret, the way the clipboard does */
export const paste = (page: Page, data: { html?: string; text?: string; files?: [string, string][] }) =>
  page.locator("orb-rich-text").evaluate((host: any, data) => {
    const area = host.shadowRoot.querySelector(".editor-content");
    const dt = new DataTransfer();
    if (data.html !== undefined) dt.setData("text/html", data.html);
    if (data.text !== undefined) dt.setData("text/plain", data.text);
    for (const [name, type] of data.files ?? []) dt.items.add(new File(["x"], name, { type }));
    area.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  }, data);

/**
 * What the editor puts on the clipboard for the selection, without touching the system's clipboard. `taken` is false
 * where the editor leaves the copy to the browser.
 */
export const copy = (page: Page, type: "copy" | "cut" = "copy") =>
  page.locator("orb-rich-text").evaluate((host: any, type) => {
    const area = host.shadowRoot.querySelector(".editor-content");
    const dt = new DataTransfer();
    const event = new ClipboardEvent(type, { clipboardData: dt, bubbles: true, cancelable: true });
    area.dispatchEvent(event);
    return { taken: event.defaultPrevented, html: dt.getData("text/html"), text: dt.getData("text/plain") };
  }, type);

/** Selects all of the content, or puts the caret at its end */
export const selectContent = (page: Page, at: "all" | "end" = "all") =>
  page.locator("orb-rich-text").evaluate((host: any, at) => {
    const root = host.shadowRoot.querySelector(".editor-content");
    root.focus();
    const selection = window.getSelection()!;
    if (at === "all") return selection.setBaseAndExtent(root, 0, root, root.childNodes.length);
    const last = root.lastElementChild;
    selection.setBaseAndExtent(last, last.childNodes.length, last, last.childNodes.length);
  }, at);
