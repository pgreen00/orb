/**
 * Copying the editor's own content. A browser's copy adds the styles each
 * element shows, so pasting it back would stamp the page's typography onto the
 * paragraphs. The editor's own HTML keeps exactly what's saved.
 */
import { isBlock, isElement, isText } from "./dom";
import { plainText } from "./normalize";
import { OWN_COPY } from "./sanitize";
import { FORMAT_SELECTOR, isFormat, PAGE_BREAK_SELECTOR, TEXT_BLOCK_SELECTOR } from "./schema";

/** Content a browser's copy wouldn't bring back as it is. It drops a sub- or superscript around the selected text. */
const OWN_MARKUP = `${PAGE_BREAK_SELECTOR}, p[style*="text-indent"], sub, sup`;

const RUNTIME_ATTRS = ["contenteditable", "data-selected", "data-unknown", "data-orb-break", "tabindex", "aria-label"];
const HEADING = /^H[1-6]$/;

/** Whether the range holds everything in `el` */
function coversAll(el: Element, range: Range) {
  const all = document.createRange();
  all.selectNodeContents(el);
  const before = all.cloneRange();
  before.setEnd(range.startContainer, range.startOffset);
  const after = all.cloneRange();
  after.setStart(range.endContainer, range.endOffset);
  return !before.toString() && !after.toString();
}

/** The selection with the formats, lists, quotes and table around it */
function selectionIn(root: HTMLElement, range: Range): HTMLElement {
  const holder = document.createElement("div");
  holder.append(range.cloneContents());
  const wrap = (el: Element) => {
    const copy = el.cloneNode(false) as Element;
    copy.append(...Array.from(holder.childNodes));
    holder.append(copy);
  };
  const common = range.commonAncestorContainer;
  for (let el = isElement(common) ? common : common.parentElement; el && el !== root; el = el.parentElement) {
    if (isFormat(el)) {
      // A code block's own `code` isn't inline code
      if (el.parentElement?.tagName !== "PRE" || Array.from(holder.childNodes).some(isBlock)) wrap(el);
    } else if (Array.from(holder.childNodes).some(isBlock)) {
      wrap(el);
    } else {
      // Text within one block pastes as text. A whole heading or indented paragraph keeps its block.
      const keeps = HEADING.test(el.tagName) || (el.tagName === "P" && !!(el as HTMLElement).style.textIndent);
      if (keeps && coversAll(el, range)) wrap(el);
      break;
    }
  }
  return holder;
}

/** Blocks the selection only touched, at its start or end, aren't part of it */
function trimEdges(holder: HTMLElement) {
  for (const edge of [holder.firstChild, holder.lastChild]) {
    if (!edge || !isElement(edge) || !holder.contains(edge)) continue;
    if (holder.childNodes.length > 1 && edge.matches(TEXT_BLOCK_SELECTOR) && Array.from(edge.childNodes).every((n) => isText(n) && !n.data)) {
      edge.remove();
    }
  }
}

/**
 * A paste reads HTML with its spaces collapsed, unless it says they count. The style
 * isn't one the editor keeps, so cleaning the pasted HTML drops it again.
 */
function keepSpaces(holder: HTMLElement) {
  if (!/^ | $| {2}|\t/.test(holder.textContent ?? "")) return;
  for (let node of Array.from(holder.childNodes)) {
    if (isText(node)) {
      const span = document.createElement("span");
      node.replaceWith(span);
      span.append(node);
      node = span;
    }
    if (node instanceof HTMLElement) node.style.whiteSpace = "pre-wrap";
  }
}

/**
 * The HTML and text to put on the clipboard, or null to leave the browser's own
 * copy. `always` is for a page whose typography the browser would copy too.
 */
export function copyOf(root: HTMLElement, range: Range, always: boolean): { html: string; text: string } | null {
  if (range.collapsed) return null;
  const holder = selectionIn(root, range);
  if (!always && !holder.querySelector(OWN_MARKUP)) return null;
  trimEdges(holder);
  holder.querySelectorAll(".media-cover, .media-handle, br[data-orb-trailing]").forEach((el) => el.remove());
  for (const el of Array.from(holder.querySelectorAll("*"))) RUNTIME_ATTRS.forEach((name) => el.removeAttribute(name));
  for (const el of Array.from(holder.querySelectorAll(FORMAT_SELECTOR))) {
    if (!el.textContent && !el.querySelector("img, br, input")) el.remove();
  }
  const text = plainText(holder).replace(/\u200b/g, "");
  keepSpaces(holder);
  return { html: OWN_COPY + holder.innerHTML.replace(/\u200b/g, ""), text };
}
