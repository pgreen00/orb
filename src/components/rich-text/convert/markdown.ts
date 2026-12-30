import type MarkdownIt from "markdown-it";

/** Block syntax at the start of a line, or inline syntax such as bold or a link. Plain prose matches neither. */
const MARKDOWN_HINTS =
  /^(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|\|.*\|\s*$|[-*_]{3,}\s*$)|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)/m;

let renderer: Promise<MarkdownIt> | undefined;

/** Whether pasted plain text reads as Markdown, so it should be rendered */
export const looksLikeMarkdown = (text: string) => MARKDOWN_HINTS.test(text);

/** A `<!-- pagebreak -->` line of its own, which the Markdown export writes, becomes a page break again */
function pageBreaks(md: MarkdownIt) {
  md.core.ruler.after("block", "page_break", (state) => {
    for (let i = state.tokens.length - 2; i > 0; i--) {
      const token = state.tokens[i];
      if (token.type !== "inline" || token.content.trim() !== "<!-- pagebreak -->") continue;
      const open = state.tokens[i - 1];
      if (open.type !== "paragraph_open" || open.level !== 0) continue;
      const rule = new state.Token("html_block", "", 0);
      rule.content = '<hr data-break="page">\n';
      state.tokens.splice(i - 1, 3, rule);
    }
  });
}

/** Renders Markdown to HTML. markdown-it loads the first time it's needed. Raw HTML in the text is shown as text. */
export function markdownToHtml(text: string): Promise<string> {
  renderer ??= import("markdown-it").then((mod) => new mod.default({ html: false }).use(pageBreaks));
  return renderer.then((md) => md.render(text));
}
