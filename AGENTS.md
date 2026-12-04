# Building with Orb: a crash course for AI agents

Orb is a design system made of custom elements (`<orb-button>`, `<orb-textbox>`, …) plus CSS that styles plain HTML. It works in plain HTML with no framework. This guide gets you productive fast and tells you where to look up **exact** APIs, so you never have to guess an attribute, event, or slot name.

- Docs site: https://orb.style
- Source: https://github.com/pgreen00/orb (default branch `master`)
- This file is also published at https://orb.style/llms.txt

> **Golden rule: never guess an API.** Orb is new and your training data does not contain it. If you haven't looked up a component's attributes, events, and slots in this session, look them up first. See [Where to find exact APIs](#where-to-find-exact-apis).

---

## 1. The mental model

1. **Native HTML first.** Orb adds to the platform and doesn't replace it. `<orb-textbox>` wraps a real `<input>`, `<select>`, or `<textarea>` that *you* write. Links, tables, lists, and headings are styled as plain elements. Reach for a native element before reaching for an Orb component or writing JavaScript.
2. **Light DOM content, slots for structure.** You write ordinary child elements. Components place them with named slots (`slot="header"`, `slot="footer"`, `slot="icon"`, …).
3. **Attributes in, events out.** Configure with attributes (`<orb-button color="primary" size="sm">`). Listen for events with `addEventListener`. Event names are camelCase and start with `orb` (`orbSelect`, `orbValueChange`), and data is in `event.detail`.
4. **Tokens, not magic numbers.** Colors, spacing, type, radius, shadows, and motion are CSS custom properties named `--orb-*`. Use them so your page matches the components and works in light and dark mode.
5. **Forms are real forms.** Form controls participate in `<form>`, `FormData`, constraint validation, and `:user-invalid`. Don't track field values in JavaScript when `new FormData(form)` will do.
6. **Accessibility is built in. Don't undo it.** Components handle keyboard support, focus, and ARIA. Your job is to supply names (labels, `aria-label`) and use semantic elements.

---

## 2. Setup

Put this in `<head>`:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/orb-style@latest/dist/loader.js"></script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/orb-style@latest/dist/orb.css" />
<!-- Icons: the official recommendation -->
<script src="https://cdn.jsdelivr.net/npm/iconify-icon@3.0.0/dist/iconify-icon.min.js"></script>
```

What this gives you:

- **`loader.js`** watches the DOM and lazily registers each `orb-*` element the first time it appears, including elements added later. You don't import individual components. It also adds the class `orb-hydrated` to `<body>` once the first pass is done.
- **`orb.css`** is the token, native-element, landmark, and utility styles, in ordered cascade layers.
- **`iconify-icon`** renders icons: `<iconify-icon icon="mdi:heart" aria-hidden="true"></iconify-icon>`.

Gotchas:

- **`<body>` is `opacity: 0` until it has the class `orb-hydrated`.** The loader adds it. If you register components some other way (for example `import "orb-style/orb-button"` from the npm package), add `document.body.classList.add("orb-hydrated")` yourself, or the page stays invisible.
- Build output is `dist/` (`dist/orb.css`, `dist/loader.js`, `dist/components/orb-*.js` with `.d.ts` types).
- Install from npm as `orb-style`. The package exports `orb-style` (everything), `orb-style/loader`, and `orb-style/orb-<name>` (one component).

---

## 3. Where to find exact APIs

Check these in order. All are public, and the machine-readable ones are the most reliable.

| Need | Source |
| --- | --- |
| Human-readable docs, examples, and a manual test checklist for a component | `https://orb.style/components/<name>/` (name without the `orb-` prefix, e.g. `/components/textbox/`) |
| **Exact API of every component** (props, attributes, types, defaults, events, methods, slots, parts, custom states, CSS custom properties) | `https://orb.style/build/docs.json` |
| Same data in the standard Custom Elements Manifest format | `https://orb.style/build/custom-elements.json` |
| HTML attribute and tag data (editor format) | `https://orb.style/build/vscode-data.json` |
| Full-text search of all docs (array of `{ url, page, heading, body }`) | `https://orb.style/search-index.json` |
| Tokens and utility classes | https://orb.style/css-utilities/ |
| Types for a component (if `orb-style` is installed) | `node_modules/orb-style/dist/components/orb-<name>.d.ts` and `dist/docs.json` |
| **Source of truth** | `src/components/<name>/<name>.tsx` (and `<name>.css`, `<name>.md`) |

### Reading `docs.json` with `jq`

```sh
curl -s https://orb.style/build/docs.json -o docs.json

# every tag
jq -r '.components[].tag' docs.json

# the full public API of one component
jq '.components[] | select(.tag=="orb-overlay") | {
  docs,
  props:   [.props[]   | select(.name != "ready") | {attr, type, default, docs}],
  events:  [.events[]  | {event, detail, docs}],
  methods: [.methods[] | {signature, docs}],
  slots:   [.slots[]   | {name, docs}],
  parts:   [.parts[]   | {name, docs}],
  states:  [.states[]  | {name, docs}],
  styles:  [.styles[]  | {name, docs}]
}' docs.json
```

Field meanings:

- `props[].attr` is the HTML attribute. It's `null` for properties that can only be set from JavaScript (such as the `init` and `destroy` functions).
- `slots[].name` is `""` for the default slot.
- `styles[]` are the component's documented CSS custom properties (see [§5.4](#54-restyling-a-component)).
- `states[]` are custom states you can style with `:state(name)`.

### When docs are missing or look out of date

About a third of the components have little or no doc comment (for example `orb-stack`, `orb-overlay`, `orb-tabs`, `orb-tooltip`, `orb-popover`, `orb-toggle`, `orb-checkbox`). Their API tables will be thin or empty. **When a component is missing docs, read its source:**

- `src/components/<name>/<name>.tsx`: `@Prop()` is an attribute or property, `@Event()` is an event, `@Method()` is a callable method, and `<slot name="…">` in `render()` is a slot.
- `src/components/<name>/<name>.css`: the `::part()` and custom property hooks it supports.
- `src/components/<name>/<name>.md`: hand-written usage, with runnable examples.

The published `docs.json` is generated at build time and can lag behind `master`. If the site and the source disagree, trust the source. Tag names don't always match folder names: `orb-mi` (menu item), `orb-wi` (wizard step), `orb-cell` and `orb-row-details` (grid) live in other components' folders. Run `grep -rn 'tag: "orb-mi"' src/components` to find a tag.

---

## 4. Anatomy of an Orb element

Every component's API is made of the same parts. Know them and you can read any of its docs.

| Part | How you use it |
| --- | --- |
| **Attribute / property** | `<orb-button color="primary" size="sm" disabled>`. Booleans are on when the attribute is present. Kebab-case attribute names map to camelCase properties (`space-between` → `el.spaceBetween`). |
| **Event** | `el.addEventListener("orbSelect", (e) => e.detail.value)`. Some are cancelable (`e.preventDefault()`). Some don't bubble, so listen on the element itself. |
| **Method** | `await overlay.show()`, `await overlay.hide("confirm", data)`. Methods are async. |
| **Slot** | A child with `slot="name"` goes in that spot. Children without `slot` go in the default slot. |
| **Part** | Style inside the shadow DOM with `orb-menu::part(list) { … }`. |
| **Custom state** | `orb-button:state(pending) { … }`. |
| **CSS custom property** | Component-level hooks such as `--background`, `--color`, `--padding`. Set them on the element. |

Conventions worth knowing:

- **Linking elements by id.** Components that attach to another element use an id: `orb-menu for="btn-id"`, `orb-tooltip for="btn-id"`, `orb-popover for="btn-id"`, `orb-overlay trigger="btn-id"`. The two elements must be in the same document or shadow root.
- **Function props are properties, not attributes.** `init` and `destroy` on `orb-overlay`, `orb-popover`, and `orb-view` are set from JavaScript: `overlay.init = async () => { … }`.
- **`checked` differs by component.** `orb-toggle` takes a boolean (`checked`). `orb-checkbox` takes a string, `"true" | "false" | "mixed"` (`checked="mixed"`), and its event is `orbCheckedChange`.
- **Component readiness.** Every component has a `ready` promise. Use `await customElements.whenDefined("orb-x")` before touching an element's methods right after page load, since the loader registers lazily.
- **Use `orbValueChange` for value changes** on the Orb field components (`orb-textbox`, `orb-radio-group`, `orb-range`, `orb-otp-input`). Native `input` and `change` events still work and are never delayed.
- **Sizes and colors are small fixed vocabularies.** `size`: `xs | sm | md | lg`. `color` (buttons, alerts, pills): `primary | success | warning | danger` (omit for neutral). `space` (stack, mesh, toolbar): `3xs | 2xs | xs | sm | md | lg | xl | 3xl`, default `md` (there is no `2xl` here, unlike the spacing tokens). `fill` (button): `solid | outline | clear`.

---

## 5. Styling

### 5.1 Tokens

All tokens are `--orb-*` custom properties on `:root`. Full tables: https://orb.style/css-utilities/design-tokens/

| Group | Tokens |
| --- | --- |
| Palette colors | `--orb-{primary\|neutral\|success\|warning\|danger}-{25…975}`. `500` is the base, lighter shades are lower numbers. Also the base `--orb-primary`, etc. |
| Semantic colors (switch with light/dark) | `--orb-text-color`, `--orb-background-color`, `--orb-secondary-background-color`, `--orb-divider-color`, `--orb-label-color`, `--orb-note-color` |
| Spacing | `--orb-spacing-{3xs,2xs,xs,sm,md,lg,xl,2xl,3xl}` |
| Font size | `--orb-font-{xs,sm,md,lg,xl,2xl,3xl,boosted}` |
| Font weight | `--orb-font-{light,regular,semi-bold,bold,heavy}` |
| Radius | `--orb-radius-{sm,md,lg,xl,circle,pill}` |
| Shadow | `--orb-shadow-{xs,sm,md,lg,xl}` |
| Motion | `--orb-transition-{x-fast,fast,medium,slow}` (75, 150, 300, 500 ms) |

Shade numbers for a palette are `25, 50, 75, 100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 825, 850, 875, 900, 925, 950, 975`. Other numbers don't exist.

### 5.2 Light and dark mode: always use `light-dark()`

**Rule: when you need a color that differs between light and dark mode, always use the CSS `light-dark()` function. Don't write `@media (prefers-color-scheme: dark)` blocks or `.dark` class overrides.**

```css
.callout {
  background: light-dark(var(--orb-primary-75), var(--orb-neutral-875));
  color: light-dark(var(--orb-primary-800), var(--orb-primary-200));
  border: 1px solid var(--orb-divider-color); /* semantic token: no light-dark() needed */
}
```

- If a semantic token already says what you mean (`--orb-text-color`, `--orb-background-color`, `--orb-divider-color`, `--orb-note-color`, …), use it. It already switches.
- `light-dark()` works because Orb sets `color-scheme: light dark` on `<html>`. It follows the system by default.
- To force a theme, toggle a class on `<html>`: `orb-theme-light` or `orb-theme-dark`. Neither class means "follow the system". Persisting the choice is your app's job (for example `localStorage`).
- Palette shades (`--orb-primary-500`) are the same in both modes. A color that must change between modes needs `light-dark()` or a semantic token.

### 5.3 Native elements and utility classes

Start with the element. Add a class only when the element doesn't already do what you need.

- **Plain elements are styled.** `h1`–`h6`, `p`, `a`, `ul`, `ol`, `dl`, `blockquote`, `code`, `mark`, `table`, etc. already look right.
- **`data-orb="…"` words** switch features on natively:
  - Links: `data-orb="accent"`, `"quiet"`, `"button"`, `"button accent"`, `"tile"` (wraps an `<orb-card>`).
  - Tables: `data-orb="striped hover compact sticky-header"` and more. See https://orb.style/css-utilities/tables/
  - Lists: `<ul data-orb="nav">` (horizontal) and `<ul data-orb="vertical-nav">` inside a `<nav aria-label>`. Mark the current page with `aria-current`.
  - `<dl data-orb="mesh">` is a responsive grid of terms.
- **Utility classes** (thin wrappers over tokens, in the last cascade layer):
  - Spacing: `orb-padding[-top|-right|-bottom|-left|-horizontal|-vertical][-{size}]` and the same for `orb-margin`. Sizes `3xs…3xl`. `orb-no-padding` / `orb-no-margin` use `!important`, so use them rarely.
  - Type: `orb-font-{weight}` and `orb-font-{size}`.
  - Shape: `orb-radius-{sm,md,lg,xl,circle,pill}` and `orb-elevation-{xs…xl}`.
  - `orb-visually-hidden` hides content visually but keeps it for screen readers. Never put it on focusable content.

### 5.4 Restyling a component

Use the least invasive tool that works, in this order:

1. **Attributes**: `color`, `fill`, `size`, `radius`, etc. Try these first.
2. **The component's CSS custom properties**, listed under `styles` in `docs.json`:
   ```css
   orb-button.brand { --background: var(--orb-primary-600); --hover-background: var(--orb-primary-700); }
   ```
3. **`::part()`** for the shadow parts the component exposes (`parts` in `docs.json`).
4. **Re-map tokens.** Override `--orb-primary-*` (or other tokens) on `:root` or a container to re-brand everything inside it.
5. Utility classes on the host for spacing, radius, and shadow.

Don't reach into a component's shadow DOM with JavaScript, and don't copy a component's internal CSS.

**Cascade layers:** Orb's CSS lives in layers ordered `orb.core → orb.landmarks → orb.native → orb.components → orb.utilities`. Any **unlayered** CSS you write beats all of them without needing higher specificity or `!important`. Don't wrap your own styles in a layer unless you also order it after `orb`.

### 5.5 Page layout (landmarks)

The `<body>` is a grid. These **direct children of `<body>`** are placed for you:

```html
<body>
  <header>…</header>                              <!-- sticky, 64px -->
  <div data-landmark="subheader">…</div>          <!-- sticky, 64px, optional (tabs, breadcrumbs) -->
  <nav data-landmark="sidebar" aria-label="…">…</nav>  <!-- sticky, scrolls alone; hidden < 768px -->
  <main>…</main>
  <footer>…</footer>                              <!-- sticky, 48px, optional -->
</body>
```

- Only direct children of `<body>` get this treatment. A `<header>` inside an `<article>` is unaffected.
- The sidebar is hidden below 768px, so anything essential must also be reachable from `<main>`, for example through a menu in an overlay.
- `--sidebar-width` is the one setting you're expected to change (on `body`).
- Use one `<main>` per page.
- `<html>` is the scroll container (`height: 100dvh`, `overflow-y: auto`).

---

## 6. Core building blocks (cheat sheet)

Always confirm exact names in `docs.json` or the source before using anything not shown here.

### Layout

```html
<!-- Vertical or horizontal spacing between children. mode="row" centers items by default. -->
<orb-stack space="lg">…</orb-stack>
<orb-stack mode="row" justify="space-between">…</orb-stack>

<!-- Responsive grid: as many columns as fit, each at least --min-column-size wide -->
<orb-mesh space="md" style="--min-column-size: 16rem;">
  <orb-card>…</orb-card>
</orb-mesh>

<!-- Header bar. Default slot is the start, slot="end" is pushed to the end. -->
<orb-toolbar>
  <a data-orb="quiet" href="/">Home</a>
  <orb-button slot="end" size="sm">Sign in</orb-button>
</orb-toolbar>

<!-- Container. The `layout` attribute picks the structure and its named slots
     (see the table on https://orb.style/components/card/). -->
<orb-card>
  <h3 slot="header">Title</h3>
  Body text
  <orb-button slot="footer" size="sm">Open</orb-button>
</orb-card>

<!-- Swap content by viewport (or container, with `container`) width -->
<orb-layout-swap breakpoint="md">
  <nav slot="desktop">…</nav>
  <orb-button slot="mobile">Menu</orb-button>
</orb-layout-swap>
```

`orb-view` is "a page's worth of content": a header (`label`, `header-start`/`header-end` slots, `actions` menu), `details`, scrolling content, and a `footer` of buttons. It is the standard body of an overlay and of `orb-view-manager` flows. Keep `scrollable` (the default) inside overlays. Set `scrollable="false"` when it lays out a whole page that scrolls with the window.

### Buttons and menus

```html
<orb-button color="primary" type="submit">Save</orb-button>
<orb-button fill="outline">Cancel</orb-button>

<!-- Icon-only: use class="icon-only" and ALWAYS an aria-label. -->
<orb-button id="share" class="icon-only" fill="clear" aria-label="Share">
  <iconify-icon icon="mdi:share-variant" aria-hidden="true"></iconify-icon>
</orb-button>
<orb-tooltip for="share" type="label">Share</orb-tooltip>

<orb-button id="file-btn" caret>File</orb-button>
<orb-menu for="file-btn">
  <orb-mi value="new">New</orb-mi>
  <orb-mi value="open">Open…</orb-mi>
  <orb-divider></orb-divider>
  <orb-mi value="close" variant="danger">Close</orb-mi>
</orb-menu>
<script type="module">
  document.querySelector("orb-menu").addEventListener("orbSelect", (e) => {
    console.log(e.detail.value, e.detail.checked); // detail: { item, value, checked }
  });
</script>
```

- `pending` on a button shows a spinner and disables it. Set `button.pending = true` while work is in flight.
- A menu's `mode` is `actions` (default), `single`, or `multi`. `orb-mi` has `type="normal|checkbox|radio"`.
- A tooltip `type="description"` (default) describes its trigger. Use `type="label"` for icon-only buttons so the name isn't announced twice.

### Overlays, popovers, alerts

```html
<orb-button id="open-settings">Settings</orb-button>
<orb-overlay trigger="open-settings" size="md">   <!-- side="left|right|bottom" for a drawer or sheet -->
  <orb-view label="Settings" closable>
    …content…
    <orb-button slot="footer" id="save" color="primary">Save</orb-button>
  </orb-view>
</orb-overlay>
<script type="module">
  const overlay = document.querySelector("orb-overlay");
  document.querySelector("#save").addEventListener("click", () => overlay.hide("save", { ok: true }));
  overlay.addEventListener("orbDismiss", (e) => console.log(e.detail.role, e.detail.data));
</script>
```

- Open and close with the trigger id, the `open` property, or `show()` and `hide(role?, data?)`.
- `orbHideRequest` is cancelable, so you can block closing (for example unsaved changes). `manual-hide` disables backdrop and Escape dismissal.
- `orb-popover` is a non-modal floating panel attached with `for="id"` (`show-on="click|hover|context-menu"`). `orb-alert` is an inline message (`open`, `closable`, `duration`, `color`).

### Navigation and disclosure

```html
<orb-tabs>
  <orb-tab-button panel="a">Overview</orb-tab-button>
  <orb-tab-button panel="b">Details</orb-tab-button>
  <orb-tab-panel name="a">…</orb-tab-panel>
  <orb-tab-panel name="b">…</orb-tab-panel>
</orb-tabs>

<orb-accordion>
  <orb-details summary="What is Orb?">…</orb-details>
  <orb-details summary="Is it accessible?">…</orb-details>
</orb-accordion>
```

Also: `orb-crumbs` (breadcrumbs of `<a>` children), `orb-pagination`, `orb-wizard` with `orb-wi` steps, `orb-view-manager`.

---

## 7. Forms

Write the native control. Wrap it for the label, note, and error message.

```html
<form id="signup">
  <orb-stack>
    <orb-textbox label="Email" note="We'll only use this for receipts">
      <input type="email" name="email" autocomplete="email" required />
    </orb-textbox>

    <orb-textbox label="Plan">
      <select name="plan">
        <option>Free</option>
        <option>Pro</option>
      </select>
    </orb-textbox>

    <orb-checkbox-group label="Notifications">
      <orb-checkbox name="news">Newsletter</orb-checkbox>
      <orb-toggle name="push">Push</orb-toggle>
    </orb-checkbox-group>

    <orb-stack mode="row">
      <orb-button type="submit" color="primary">Create account</orb-button>
      <orb-button type="reset" fill="outline">Reset</orb-button>
    </orb-stack>
  </orb-stack>
</form>

<script type="module">
  document.querySelector("#signup").addEventListener("submit", (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
  });
</script>
```

Rules:

- Give every control a **`name`**. Read the form with `FormData`. Don't mirror fields into JavaScript state.
- Use **native validation attributes** (`required`, `minlength`, `pattern`, `min`, `max`, `step`, `type`). For rules an attribute can't express, call `input.setCustomValidity("message")`, and clear it with `""` on every change. `orb-textbox` shows the message after the user has interacted with the field (`:user-invalid`).
- Label with the `label` attribute, or with `<orb-label>` and `<orb-note>` children when you need markup. `<orb-label required>` only draws the asterisk, so also set `required` on the control.
- Use the right `type`, `inputmode`, `autocomplete`, and `enterkeyhint` so mobile keyboards and autofill work.
- For search-as-you-type, set `debounce="250"` on `orb-textbox` and listen for `orbValueChange` (it doesn't bubble, so listen on the textbox itself).
- Extra field components: `orb-radio-group` with `orb-radio`, `orb-range`, `orb-mask-input` (phone numbers and dates), `orb-otp-input`, `orb-file-input`, `orb-datepicker`, `orb-rich-text`. A submit button outside the form uses `form="form-id"`.
- Full guide: https://orb.style/components/textbox/ (the Validation and Forms sections).

---

## 8. Component map

Use this to find what exists. Confirm details in `docs.json`.

| Area | Components |
| --- | --- |
| Layout | `orb-stack`, `orb-mesh`, `orb-toolbar`, `orb-card`, `orb-view`, `orb-view-manager`, `orb-split-view` + `orb-split-panel`, `orb-layout-swap`, `orb-divider`, `orb-floating-button` |
| Actions | `orb-button`, `orb-button-group`, `orb-copy-button`, `orb-menu` + `orb-mi`, `orb-menubar` |
| Form fields | `orb-textbox` (+ `orb-label`, `orb-note`), `orb-checkbox`, `orb-toggle`, `orb-checkbox-group`, `orb-radio-group` + `orb-radio`, `orb-range`, `orb-mask-input`, `orb-otp-input`, `orb-file-input`, `orb-datepicker`, `orb-rich-text`, `orb-discard-form` |
| Overlays and floating | `orb-overlay`, `orb-popover`, `orb-tooltip`, `orb-menu`, `orb-alert` |
| Navigation and disclosure | `orb-tabs` + `orb-tab-button` + `orb-tab-panel`, `orb-crumbs`, `orb-pagination`, `orb-wizard` + `orb-wi`, `orb-accordion` + `orb-details` |
| Feedback and display | `orb-pill`, `orb-loading`, `orb-placeholder` (skeleton), `orb-relative-time`, `orb-timer`, `orb-markdown`, `orb-pipe` |
| Specialized (read their docs page first) | `orb-grid` (+ `orb-cell`, `orb-row-details`), `orb-calendar` (+ `orb-calendar-event`, `orb-calendar-source`), `orb-channel` (chat UI, many `orb-channel-*` parts), `orb-shader-canvas` |

Not ready for use: the audio components (`orb-daw`, `orb-synth`, `orb-midi`, `orb-eq`). Don't use or suggest them.

---

## 9. Accessibility checklist

Every component docs page ends with a manual-test checklist. Read it for anything non-trivial. Always:

- Name every control. A visible `label`, or an `aria-label` for icon-only buttons and unlabeled inputs. Decorative icons get `aria-hidden="true"`.
- Use semantic elements: `<nav aria-label="…">`, `<main>`, headings in order (`orb-view` has `heading-level`), real `<a href>` for navigation and `<button>`/`orb-button` for actions.
- Don't rely on color alone for state. Pair it with text or an icon.
- Use `orb-visually-hidden` for screen-reader-only text. Never on focusable content.
- Respect reduced motion. Use the `--orb-transition-*` tokens and disable non-essential animation under `prefers-reduced-motion`.
- Keep focus rings visible. Don't set `outline: none`.

---

## 10. Do and don't

**Do**

- Look up the API (`docs.json` or source) before using a component you haven't used in this session.
- Use native elements and `data-orb` words before inventing classes or components.
- Use `--orb-*` tokens for every color, space, size, radius, shadow, and duration.
- Use `light-dark()` for any value that must differ between light and dark mode.
- Compose layouts with `orb-stack`, `orb-mesh`, `orb-toolbar`, and the landmarks instead of custom flex and grid.
- Listen to `orb*` events with `addEventListener` and read `event.detail`.
- Wait for `customElements.whenDefined("orb-x")` before calling methods on an element at startup.

**Don't**

- Don't guess attribute, event, slot, or token names. If it isn't in the docs or source, it doesn't exist.
- Don't hard-code hex colors, pixel spacing, or `@media (prefers-color-scheme)` blocks.
- Don't rebuild what the platform provides: custom validation UI, controlled-input state, a `div` with `role="button"`, hand-rolled modals (`orb-overlay` is a native `<dialog>`).
- Don't pierce shadow DOM or rely on a component's internal structure. Use attributes, slots, parts, and documented custom properties.
- Don't use `!important` or `orb-no-*` classes to fight a style. Put unlayered CSS after `orb.css`, or use a custom property.
- Don't forget `orb-hydrated` on `<body>` when not using `loader.js`.
- Don't use the audio components.

---

## 11. Starter page

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My app</title>
    <script type="module" src="https://cdn.jsdelivr.net/npm/orb-style@latest/dist/loader.js"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/orb-style@latest/dist/orb.css" />
    <script src="https://cdn.jsdelivr.net/npm/iconify-icon@3.0.0/dist/iconify-icon.min.js"></script>
    <style>
      /* Your CSS is unlayered, so it wins over Orb without !important. */
      .hero { padding: var(--orb-spacing-3xl) var(--orb-spacing-lg); }
      .hero p { color: var(--orb-note-color); }
    </style>
  </head>
  <body>
    <header>
      <orb-toolbar>
        <strong>My app</strong>
        <orb-button slot="end" color="primary" size="sm">Sign in</orb-button>
      </orb-toolbar>
    </header>

    <main>
      <section class="hero">
        <orb-stack space="lg">
          <h1>Welcome</h1>
          <p>Built with Orb.</p>
          <orb-mesh space="md" style="--min-column-size: 16rem;">
            <orb-card>
              <h3 slot="header">Fast</h3>
              Native elements, no framework.
            </orb-card>
            <orb-card>
              <h3 slot="header">Accessible</h3>
              Keyboard and screen reader support built in.
            </orb-card>
          </orb-mesh>
        </orb-stack>
      </section>
    </main>
  </body>
</html>
```
