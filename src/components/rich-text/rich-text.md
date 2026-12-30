---
title: 'OrbRichText | <orb-rich-text>'
sidebar_label: 'Rich Text Editor'
wide: true
---

## Examples

### Usage

A rich text editor for formatted content. Its value is HTML, which is always cleaned to the editor's own schema, so what's saved is safe to display. Read it with `getContent()` or the `value` property, and read plain text with `getText()`.

The editor is also a form field. Give it a `name`, and the form gets its HTML under that name. See Forms below.

::: live-code-demo

```html
<orb-rich-text label="Notes" note="Formatting is kept when you save." value="<p>Start <strong>here</strong>.</p>"></orb-rich-text>
```

:::

Set `label` and `note` as text, or slot your own content into the `label` and `note` slots. Set `placeholder` to the text shown while the editor is empty. `min-height` and `max-height` size the writing area, which scrolls past its maximum.

::: live-code-demo

```html
<orb-rich-text label="Sizing" min-height="120px" max-height="200px" placeholder="Type a few lines to see it scroll." value="<p>Line one.</p><p>Line two.</p><p>Line three.</p><p>Line four.</p><p>Line five.</p><p>Line six.</p><p>Line seven.</p><p>Line eight.</p>"></orb-rich-text>
```

:::

### Blocks

The text style select sets the selected blocks to a paragraph or a heading, Heading 1 to 6. The quote button wraps the selected blocks in a quote, and the code button makes them a code block. Quotes can hold several paragraphs, and a quoted heading stays a heading inside the quote.

::: live-code-demo

```html
<orb-rich-text label="Block types" value='<h2>A heading</h2><p>A paragraph with <strong>bold</strong> and <em>italic</em> text.</p><blockquote><p>A quote, which can hold several paragraphs.</p><p>Like this one.</p></blockquote><pre><code class="language-javascript">const greeting = "hello";</code></pre>'></orb-rich-text>
```

:::

A horizontal line (the separator control) splits the block at the caret, and puts the line between the halves. It's only a line. To start a new page, use a page break.

Indent and outdent step a paragraph or heading in by 2em at a time, up to eight steps. In a list they nest the items instead. The line height control sets the spacing of the selected blocks.

::: live-code-demo

```html
<orb-rich-text label="Layout" value='<p style="margin-inline-start: 2em">Indented one step.</p><p style="margin-inline-start: 4em; line-height: 2">Indented two steps, with double line height.</p><p style="text-align: center">Centered.</p><hr><p style="text-align: right">Right-aligned, after a horizontal line.</p>'></orb-rich-text>
```

:::

#### Code blocks

A code block holds its text as plain text, with no formatting inside. Its language comes from a `language-…` class, which the code language select sets. That select appears only while the caret is in a code block, at the end of the toolbar, so in a narrow editor it's under **More formatting**. The languages offered are the `codeLanguages` property (set it as a property, not an attribute). Languages the highlighter doesn't know are offered but not colored.

::: live-code-demo

```html
<orb-rich-text id="code-demo" label="Code" value='<p>Install with <code>npm install orb-style</code>, then run:</p><pre><code class="language-javascript">const total = [1, 2, 3].reduce((sum, n) => sum + n, 0);
console.log(total);</code></pre>'></orb-rich-text>
```

```javascript
await customElements.whenDefined("orb-rich-text");
// Only these languages appear in the language picker.
document.querySelector("#code-demo").codeLanguages = ["javascript", "typescript", "python", "css", "json"];
```

:::

Code is colored with the CSS Custom Highlight API, after a short pause in typing. The colors are the `--editor-code-*` properties. Browsers without that API show plain code.

Formatting commands don't apply inside a code block. The code button turns the block back into a paragraph.

### Page breaks

The `pageBreak` control, **Insert > Page break** in the menubar, and Ctrl+Shift+Enter start a new page at the caret. The editor shows it as a dashed line labelled **Page break**. `print()` starts a new page there, and it's saved as exactly:

```html
<hr data-break="page">
```

Ctrl or ⌘+Enter isn't the shortcut, because it submits when `enter-action` is `submit`. The compact variant, which has no pages, ignores the shortcut.

In the middle of a paragraph or heading, the break splits it, and both halves keep their type. At the start of a block, the break goes in front of it. A page break can't be inside a list, quote or table: from inside a list or quote it goes before it (from its very start) or after it, and the control does nothing in a table or code block. One found inside a list or quote in outside HTML splits it, and one in a table moves after the table. Any other `data-break` value is dropped, which leaves a horizontal line.

It's one piece. Backspace at the start of the block after it selects it, and a second Backspace removes it. Delete at the end of the block before does the same, and so does clicking it, then Delete.

::: live-code-demo

```html
<orb-rich-text id="break-demo" label="Pages" toolbar="pageBreak separator undo redo" value='<p>The end of the first page.</p><hr data-break="page"><p>The start of the second.</p>'></orb-rich-text>
<p><orb-button id="break-print" fill="outline">Print both pages</orb-button></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
document.querySelector("#break-print").addEventListener("click", () => document.querySelector("#break-demo").print());
```

:::

**Manual test:**
- Put the caret in the middle of a line and press Ctrl+Shift+Enter or ⌘+Shift+Enter. The line splits around a labelled dashed line. Press Ctrl+Z once to remove it.
- Click **Print both pages**. The preview has two pages, and no dashed line.
- With a screen reader, move over the break. It's announced as a separator named "Page break".

### First-line indent

The `firstLineIndent` control, **Format > First-line indent** in the menubar, indents the first line of the selected paragraphs, or removes the indent when they all show one. A paragraph is saved with `text-indent: 3em` or `text-indent: 0em`, and only when that differs from what it would show by default. In the fluid layout the default is none. In the paper layout it's `--editor-page-text-indent`. Headings, list items and table cells don't take it.

Pasted `text-indent` values become nothing when they're near zero, and `3em` when they're positive. A hanging (negative) indent is dropped.

::: live-code-demo

```html
<orb-rich-text label="Indent" toolbar="firstLineIndent undo redo" value='<p style="text-indent: 3em">The first line of this paragraph is indented. The lines that wrap below it start at the margin, as in a letter or a brief.</p><p>This one is not. Put the caret here and press the button.</p>'></orb-rich-text>
```

:::

### Paper layout

`layout="paper"` shows the writing area as a sheet of US Letter paper, 8.5in wide with 1in margins, on a muted background. On a narrow screen the sheet and its margins shrink together, and the text stays its size. It doesn't show where pages end. The compact variant ignores it, and without the attribute nothing changes.

The sheet is the writing area, so `min-height` and `max-height` still size it, and it scrolls. It's 500px tall by default. Set `max-height="none"` to let the sheet grow with the document, to at least 11in.

The page sets the document's typography with the `--editor-page-*` custom properties, on the editor or any ancestor:

| Property | What it sets |
|---|---|
| `--editor-page-font-family`, `-font-size`, `-line-height` | The document's text. The size defaults to 12pt. |
| `--editor-page-text-indent` | First-line indent of ordinary paragraphs: those not in a list, table or quote, and not centered, right-aligned or indented. Use `3em`, the indent `firstLineIndent` saves. |
| `--editor-page-text-align` | Alignment of paragraphs that don't set their own, including those in quotes |
| `--editor-page-quote-line-height`, `-quote-margin` | Line spacing in a block quote (`normal` is single spaced), and the space above and below it |
| `--editor-page-quote-indent-start`, `-quote-indent-end` | How far a block quote is inset on each side. 0.5in by default. |
| `--editor-page-h1-size`, `-h1-weight`, `-h1-align`, `-h1-decoration` | Heading 1, and the same for `h2` to `h6`. A decoration of `underline` underlines it. |
| `--editor-desk-color`, `--editor-page-bg`, `--editor-page-guide-color` | The background, the sheet, and the table guides |

These properties style the editor only. They aren't saved in the HTML, and `print()` doesn't use them, so whatever renders the saved HTML needs the same styles.

A table without a header row shows its cell edges as faint dotted guides, and `print()` draws no lines around its cells in this layout.

An alignment control shows what's on the page, so **Justify** is pressed on a paragraph that's justified by default, and **Align left** saves `text-align: left` where the default is something else.

::: live-code-demo

```html
<style>
  .brief {
    --editor-page-font-family: "Times New Roman", serif;
    --editor-page-font-size: 12pt;
    --editor-page-line-height: 2.33;
    --editor-page-text-align: justify;
    --editor-page-text-indent: 3em;
    --editor-page-quote-line-height: normal;
    --editor-page-quote-indent-start: 3em;
    --editor-page-quote-indent-end: 3em;
    --editor-page-h1-size: 12pt;
    --editor-page-h1-weight: normal;
    --editor-page-h1-align: center;
    --editor-page-h2-size: 12pt;
    --editor-page-h2-weight: normal;
    --editor-page-h2-align: center;
    --editor-page-h3-size: 12pt;
    --editor-page-h3-weight: normal;
    --editor-page-h3-decoration: underline;
  }
</style>
<orb-rich-text class="brief" layout="paper" label="Brief" toolbar="blockType bold italic | firstLineIndent justifyLeft justifyFull | quote table pageBreak" value='<h1>MEMORANDUM IN SUPPORT</h1><h2>Argument</h2><h3>The findings are not supported</h3><p>The claimant filed an application for benefits and alleged that the condition began before the date last insured. The record shows continuing treatment.</p><blockquote><p>The evidence must be such that a reasonable mind might accept it as adequate to support a conclusion, and it must be weighed as a whole.</p></blockquote><table><tbody><tr><td>Exhibit 5F</td><td>Treatment notes</td></tr></tbody></table>'></orb-rich-text>
```

:::

**Manual test:**
- Switch the system between light and dark. The sheet and the background stay distinct and readable.
- Narrow the window. The sheet narrows, its margins shrink, and nothing scrolls sideways.

### Lists and tasks

Lists nest. Tab nests an item under the item before it, and Shift+Tab brings it back out. Items after a nested item stay in its sublist, so their order doesn't change.

::: live-code-demo

```html
<orb-rich-text label="Project plan" value='<ol><li>Research<ul><li>Read the spec</li><li>Interview two users</li></ul></li><li>Draft<ul><li>Outline</li></ul></li><li>Ship</li></ol>'></orb-rich-text>
```

:::

A task list adds a checkbox to each item. Click a checkbox to check it. The checked state is saved as the `checked` attribute, so `getContent()` has it, and undo reverts it. The list style select sets how the markers look, such as numbers, letters or bullets, for the list the caret is in.

The saved HTML below updates as you check and uncheck tasks.

::: live-code-demo

```html
<orb-rich-text id="task-demo" label="Checklist" value='<ul><li><input type="checkbox">Write the docs</li><li><input type="checkbox" checked>Add demos</li><li><input type="checkbox">Review</li></ul>'></orb-rich-text>
<p id="task-output" style="font-family: monospace; font-size: 0.85em; white-space: pre-wrap;"></p>
```

```javascript
const editor = document.querySelector("#task-demo");
const output = document.querySelector("#task-output");
const show = async () => (output.textContent = await editor.getContent());
editor.addEventListener("orbEditorChange", show);
show();
```

:::

::: live-code-demo

```html
<orb-rich-text label="List styles" value='<ol style="list-style-type: upper-roman"><li>Roman numerals</li><li>Second item</li></ol><ul style="list-style-type: square"><li>Square bullets</li></ul>'></orb-rich-text>
```

:::

### Text styles

The font and size selects set the font of the selected text. The color and background controls open a palette of swatches. **Default** removes the color, and **Custom…** takes any other color. The text color and background controls show their current color under the icon. With nothing selected, the choice applies to the text typed next, and is dropped when the caret moves.

The `fonts` prop lists the fonts the font select offers, as `{ label, value }` objects where the value is a CSS font stack. `fontSizes` lists the sizes in points, separated by spaces. `colors` is the palette. Set `fonts` and `colors` as properties, not attributes.

::: live-code-demo

```html
<orb-rich-text label="Text styles" toolbar="fontFamily fontSize color background | bold italic underline" value='<p>Plain, <span style="color: rgb(224, 102, 102)">red</span>, <span style="background-color: rgb(255, 217, 102)">highlighted</span>, <span style="font-family: Georgia, serif">Georgia</span> and <span style="font-size: 24pt">large</span> text.</p>'></orb-rich-text>
```

:::

::: live-code-demo

```html
<orb-rich-text id="brand-demo" label="Brand" toolbar="fontFamily fontSize color background" value="<p>Choose a font and color from the brand's palette.</p>"></orb-rich-text>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const editor = document.querySelector("#brand-demo");
editor.fonts = [
  { label: "Serif", value: "Georgia, serif" },
  { label: "Mono", value: '"Courier New", monospace' },
];
editor.fontSizes = "10 12 16 20";
editor.colors = ["#1d4ed8", "#15803d", "#b91c1c", "#6b21a8", "#000000", "#ffffff"];
```

:::

Subscript and superscript (the `subscript` and `superscript` controls, also in **Format**) work like bold: on the selection, or on the text typed next. Text is one or the other, so turning one on turns the other off. They're saved as `<sub>` and `<sup>`.

::: live-code-demo

```html
<orb-rich-text label="Subscript and superscript" toolbar="subscript superscript undo redo" value="<p>H<sub>2</sub>O, and the 1<sup>st</sup> exhibit.</p>"></orb-rich-text>
```

:::

### Markdown shortcuts

Typing Markdown turns into formatting as you type. Each rule runs when the character that completes its syntax is typed.

| Type | Result |
|---|---|
| `#` then a space, up to `######` | Heading 1 to 6 |
| `-`, `*` or `+` then a space | Bulleted list |
| `1.` then a space | Numbered list, starting at that number |
| `[ ]` then a space. `[x]` makes it checked. | Task |
| `>` then a space | Quote |
| Three backticks and a language, then Enter | Code block in that language |
| `---` then Enter | Horizontal line |
| `**bold**` or `__bold__` | Bold |
| `*italic*` or `_italic_` | Italic |
| `~~strike~~` | Strikethrough |
| `` `code` `` | Inline code |
| A web address, then a space or Enter | Link |

Block rules need their syntax at the start of a paragraph, with nothing after it. Rules don't apply inside a code block.

Backspace right after a rule undoes it, and brings back the typed text. Undo does the same, because the typed text and the rule are separate undo steps.

::: live-code-demo

```html
<orb-rich-text label="Try it" placeholder="Type # then a space, or **bold** some text…"></orb-rich-text>
```

:::

### Symbols and emoji

The special characters control opens a grid of symbols, grouped by category, with a search field. The emoji control opens the same kind of picker, with emoji grouped by kind. Each has a **Recently used** row, kept in this browser. A picked character takes the formats set for the text typed next. The emoji data loads the first time the picker opens, and skin tones aren't offered. Clicking the button again closes its picker.

::: live-code-demo

```html
<orb-rich-text label="Symbols" toolbar="specialCharacter emoji" value="<p>Put the caret after a word, then pick a symbol or an emoji.</p>"></orb-rich-text>
```

:::

`quickCharacters` (`quick-characters`) lists characters the special characters picker shows first, under **Quick picks**, separated by spaces. A search hides them.

::: live-code-demo

```html
<orb-rich-text label="Legal symbols" toolbar="specialCharacter" quick-characters="§ ¶ – — “ ”" value="<p>See 20 C.F.R. </p>"></orb-rich-text>
```

:::

### Tables

The table button opens a size grid. It starts at four by four and grows toward its edge, up to ten by ten. Pick a size to insert a table with a header row. Cells hold text and line breaks, not paragraphs.

While the caret is in a table, the table controls show in the toolbar: rows and columns (insert above or below, insert to either side, or delete), the header row toggle, and delete table. The same commands are in the right-click menu on a cell.

::: live-code-demo

```html
<orb-rich-text label="Table" toolbar="table tableRows tableColumns tableHeader tableDelete" value='<table><thead><tr><th>Item</th><th>Qty</th></tr></thead><tbody><tr><td>Pens</td><td>12</td></tr><tr><td>Paper</td><td>4</td></tr></tbody></table>'></orb-rich-text>
```

:::

Tab and Shift+Tab move between cells, and Tab in the last cell adds a row. Enter adds a line break in the cell. Up and Down move to the same column in the row above or below. Backspace and Delete never merge cells.

Tables have limits in this version. Cells can't be merged, and several cells can't be selected together. Dragging a column edge to resize it isn't supported yet. Block commands, such as headings, quotes, lists and code blocks, don't apply inside a cell.

### Images, video and embeds

Pictures and videos are figures: non-editable blocks with an editable caption. Click one to select it. A popover then offers alt text, a caption, alignment, Replace and Remove. Pictures can be resized by dragging the handle at their corner.

Files come in from the image button, from paste (a screenshot, for example) and from drag and drop. `mediaAccept` limits the types, as the accept attribute does. The default is `image/*`. `upload` sends each file somewhere: it's given the file and returns the URL to save. Without it, files are embedded as data URLs. A file that's still uploading shows as a preview. If the upload fails, its figure is removed and `orbUploadError` fires.

A YouTube or Vimeo link pasted alone on an empty line becomes a video. `embedProviders` sets the sites that can be embedded. Set it as a property. Saved embeds keep only the provider and the video ID.

::: live-code-demo

```html
<orb-rich-text label="Figure" value='<figure style="text-align: center"><img alt="A sample image" width="200" src="data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27200%27%20height=%2780%27%3E%3Crect%20width=%27200%27%20height=%2780%27%20rx=%2710%27%20fill=%27%23cfe3ff%27/%3E%3Ctext%20x=%2716%27%20y=%2748%27%20font-family=%27sans-serif%27%20font-size=%2720%27%3EA%20sample%20image%3C/text%3E%3C/svg%3E"><figcaption>A captioned picture. Click the picture to change its alt text or alignment.</figcaption></figure><p>Text after the figure.</p>'></orb-rich-text>
```

:::

::: live-code-demo

```html
<orb-rich-text id="upload-demo" label="Uploads" placeholder="Paste or drop an image here…"></orb-rich-text>
```

```javascript
await customElements.whenDefined("orb-rich-text");
// Each file is sent here. The URL it resolves to is what gets saved.
document.querySelector("#upload-demo").upload = (file) =>
  new Promise((resolve) => setTimeout(() => resolve(`https://cdn.example.com/${encodeURIComponent(file.name)}`), 800));
```

:::

::: live-code-demo

```html
<orb-rich-text label="Video" value='<p>A video, embedded from its link:</p><figure data-embed="youtube"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ" allowfullscreen loading="lazy"></iframe></figure>'></orb-rich-text>
```

:::

### Refusing media

`refuse-media` (the `refuseMedia` property) turns off pictures, video, files, embeds and task checkboxes. The toolbar, More menu, menubar and shortcut list don't offer them, and pasted files, dropped files, pasted video links, and the task Markdown shortcut do nothing but report it. HTML that's pasted, dropped, imported or set from code loses its media and keeps its text, including a picture's caption. Turning the property on removes what's already there, and starts the undo history over. Tables and links still work.

`orbMediaRefused` says what was turned away, so the page can tell the user:

| `detail` | Value |
|---|---|
| `kinds` | Any of `image`, `video`, `file`, `embed` and `task` |
| `source` | `paste`, `drop`, `keyboard` (a shortcut), `markdown` (a typing rule), or `content` (set from code, a template, an import or the HTML source) |
| `files` | The refused files of a paste or drop, or an empty list |

A picture that comes with copied text, as Office apps add to the clipboard, is dropped without a report.

::: live-code-demo

```html
<orb-rich-text id="media-demo" label="No pictures or files" refuse-media placeholder="Paste or drop a picture here…"></orb-rich-text>
<p id="media-output" role="status"></p>
```

```javascript
document.querySelector("#media-demo").addEventListener("orbMediaRefused", (event) => {
  document.querySelector("#media-output").textContent = `Not allowed here: ${event.detail.kinds.join(", ")}.`;
});
```

:::

### Outline and contents

Each heading gets an `id` from its text, so it can be linked to. Repeated headings get `-2`, `-3` and so on. The saved HTML keeps these ids.

The `outline` prop shows a panel that lists the headings. The panel highlights the section you're in as you scroll, and clicking a heading moves the caret there.

::: live-code-demo

```html
<orb-rich-text outline label="Outline" value='<h1>Introduction</h1><p>What this guide covers.</p><h2>Setup</h2><p>Install the package.</p><h3>Requirements</h3><p>Node 20 or later.</p><h2>Usage</h2><p>Add the element to a page.</p>'></orb-rich-text>
```

:::

The table of contents control inserts a list of the headings as links. It follows the headings as they change, and undo reverts a heading change and its contents together. A document has one table of contents, so the control is offered only when there isn't one.

::: live-code-demo

```html
<orb-rich-text label="Contents" toolbar="toc undo" value='<h1>Introduction</h1><p>Place the caret on a new line, then press the contents button.</p><h2>Setup</h2><p>Install the package.</p>'></orb-rich-text>
```

:::

### Toolbar

The `toolbar` prop lists the controls in order. Separate groups with `|`. A group that doesn't fit the width moves into a **More formatting** menu, where a select becomes a submenu. The default toolbar is long, so on a typical window some of its groups, such as the code language select, are under More formatting. Commands that aren't listed are still available from their keyboard shortcuts.

Command ids: `undo`, `redo`, `blockType`, `quote`, `code`, `bold`, `italic`, `underline`, `strike`, `fontFamily`, `fontSize`, `color`, `background`, `clearFormatting`, `link`, `media`, `bulletList`, `orderedList`, `taskList`, `indent`, `outdent`, `listStyle`, `justifyLeft`, `justifyCenter`, `justifyRight`, `justifyFull`, `lineHeight`, `separator`, `specialCharacter`, `emoji`, `table`, `toc`, `tableRows`, `tableColumns`, `tableHeader`, `tableDelete`, `codeLanguage`, `subscript`, `superscript`, `firstLineIndent`, `pageBreak`.

The last four aren't in the default toolbar. List them in `toolbar` to show them.

`listStyle` shows only in a list, and `codeLanguage` only in a code block.

::: live-code-demo

```html
<orb-rich-text toolbar="bold italic | blockType | bulletList taskList | link"></orb-rich-text>
```

:::

::: live-code-demo

```html
<orb-rich-text label="Clear formatting" value='<p>Select the <strong>bold</strong>, <em>italic</em>, <code>code</code> and <a href="https://example.com">link</a> words, then choose Clear formatting. The link stays.</p>'></orb-rich-text>
```

:::

### Menus while typing

Typing some characters opens a menu of items. The menu narrows as you type. Up and Down highlight an item, and Enter chooses it. Escape closes the menu and leaves the typed text as it is.

| Type | Menu | Choosing inserts |
|---|---|---|
| `/` at the start of a block | Commands from the `commands` lookup, if it's set | A command chip, such as **/Summarize**, then a space. `orbCommand` is emitted. Without `commands`, `/` is a plain character. |
| `:` and two letters | Emoji shortcodes, such as `:grinning:` | The emoji |
| `@` | Mentions, from the `mentions` lookup | A mention |
| `#` | Tags, from the `tags` lookup, and **Create #name** | A tag |
| `{{` | Placeholders, from the `params` prop | A placeholder |

`@`, `#`, `:` and `{{` open a menu only after a space or at the start of a line, so `10:30` and an email address don't.

`commands` is a function, set as a property, that's called with the text typed after `/`, and returns the matches, or a promise of them. Each command is saved as `<span data-command="summarize">/Summarize</span>`, which is one piece, so Backspace removes all of it. The text typed after it is for the command's arguments. Choosing a command emits `orbCommand`, with the `id` and `label` of the command. The editor doesn't run commands itself, so the host does that when it hears the event.

::: live-code-demo

```html
<orb-rich-text id="menus-demo" label="Menus while typing" placeholder="Type /, @, #, {{ or : and two letters…"></orb-rich-text>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const editor = document.querySelector("#menus-demo");
editor.commands = (query) =>
  [{ id: "summarize", label: "Summarize" }, { id: "translate", label: "Translate" }].filter((command) =>
    command.label.toLowerCase().includes(query.toLowerCase()),
  );
const people = [
  { id: "ada", label: "Ada Lovelace" },
  { id: "alan", label: "Alan Turing" },
];
editor.mentions = (query) => people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase()));
editor.tags = (query) => ["design", "release"].filter((tag) => tag.includes(query.toLowerCase())).map((tag) => ({ id: tag, label: tag }));
editor.params = [
  { key: "customer.name", label: "Customer name" },
  { key: "order.number", label: "Order number" },
];
```

:::

**Manual test:**
- Click an empty line and type `/sum`. **Summarize** is the only item. Press Enter, and it's inserted as a command. Type `now` after it, and the text follows the command.
- Type `/` and press Escape. The menu closes, and the `/` stays.
- Type `#` on its own. The tag list opens. Type `@`, and the people list opens. Type `{{`, and the placeholders open.
- Type `10:30`. No menu opens. Type `:gri`. The emoji menu opens, and Enter with **:grinning:** highlighted inserts 😀.

### Mentions and tags

`mentions` and `tags` are functions, set as properties. Each is called with the text typed after `@` or `#`, and returns the matches, or a promise of them. They're called after a short pause in typing. The `#` menu also offers **Create #name** for a tag that doesn't exist yet.

A mention is saved as `<span data-mention="ada">`, and a tag as `<span data-tag="design">`. Each is one piece, so Backspace removes all of it. Choosing a mention emits `orbMention`, with the `id` and `label` of the person.

::: live-code-demo

```html
<orb-rich-text id="people-demo" label="Mentions and tags" placeholder="Type @ to mention someone, or # for a tag…"></orb-rich-text>
<p id="people-output" role="status"></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const people = [
  { id: "ada", label: "Ada Lovelace" },
  { id: "alan", label: "Alan Turing" },
  { id: "grace", label: "Grace Hopper" },
];
const tags = ["design", "release", "research"];
const editor = document.querySelector("#people-demo");
const output = document.querySelector("#people-output");

editor.mentions = (query) => people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase()));
editor.tags = (query) =>
  tags.filter((tag) => tag.includes(query.toLowerCase())).map((tag) => ({ id: tag, label: tag }));
editor.addEventListener("orbMention", (event) => (output.textContent = `Mentioned ${event.detail.label}`));
```

:::

**Manual test:**
- Type `@al`. **Alan Turing** is the only match. Press Enter, and it's inserted. The text below the editor names the person.
- Type `#re` and choose **release**. Then type `#new` and choose **Create #new**.
- Type an email address, such as `ada@example.com`. No menu opens.

### Placeholders and templates

#### Placeholders

`params` lists the placeholders a document can use. Each has a `key`, a `label` and an optional `sample` value. A placeholder is non-editable text showing its label, such as **Customer name**. Insert one from the **Placeholder** control in the toolbar, or by typing `{{`.

`getParams()` returns the keys used in the document, in order, without repeats. `fill(values)` returns the document's HTML with each placeholder replaced by its value, as text. A placeholder with no value in `values` is left as it is.

A placeholder whose key isn't in `params` is shown with a warning color. It's still saved, so a document keeps its placeholders when the list changes.

::: live-code-demo

```html
<orb-rich-text id="letter-demo" label="Letter" toolbar="bold italic | param | undo redo" value='<p>Dear <span data-param="customer.name">Customer name</span>,</p><p>Your order <span data-param="order.number">Order number</span> left our warehouse on <span data-param="ship.date">Ship date</span>.</p>'></orb-rich-text>
<p>
  <orb-button id="letter-list" fill="outline">List placeholders</orb-button>
  <orb-button id="letter-fill" fill="outline">Fill with samples</orb-button>
</p>
<p id="letter-output" role="status" style="font-family: monospace; white-space: pre-wrap;"></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const editor = document.querySelector("#letter-demo");
const output = document.querySelector("#letter-output");
editor.params = [
  { key: "customer.name", label: "Customer name", sample: "Ada Lovelace" },
  { key: "order.number", label: "Order number", sample: "A-1042" },
  { key: "ship.date", label: "Ship date", sample: "18 November" },
];
document.querySelector("#letter-list").addEventListener("click", async () => (output.textContent = (await editor.getParams()).join(", ")));
document.querySelector("#letter-fill").addEventListener("click", async () => {
  const values = Object.fromEntries(editor.params.map((param) => [param.key, param.sample]));
  output.textContent = await editor.fill(values);
});
```

:::

**Manual test:**
- Click the end of the first line and type `{{cus`. **Customer name** is the only item. Press Enter, and the placeholder is inserted.
- Click **List placeholders**. It lists `customer.name, order.number, ship.date`.
- Click **Fill with samples**. The output is the letter with each placeholder replaced by its sample, as HTML.

#### Templates

`templates` lists the templates that the **Templates** control offers, under **New from template**. Each has an `id`, a `label`, an optional `description`, and `html`, or a `load` function that returns the HTML when the template is chosen. Choosing one replaces the whole document as one undo step. `applyTemplate(id, "insert")` inserts the template at the caret instead. Templates can contain placeholders.

::: live-code-demo

```html
<orb-rich-text id="template-demo" label="Templates" toolbar="templates | undo redo" value="<p>Draft text, which a template replaces.</p>"></orb-rich-text>
```

```javascript
await customElements.whenDefined("orb-rich-text");
document.querySelector("#template-demo").templates = [
  { id: "thanks", label: "Thank you", description: "A short note after an order.", html: "<h2>Thank you</h2><p>We appreciate your order.</p>" },
  { id: "shipped", label: "Shipped", description: "Tells a customer their order has left.", html: "<h2>Your order has shipped</h2><p>It should arrive within three working days.</p>" },
];
```

:::

**Manual test:**
- Click **Templates**. **New from template** lists both templates with their descriptions.
- Choose **Use template** on **Shipped**. The document is replaced. Press Ctrl+Z, and the draft text comes back.

### Forms

The editor submits its HTML under its `name`. It also validates `required`, and can show a custom error.

- `value` is the current content, and `defaultValue` is what a form reset returns to. It defaults to the first `value`.
- `required` blocks submission until there's text or an image or table in the editor.
- `readonly` keeps the content in the form and blocks edits. `disabled`, or a disabled `fieldset` around the editor, takes it out of the form.
- Typing reaches the form after a short pause. Reading the form with `new FormData(form)` or submitting it still gets the latest content. The editor replaces any other entry in that form with the same `name`, so give it a name no other field uses.
- `setCustomValidity(message)` blocks submission with a message. Pass an empty string to clear it. `resetValidity()` clears it and hides the error until the user interacts again.
- `change` fires once when focus leaves the editor, not when it moves to the toolbar or a menu. `input` fires for typing and for every command, with the command's `inputType`.

::: live-code-demo

```html
<form id="notes-form" style="display: grid; gap: 1rem; max-width: 32rem;">
  <orb-rich-text name="notes" label="Meeting notes" note="Required" required value="<p>Agenda</p>"></orb-rich-text>
  <div style="display: flex; gap: 0.5rem;">
    <orb-button type="submit">Save</orb-button>
    <orb-button type="reset" fill="outline">Reset</orb-button>
  </div>
  <p id="form-output" role="status">Not submitted.</p>
</form>
```

```javascript
const form = document.querySelector("#notes-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const notes = new FormData(form).get("notes");
  document.querySelector("#form-output").textContent = `Saved ${notes.length} characters of HTML.`;
});
```

:::

::: live-code-demo

```html
<form style="display: grid; gap: 1rem; max-width: 32rem;">
  <orb-rich-text label="Readonly" name="locked" readonly value="<p>You can read this, but not change it. It's still submitted with the form.</p>"></orb-rich-text>
  <orb-rich-text label="Disabled" name="off" disabled value="<p>Greyed out, and left out of the form.</p>"></orb-rich-text>
</form>
```

:::

### Chat composer

For writing a message, set a few props on the same editor:

- `variant="compact"` gives a shorter writing area with chat typography. It has no menubar, and no word count unless `show-word-count` is set.
- `enter-action="submit"` makes Enter send. It emits a cancelable `orbSubmit`, with the content as `html`, `text` and `isEmpty`. Unless the event is canceled, the editor is then cleared, so cancel it when sending fails. Empty content doesn't send. Shift+Enter adds a line, and so does Enter in a code block. Ctrl or ⌘+Enter always sends.
- `toolbar-placement="bottom"` puts the formatting controls below the writing area.
- Content slotted into `top-start`, `top-end`, `bottom-start` and `bottom-end` sits around the writing area, inside its border. A row with nothing in it is hidden.

::: live-code-demo

```html
<orb-rich-text id="composer-demo" label="Message" variant="compact" enter-action="submit" toolbar-placement="bottom" placeholder="Message Ada…">
  <span slot="top-start">Replying to Ada</span>
  <span slot="bottom-start">Enter sends</span>
</orb-rich-text>
<p id="composer-output" role="status"></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const composer = document.querySelector("#composer-demo");
const output = document.querySelector("#composer-output");
composer.commands = (query) =>
  [{ id: "summarize", label: "Summarize" }, { id: "translate", label: "Translate" }].filter((command) =>
    command.label.toLowerCase().includes(query.toLowerCase()),
  );
composer.addEventListener("orbSubmit", (event) => (output.textContent = `Sent: ${event.detail.text}`));
composer.addEventListener("orbCommand", (event) => (output.textContent = `Command: ${event.detail.id}`));
```

:::

**Manual test:**
- Type a message and press Enter. The text below the editor shows it, and the editor is empty again.
- Press Shift+Enter, and the line breaks without sending.
- Type `/sum` and choose **Summarize**. The text below the editor names the command, and the caret is after it.
- Press Enter on an empty editor. Nothing is sent.

### Content

Pasted content is cleaned on the way in. Bold, italic, underline and strikethrough set by Word or Google Docs styles become the matching formatting, so Google Docs' bold wrapper doesn't make the whole paste bold. Word's paragraph-based lists become real lists, nested by level. Scripts, styles, unknown elements and unsafe links are removed. Colors, fonts and font sizes on text are kept when they're valid CSS. Other styles are dropped. Pasting into a code block always inserts plain text. Plain text that reads as Markdown, such as a heading, a list or **bold** text, is rendered when it's pasted. Set `markdown-paste` to `false` to paste it as it is. Pasted tables keep their rows and cells. A cell that spans columns or rows is split into single cells, and paragraphs in a cell become lines in it.

Files pasted or dropped on the editor become figures, and a picture pasted inside a paragraph moves into a figure of its own.

Copying within the editor keeps page breaks, first-line indents, subscripts and superscripts. When the selection has any of those, or in the paper layout, the editor puts its own saved HTML on the clipboard, without the styles the browser would copy from the page.

Images are non-editable pieces that the caret can't go into. Click one to select it. Delete or Backspace then removes it, and the selection outline is never saved.

::: live-code-demo

```html
<orb-rich-text label="Images" value='<p>Click the picture to select it, then press Delete.</p><p><img alt="A sample image" src="data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27200%27%20height=%2780%27%3E%3Crect%20width=%27200%27%20height=%2780%27%20rx=%2710%27%20fill=%27%23cfe3ff%27/%3E%3Ctext%20x=%2716%27%20y=%2748%27%20font-family=%27sans-serif%27%20font-size=%2720%27%3EA%20sample%20image%3C/text%3E%3C/svg%3E"></p>'></orb-rich-text>
```

:::

Placeholder text is shown while the editor is empty. Pasting from Word or Google Docs keeps the formatting that matters and drops the rest.

::: live-code-demo

```html
<orb-rich-text placeholder="Paste from Word or Google Docs…"></orb-rich-text>
```

:::

::: live-code-demo

```html
<orb-rich-text label="Links" value='<p>Read the <a href="https://example.com">example site</a>. Select the words and press Ctrl+K to change the address.</p>'></orb-rich-text>
```

:::

Untrusted HTML is cleaned before it's shown, so a script in it never runs.

::: live-code-demo

```html
<orb-rich-text id="unsafe-demo" label="Content from an API" value="<p>Loaded text</p>"></orb-rich-text>
<p><orb-button id="load-unsafe" fill="outline">Load untrusted HTML</orb-button></p>
<p id="unsafe-output" role="status" style="font-family: monospace; white-space: pre-wrap;"></p>
```

```javascript
const editor = document.querySelector("#unsafe-demo");
const output = document.querySelector("#unsafe-output");
document.querySelector("#load-unsafe").addEventListener("click", async () => {
  await editor.setContent(`<h3 onclick="alert(1)">Safe heading</h3><p>Some text<script>console.log("ran")<\/script> with a <a href="javascript:alert(1)">bad link</a> and <span style="color: red">red text</span>.</p>`);
  output.textContent = await editor.getContent();
});
```

:::

### Setting content from code

`setContent()` and `value` clean the HTML the same way paste does, so untrusted markup from an API is safe to pass in. Setting content starts a new undo history, and fires no `input` or `change` event.

```javascript
const editor = document.querySelector("orb-rich-text");
await editor.setContent("<h1>Release notes</h1><ul><li>Faster search</li></ul>");
console.log(await editor.getContent());
```

::: live-code-demo

```html
<orb-rich-text id="io-demo" label="Content" value="<p>Edit me, then use the buttons.</p>"></orb-rich-text>
<p>
  <orb-button id="io-get" fill="outline">Get HTML</orb-button>
  <orb-button id="io-text" fill="outline">Get text</orb-button>
  <orb-button id="io-clear" fill="outline">Clear</orb-button>
</p>
<p id="io-output" role="status" style="font-family: monospace; white-space: pre-wrap;"></p>
```

```javascript
const editor = document.querySelector("#io-demo");
const output = document.querySelector("#io-output");
document.querySelector("#io-get").addEventListener("click", async () => (output.textContent = await editor.getContent()));
document.querySelector("#io-text").addEventListener("click", async () => (output.textContent = await editor.getText()));
document.querySelector("#io-clear").addEventListener("click", () => editor.clear());
```

:::

`orbEditorChange` fires after each change, with the saved HTML, the text and whether the editor is empty. Here it drives a word count.

::: live-code-demo

```html
<orb-rich-text id="count-demo" label="Word count" placeholder="Type something…"></orb-rich-text>
<p id="count-output" role="status"></p>
```

```javascript
const editor = document.querySelector("#count-demo");
const output = document.querySelector("#count-output");
editor.addEventListener("orbEditorChange", (event) => {
  const words = event.detail.text.trim() ? event.detail.text.trim().split(/\s+/).length : 0;
  output.textContent = event.detail.isEmpty ? "Empty" : `${words} words`;
});
```

:::

### Full screen and menubar

Full screen fills the window, above the rest of the page. Set `fullscreen` (or call `toggleFullscreen()`) and the editor keeps focus inside. Escape leaves full screen, unless a menu the editor opened is showing, which Escape closes first. Tab wraps around the editor, so keyboard users don't tab into the page behind it.

In full screen, the menubar appears above the toolbar. `menubar` sets when it shows: `fullscreen` (the default), `always`, or `never`. The menubar's File, Edit, View, Insert, Format and Help menus run the same commands as the toolbar. The page's scroll position is the same after leaving full screen. The outline panel isn't shown in full screen.

::: live-code-demo

```html
<orb-rich-text id="fs-demo" label="Full screen" value="<h1>Draft</h1><p>Open the View menu, or use the button, to fill the window.</p>"></orb-rich-text>
<p><orb-button id="fs-toggle" fill="outline">Toggle full screen</orb-button></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
document.querySelector("#fs-toggle").addEventListener("click", () => document.querySelector("#fs-demo").toggleFullscreen());
```

:::

::: live-code-demo

```html
<orb-rich-text id="bar-demo" label="Menubar always shown" menubar="always" value="<p>The menubar stays above the editor, whether or not it's full screen.</p>"></orb-rich-text>
```

:::

**Manual test:**
- Click **Toggle full screen**. The editor fills the window and the menubar shows above the toolbar.
- Open **Format**, then choose **Bulleted list**. The current line becomes a list item.
- Press Escape. The menu closes, and the editor stays full screen. Press Escape again to leave.
- Scroll the page, enter full screen, and leave it. The page is scrolled to the same place.

### Modes and HTML source

`mode` is `edit`, the default, or `view`. A `view` editor is read-only and has no editing controls, like `readonly`, but the mode says what it's for.

In full screen, **View > HTML source** shows the document's HTML in place of the editor. Choosing **View > Show editor** applies the HTML as one undo step. Changes in the HTML don't reach `getContent()` until the editor is shown again.

::: live-code-demo

```html
<orb-rich-text id="mode-demo" label="Mode" value="<p>Switch the mode, then try to type.</p>"></orb-rich-text>
<p>
  <orb-button id="mode-edit" fill="outline">Edit</orb-button>
  <orb-button id="mode-view" fill="outline">View</orb-button>
</p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const editor = document.querySelector("#mode-demo");
document.querySelector("#mode-edit").addEventListener("click", () => (editor.mode = "edit"));
document.querySelector("#mode-view").addEventListener("click", () => (editor.mode = "view"));
```

:::

**Manual test:**
- Click **View**, then click in the editor and type. Nothing changes, and the toolbar is off.
- Click **Edit**, then type. The text appears.
- Enter full screen, open **View > HTML source**, and change a heading. Choose **View > Show editor**. The heading has the new text, and Ctrl+Z restores the old HTML.

### Import and export

`exportAs(format)` returns the document as `html`, `text`, `markdown`, or `json`. Markdown keeps the structure: headings, lists and task lists, quotes, code blocks, tables, images, links and emphasis. Placeholders become `{{key}}`, and mentions and tags keep their names. Underline, colors, fonts, alignment, indents, and subscript and superscript aren't in Markdown, so they're dropped and their text is kept. JSON is a tree of the nodes.

A page break is a form feed (`\f`) in text, `<!-- pagebreak -->` on its own line in Markdown, and a `{ "type": "pageBreak" }` node in JSON. Importing Markdown or text turns those back into page breaks.

`importFrom(format, data)` replaces the document, or inserts at the caret with `{ replace: false }`, as one undo step. The formats are `html`, `text` (one paragraph per line) and `markdown`.

File > Download as saves the document in one of these formats. A listener on `orbExport` gets the data first. Call `preventDefault()` to handle the file yourself. File > Open… imports a `.md`, `.markdown`, `.html`, `.htm` or `.txt` file.

::: live-code-demo

```html
<orb-rich-text id="io-markdown" label="Markdown" value="<h2>Notes</h2><ul><li>First</li><li><strong>Second</strong></li></ul>"></orb-rich-text>
<p>
  <orb-button id="io-export" fill="outline">Export as Markdown</orb-button>
  <orb-button id="io-import" fill="outline">Import the Markdown below</orb-button>
</p>
<textarea id="io-source" rows="5" style="width: 100%; font-family: monospace;"># Imported

- one
- two</textarea>
<p id="io-output" role="status" style="font-family: monospace; white-space: pre-wrap;"></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
const editor = document.querySelector("#io-markdown");
const output = document.querySelector("#io-output");
document.querySelector("#io-export").addEventListener("click", async () => (output.textContent = await editor.exportAs("markdown")));
document.querySelector("#io-import").addEventListener("click", () =>
  editor.importFrom("markdown", document.querySelector("#io-source").value),
);
```

:::

### Printing

`print()` prints the document, and Ctrl+P does the same from the editor. Only the document is printed, not the page around it. The printed page uses letter size with one-inch margins, and each page break starts a new page. The printout has its own typography, not the paper layout's.

::: live-code-demo

```html
<orb-rich-text id="print-demo" label="Print" value="<h2>Shipping note</h2><p>This text is what gets printed.</p>"></orb-rich-text>
<p><orb-button id="print-button" fill="outline">Print</orb-button></p>
```

```javascript
await customElements.whenDefined("orb-rich-text");
document.querySelector("#print-button").addEventListener("click", () => document.querySelector("#print-demo").print());
```

:::

**Not in this version:** page setup, showing where pages end as you type, headers and footers, footnotes, DOCX import and export, a floating toolbar, the preview, suggest and comment modes, and `form-format`.

### Keyboard

Shortcuts use Ctrl, or ⌘ on Apple devices.

| Key | Action |
|---|---|
| Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y | Undo, redo |
| Ctrl+B, Ctrl+I, Ctrl+U | Bold, italic, underline |
| Ctrl+Shift+X | Strikethrough |
| Ctrl+K | Insert or edit a link |
| Ctrl+\\ | Clear formatting |
| Ctrl+Alt+0 | Paragraph |
| Ctrl+Alt+1 to 6 | Headings 1 to 6. Pressing the current heading's shortcut returns it to a paragraph. |
| Ctrl+Shift+7, 8, 9 | Numbered list, bulleted list, task list |
| Ctrl+Alt+Enter | Check or uncheck the task the caret is in |
| Ctrl+Shift+Enter | Page break |
| Ctrl+Shift+L, E, R, J | Align left, center, right, justify |
| Ctrl+[ and Ctrl+] | Outdent, indent |
| Ctrl+/ | Show this list of shortcuts |
| Ctrl+P | Print the document |
| Escape (in full screen) | Closes an open menu, or leaves full screen |
| Alt+F10 | Move focus to the toolbar |
| Left, Right, Home, End (on the toolbar) | Move between toolbar controls |
| Enter | Split the block. In a list, adds an item, and on an empty item leaves the list. In a task, the new item gets a checkbox. In a quote, leaves the quote from an empty last paragraph. In a code block, adds a line, and two empty lines in a row leave the block. |
| Shift+Enter | A line break in the same block |
| Backspace at the start of a block | Joins it to the block before. In a list, outdents. In a quote, removes the quote. At the top, turns a heading into a paragraph. |
| Backspace right after a checkbox or image | Removes it |
| Delete at the end of a block | Joins the block after it |
| Backspace or Delete with a selected image, rule or page break | Removes it |
| Tab, Shift+Tab (in a table) | Next or previous cell. Tab in the last cell adds a row. |
| Tab, Shift+Tab (in a list or code block) | Indent or outdent the items or lines. Elsewhere Tab moves focus. |
| Escape, then Tab | Leaves a list or code block instead of indenting. The next key goes back to normal. |
| Up, Down (in a code block, at its first or last line) | Moves to a new paragraph before or after the block, if there isn't one |
| Backspace right after a Markdown rule | Undoes the rule, which brings back the typed text |
| Up, Down (in a table cell, at its first or last line) | Moves to the same column in the row above or below, if there is one |
| Backspace or Delete at a cell's edge | Does nothing, so cells never merge |

With no text selected, a bold, italic or underline shortcut, or a color or font from the toolbar, applies to the text typed next. It's dropped when the caret moves.

**Manual test:**
- Select a word and press Ctrl+B or ⌘B. It becomes bold, and **Bold** shows as pressed in the toolbar.
- Press Ctrl+Z, then Ctrl+Shift+Z. The bold is removed, then restored.
- Press Ctrl+K with a word selected. The link popover opens. Enter a URL and press Enter. The word becomes a link.
- Enter `javascript:alert(1)` as the URL. The field reports an error, and no link is added.
- Click the caret into a link. The popover shows its URL, with **Edit**, **Remove** and **Open**.
- Open the text style select and choose **Heading 3**, then **Paragraph** to revert. Click **Quote**, then the code button. Each applies to the selected paragraph, and clicking it again reverts.
- Click the code button, type a few lines of JavaScript, and check that keywords and strings get colors after a moment. Choose another language from the code language select.
- Press Enter three times at the end of a code block. The third Enter leaves the block for a paragraph.
- Put the caret in a bulleted item and press Tab. The item nests under the one before it. Press Shift+Tab to bring it back.
- Check a task: click its checkbox. Press Ctrl+Z to uncheck it again.
- Pick **Insert image**, then click the image and press Delete. The image is removed.
- Narrow the window until groups move into **More formatting**. A select there opens as a submenu, and its choices still apply.
- Press Ctrl+/. The list of shortcuts opens, and Escape closes it.
- Put the form in the demo above, type, and submit. The status shows the saved length. Empty the editor and submit. The **Required** error appears after the first submit.
- Click **Reset**. The content returns to the starting text, and the error clears.
- Select a word and pick a red swatch from the text color control. The word turns red. Pick **Default** and the color is removed.
- Choose **Georgia** from the font select, then **18** from the size select. The selected text changes to both.
- With nothing selected, pick a background color and type. The new text is highlighted, and stops being highlighted once the caret moves.
- Type `# Title` then a space. It becomes a heading. Type `**bold**` and press Backspace. The literal `**bold**` comes back.
- Paste a line of Markdown, such as `- one`, from a text file. It becomes a list.
- Open special characters, search for "euro", and insert €. Open emoji, insert one, and check it's in **Recently used** when you open the picker again.

**Manual test, tables, media and outline:**
- Click the table button and move over the size grid. It grows toward the pointer. Pick a size and check the header row.
- Press Tab in the last cell. A row is added, and the caret moves to its first cell.
- Put the caret in a cell, press Enter, and type. The text goes on a new line in the same cell.
- Right-click a cell. The table menu opens at the pointer. Choose **Insert row above**.
- Click a picture. The popover opens. Change its alt text and turn on its caption.
- Drag the corner handle of a picture. It keeps its proportions and sets its width when you let go.
- Paste a YouTube link alone on an empty line. The line becomes a video.
- Turn on the outline. Scroll the editor, and the current heading is highlighted in the panel.
- Insert the table of contents, then change a heading. The contents update, and undo reverts both.

### Accessibility

- The content area is a `textbox` with `aria-multiline`. Its name comes from the host's `aria-label`, then the slotted label, the `label` prop, a `<label for>` that points at the editor, and finally "Rich text editor".
- The `note` prop is the description, by reference. A slotted note is copied as text, since a description can't refer to content outside the shadow root. The host's `aria-description`, when set, takes precedence over both.
- Required, readonly, disabled and invalid states are set on the content area with `aria-required`, `aria-readonly`, `aria-disabled` and `aria-invalid`. The invalid state appears after the user interacts with the field.
- The toolbar is a `toolbar` with a single Tab stop. Each command has an accessible name, toggles report `aria-pressed`, and shortcuts are in `aria-keyshortcuts`. A text style or line height select is a button with a menu of options.
- Task checkboxes aren't in the Tab order. Keyboard users check the task the caret is in with Ctrl+Alt+Enter.
- The color and symbol pickers are grids. Arrow keys move between cells, and Home and End go to the first and last. Picking a value closes the picker and returns focus to the text.
- Clicking a `<label>` for the editor moves focus into the text, not to the first toolbar button.
- The editor doesn't change focus when toolbar controls are clicked with the mouse, so the selection is kept.
- Tab leaves a list or code block after Escape, so keyboard users never get stuck. The shortcut list explains this.
- A page break is a `separator` named "Page break". The First-line indent, Subscript and Superscript toggles report `aria-pressed`.
- Spellcheck is on by default. Set `spellcheck="false"` to turn it off.
- The table size grid is a group of buttons, each named for its size, such as "2 by 3 table". Arrow keys move through it, and focus shows the size it would insert.
- The outline is a `nav` of buttons, and the current section is marked with `aria-current`.
- In full screen the editor is a modal `dialog`. Focus stays inside it, and Tab wraps around.
- While a `/`, `@`, `#`, `:` or `{{` menu is open, focus stays in the text. Up and Down move through its items, which are announced through `aria-activedescendant`.
- Still to check: a manual pass with VoiceOver and NVDA, which the automated tests can't cover.
