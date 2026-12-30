---
title: "OrbGrid | <orb-grid>"
sidebar_label: "Grid"
wide: true
---

## Examples

::: live-code-demo

```html
<orb-grid name="employees" striped>
  <orb-cell section="head">ID</orb-cell>
  <orb-cell section="head">Name</orb-cell>
  <orb-cell section="head">Department</orb-cell>
  <orb-cell section="head">Position</orb-cell>
  <orb-cell section="head">Salary</orb-cell>
  <orb-cell section="head">Status</orb-cell>

  <orb-cell>001</orb-cell>
  <orb-cell>Alice Johnson</orb-cell>
  <orb-cell>Engineering</orb-cell>
  <orb-cell>Senior Developer</orb-cell>
  <orb-cell>$95,000</orb-cell>
  <orb-cell>Active</orb-cell>
  
  <orb-cell>002</orb-cell>
  <orb-cell>Bob Smith</orb-cell>
  <orb-cell>Marketing</orb-cell>
  <orb-cell>Marketing Manager</orb-cell>
  <orb-cell>$85,000</orb-cell>
  <orb-cell>Active</orb-cell>
</orb-grid>
```

:::

### Spanning

Set `colspan` and `rowspan` on a cell to cover more than one column or row, the same as a table cell. The grid places each cell in the next free slot, skipping slots that a cell above spans into, and lays them out with CSS grid's `grid-column` and `grid-row` spans. A row span stops at the end of its section, so a body cell can't reach into the footer.

::: live-code-demo

```html
<orb-grid>
  <orb-cell section="head">Time</orb-cell>
  <orb-cell section="head">Monday</orb-cell>
  <orb-cell section="head">Tuesday</orb-cell>
  <orb-cell section="head">Wednesday</orb-cell>

  <orb-cell>9:00</orb-cell>
  <orb-cell colspan="3">Standup</orb-cell>

  <orb-cell>10:00</orb-cell>
  <orb-cell rowspan="2">Design review</orb-cell>
  <orb-cell>Code review</orb-cell>
  <orb-cell>1:1s</orb-cell>

  <orb-cell>11:00</orb-cell>
  <orb-cell colspan="2">Lunch and learn</orb-cell>

  <orb-cell>12:00</orb-cell>
  <orb-cell>Demo</orb-cell>
  <orb-cell>Retro</orb-cell>
  <orb-cell>Planning</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- "Standup" covers Monday to Wednesday.
- "Design review" covers the 10:00 and 11:00 rows on Monday, and "Lunch and learn" starts in the Tuesday column beside it.
- Every cell has one border on each side, with no doubled lines around the spanning cells.
- Focus "9:00" and press Right. Focus moves to "Standup", and Right again does nothing.
- From "Standup", press Down. Focus moves to "Design review", the cell below the column you came from. Down again skips its second row and goes to "Demo".
- From "Code review", press Down to "Lunch and learn", then Left. Focus moves to "Design review". Right goes back to "Lunch and learn".

### Header Rows

Without `columns`, the number of columns is the sum of the header cells' column spans, which only works for a single header row. Set `columns` when the header has more than one row.

::: live-code-demo

```html
<orb-grid columns="3">
  <orb-cell section="head" rowspan="2">Name</orb-cell>
  <orb-cell section="head" colspan="2">Contact</orb-cell>
  <orb-cell section="head">Email</orb-cell>
  <orb-cell section="head">Phone</orb-cell>

  <orb-cell>Alice Johnson</orb-cell>
  <orb-cell>alice@example.com</orb-cell>
  <orb-cell>555-0100</orb-cell>

  <orb-cell>Bob Smith</orb-cell>
  <orb-cell>bob@example.com</orb-cell>
  <orb-cell>555-0101</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- "Name" covers both header rows, and "Contact" covers the Email and Phone columns.
- Both header rows are tinted, including the part of "Name" in the second row.

### Selection

Set `selection` to `single` or `multiple`, and the grid adds a first column with a control in every body row: a radio button for `single`, and an `orb-checkbox` for `multiple`. Each control is named from its row's first cell, such as "Select Alice Johnson", so put something that identifies the row there. With `single`, the selected row is also tinted. With `multiple`, the checkboxes show which rows are selected, so rows aren't tinted. `orbSelectionChange` reports each selected row's cells.

With `multiple`, add `select-all` for a checkbox in the header that selects or clears every row. It's checked when every row is selected, and mixed when only some are. The [interactive cells](#interactive-cells) demo uses it. With `server-side`, selecting every row on the page offers every matching row in a [banner](#select-all-matching-rows).

The controls are cells like any other, so the arrow keys reach them, and Space on any cell in the row toggles it too.

::: live-code-demo

```html
<orb-grid id="plan-grid" selection="single">
  <orb-cell section="head">Plan</orb-cell>
  <orb-cell section="head">Seats</orb-cell>
  <orb-cell section="head">Price</orb-cell>

  <orb-cell>Starter</orb-cell>
  <orb-cell>1</orb-cell>
  <orb-cell>$0</orb-cell>

  <orb-cell>Team</orb-cell>
  <orb-cell>10</orb-cell>
  <orb-cell>$40</orb-cell>

  <orb-cell>Business</orb-cell>
  <orb-cell>50</orb-cell>
  <orb-cell>$180</orb-cell>
</orb-grid>
<p id="plan-status" role="status">No plan selected.</p>
```

```javascript
document.querySelector("#plan-grid").addEventListener("orbSelectionChange", (event) => {
  const [row] = event.detail;
  document.querySelector("#plan-status").textContent = row
    ? `Selected: ${row[0].textContent.trim()}`
    : "No plan selected.";
});
```

:::

**Manual test:**
- Each body row has a radio button in a narrow first column. The header has an empty cell above them.
- Click a radio button. It fills, the row is tinted, and the status line names the plan. Clicking another moves the selection to that row.
- Tab into the grid and press Down, then Home. Focus is on the row's radio button. Press Space. The row is selected.
- With a screen reader, each radio button is announced as "Select Starter" and so on, with its checked state.

#### Keyboard Selection

`selection="keyboard"` has no controls. It selects like a file list in Finder or Explorer: rows are tinted when selected, and moving with the keyboard selects. It works well with `navigation="row"`, which focuses whole rows, but it works in cells too.

| Keys | What they do |
| --- | --- |
| Up, Down, Home, End, Page Up, Page Down | Move, and select the row they land on |
| Shift + Up, Down, Home, End, Page Up, Page Down | Select from where the selection started to the row they land on, replacing the rest |
| Ctrl or Cmd + Up, Down | Move without selecting |
| Space | Select only the row with focus |
| Shift + Space | Select the range to the row with focus |
| Ctrl or Cmd + Space | Add the row, or remove it from the selection |
| Ctrl or Cmd + A | Select every row, on every page |
| Letters | Jump to the next row whose name starts with what you typed |

The range starts from where you last selected with a click or Space, or from the row with focus. It follows the order shown, on every page, and skips the children of collapsed rows.

With the pointer:
- Click selects only that row.
- Shift + click selects the range.
- Ctrl or Cmd + click adds or removes that row.
- Ctrl or Cmd + Shift + click adds the range.
- A tap toggles the row, since a touch screen has no modifier keys.
- A press on a row that isn't selected selects it straight away, so with `reorder` a drag moves it, as in Finder. A press on a row that is selected leaves the selection alone until the click narrows it to that row.

A click on a button, link, or other control inside a cell does that control's job instead. Double-clicking a row activates it, the same as Enter, and with `interactive` it opens the row instead. See [Opening Rows](#opening-rows).

`select-all` does nothing with `keyboard`, since there's no header checkbox. Ctrl or Cmd + A covers it.

::: live-code-demo

```html
<orb-grid selection="keyboard" navigation="row" aria-label="Files">
  <orb-cell section="head">Name</orb-cell>
  <orb-cell section="head">Kind</orb-cell>
  <orb-cell section="head" numeric>Size</orb-cell>

  <orb-cell>Budget.xlsx</orb-cell><orb-cell>Spreadsheet</orb-cell><orb-cell>24</orb-cell>
  <orb-cell>Notes.txt</orb-cell><orb-cell>Text</orb-cell><orb-cell>2</orb-cell>
  <orb-cell>Photos</orb-cell><orb-cell>Folder</orb-cell><orb-cell>—</orb-cell>
  <orb-cell>Report.pdf</orb-cell><orb-cell>PDF</orb-cell><orb-cell>340</orb-cell>
  <orb-cell>Sales.csv</orb-cell><orb-cell>Spreadsheet</orb-cell><orb-cell>18</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- Tab into the grid's rows, then press Down a few times. Each row is tinted as focus lands on it, and only one is selected.
- Press Shift + Down twice. The three rows are selected. Press Shift + Up. The last row is no longer selected.
- Press Ctrl or Cmd + Down. Focus moves and the selection stays. Press Ctrl or Cmd + Space. That row is added to the selection, without the rows between.
- Press Ctrl or Cmd + A. Every row is selected. Press B, then N. Focus jumps to "Notes.txt" and selects it.
- Click a row. Only it is selected. Shift + click another. Every row between them is selected. Ctrl or Cmd + click a third. It's added.
- No radio buttons or checkboxes show anywhere.

### Reordering

Add `reorder`, and any body row can be moved. Press and drag anywhere on the row's cells. The row follows the pointer, and the rows around it stay put, so a line shows where it will land. On touch screens, hold the row for a moment first, then drag. A quick swipe still scrolls, and holding the row doesn't open the browser's context menu.

Dragging in a grid taller than `--grid-max-height`, or near the edge of the window, scrolls it as you drag. The grid moves the row's cells in the page, so the markup always matches the order on screen.

With a pointer, everything else in the row keeps working: press a button or link, or the details toggle, to use it instead of dragging.

`orbReorder` fires before each move, with the row's cells, its old and new index among the body rows, and the new parent's and old parent's cells, its index among its siblings, and its depth. The last three only change in a tree grid. Call `preventDefault()` to keep the row where it is. Do that when a framework renders the cells from your data: update the data in the event instead, and let the framework render the new order.

The detail's `rows` lists every moved row's cells, in their new order, and `descendants` lists the rows under them. When one row moves, `rows` is just that row, and the other fields describe it.

#### Moving Several Rows

With `selection="keyboard"`, pressing a selected row while others are selected drags the whole selection, in its order, leaving out any row whose parent is selected too, since it moves inside its parent. The other rows stay in place, dimmed, and the lifted row shows how many rows move. Rows on other pages move too. With `multiple`, a drag moves only the row that was pressed: the checkboxes pick rows for other actions, not for a drag.

The count is the `drag-count` part, so it can be styled. Rows moving with the pressed row have the `drag-group` class, and their cells have the `moving` state.

From the keyboard, Alt + Up and Down, and Alt + Shift + Right and Left, move the selection as one group when its rows are next to each other. When they aren't, or when they have different parents, nothing moves, and a screen reader hears that the rows have to be next to each other. A drag gathers rows that aren't next to each other instead.

Rows only move within the body. A cell's row span doesn't move with its row, so reordering works best in grids without row spans. A sorted grid, or one with a search or filter on, can't be reordered: the order or the rows would be unclear, so clear it first, or the keys and the pointer do nothing and say so.

In a [tree grid](#tree-grids), dragging also moves a row into another row, as its last child, and a row moves with the rows under it. Its top quarter drops it before the row, its bottom quarter after it, and its middle into it.

**Text selection.** While `reorder` is set, a mouse drag moves rows, so text can't be selected in body rows with the mouse. Inputs, textareas, and `contenteditable` content keep their normal selection.

**From the keyboard**, press Alt + Up or Alt + Down on any cell or row to move its row. Focus stays with the row, and a screen reader hears where it moved. Rows report these keys, so there's no handle to look for.

::: live-code-demo

```html
<orb-grid id="task-grid" reorder selection="multiple">
  <orb-cell section="head">Task</orb-cell>
  <orb-cell section="head">Owner</orb-cell>
  <orb-cell section="head">Due</orb-cell>

  <orb-cell>Write the release notes</orb-cell>
  <orb-cell>Alice</orb-cell>
  <orb-cell>Monday</orb-cell>

  <orb-cell>Fix the login bug</orb-cell>
  <orb-cell>Bob</orb-cell>
  <orb-cell>Tuesday</orb-cell>

  <orb-cell>Review the design</orb-cell>
  <orb-cell>Cara</orb-cell>
  <orb-cell>Wednesday</orb-cell>

  <orb-cell>Plan the next sprint</orb-cell>
  <orb-cell>Dan</orb-cell>
  <orb-cell>Friday</orb-cell>
</orb-grid>
<p id="task-status">Drag a row to move it.</p>
```

```javascript
document.querySelector("#task-grid").addEventListener("orbReorder", (event) => {
  const { row, from, to } = event.detail;
  document.querySelector("#task-status").textContent =
    `Moved "${row[0].textContent.trim()}" from row ${from + 1} to row ${to + 1}.`;
});
```

:::

**Manual test:**
- Each body row has a checkbox first, and no handle. The header row has an empty cell above it.
- Press and drag "Write the release notes" from its text, down past "Review the design". The row lifts and follows the pointer, and a line follows between the rows. Release. The row moves there, and the status line reports it.
- Click a row's text without dragging. It's selected, and nothing moves.
- Select two rows, then press and drag one of them. Both move, in their order, and the row being dragged shows a badge with the count. The other dims until the drop.
- Start a drag, then press Escape before releasing. The row goes back, and nothing moves.
- Drag a row toward the bottom of a page taller than the window. The page scrolls as you hold it there.
- Select a row, then move it. It stays selected.
- On any cell in a body row, press Alt + Down. The row moves down one, and focus stays on the same cell. With two rows next to each other selected, Alt + Down moves both, and a screen reader hears how many moved.
- Sort a column, then try Alt + Down. The row doesn't move, and a screen reader hears that it can't while sorted.
- On a touch screen, hold a row until it lifts, then drag. A quick swipe scrolls instead.

### Sorting

Add `sortable` to a header cell, and clicking it, or pressing Enter on it, sorts the body rows by that column: ascending, then descending, then back to the order in the markup. Only one column sorts at a time, and the header shows an arrow for its direction. To start out sorted, set `sort="ascending"` or `sort="descending"` on the header.

Cells sort by their text, with numbers inside the text compared as numbers, so "$9,000" comes before "$85,000". When the text doesn't sort the way it should, such as a date written out in words, set `value` on the cell to what it should sort and filter by.

Sorting only changes the order the rows are shown in. The cells stay in their markup order, so clearing the sort puts the rows back. `orbSortChange` fires before each change, and `preventDefault()` cancels it. Reordering is off while a column is sorted, since the sort decides the order.

::: live-code-demo

```html
<orb-grid>
  <orb-cell section="head" sortable>Name</orb-cell>
  <orb-cell section="head" sortable>Salary</orb-cell>
  <orb-cell section="head" sortable sort="ascending">Started</orb-cell>

  <orb-cell>Alice Johnson</orb-cell>
  <orb-cell>$95,000</orb-cell>
  <orb-cell value="2019-03-04">March 4, 2019</orb-cell>

  <orb-cell>Bob Smith</orb-cell>
  <orb-cell>$85,000</orb-cell>
  <orb-cell value="2021-11-15">November 15, 2021</orb-cell>

  <orb-cell>Cara Diaz</orb-cell>
  <orb-cell>$9,000</orb-cell>
  <orb-cell value="2018-07-30">July 30, 2018</orb-cell>

  <orb-cell>Dan Lee</orb-cell>
  <orb-cell>$120,000</orb-cell>
  <orb-cell value="2021-02-01">February 1, 2021</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- The grid starts sorted by Started, oldest first: Cara, Alice, Dan, Bob. The Started header shows an up arrow.
- Click Salary. The rows sort $9,000, $85,000, $95,000, $120,000. Salary shows an up arrow, and Started goes back to the plain arrows.
- Click Salary again. The order flips, with a down arrow. Click it a third time. The rows go back to Alice, Bob, Cara, Dan.
- Focus a header with the arrow keys and press Enter. It sorts the same as a click.
- With a screen reader, a sorted header is announced as sorted ascending or descending, and each sort is announced.

### Pagination

To split the body rows into pages, add an [`orb-pagination`](../pagination/) with an `id`, and set the grid's `pagination` to that `id`. The grid shows the rows on the pagination's current page, and follows it when the page or `page-size` changes. The header and footer show on every page.

Leave out `total`, and the grid sets it to the number of body rows, and keeps it up to date as rows are added and removed. Leave out `label`, and the grid names it "Pages". Set `total` yourself when the grid only holds one page of a larger set, such as rows loaded from a server for each page.

Sorting sorts every row, not just the current page, and goes back to the first page. Selections are kept across pages. The select all checkbox covers every row that passes the search and filters, on every page: it's checked when all of them are selected, and mixed when some are. With `server-side`, it covers the rows the grid has, which is one page.

::: live-code-demo

```html
<orb-grid pagination="staff-pages" selection="multiple" select-all>
  <orb-cell section="head" sortable>Name</orb-cell>
  <orb-cell section="head" sortable>Department</orb-cell>

  <orb-cell>Alice Johnson</orb-cell><orb-cell>Engineering</orb-cell>
  <orb-cell>Bob Smith</orb-cell><orb-cell>Marketing</orb-cell>
  <orb-cell>Cara Diaz</orb-cell><orb-cell>Sales</orb-cell>
  <orb-cell>Dan Lee</orb-cell><orb-cell>Engineering</orb-cell>
  <orb-cell>Eve Moreno</orb-cell><orb-cell>Support</orb-cell>
  <orb-cell>Frank Okafor</orb-cell><orb-cell>Finance</orb-cell>
  <orb-cell>Grace Park</orb-cell><orb-cell>Engineering</orb-cell>
  <orb-cell>Hiro Tanaka</orb-cell><orb-cell>Design</orb-cell>
</orb-grid>
<div style="display: flex; justify-content: flex-end;">
  <orb-pagination 
    class="orb-margin-sm" 
    id="staff-pages" 
    page-size="3" 
    with-summary
  ></orb-pagination>
</div>
```

:::

**Manual test:**
- The grid shows Alice, Bob, and Cara, and the pagination reads "1–3 of 8" with three pages.
- Click page 2. The grid shows Dan, Eve, and Frank. Page 3 shows Grace and Hiro.
- Focus a cell in the grid and press Page Down. The grid goes to the next page, the pagination follows, and focus moves to the same column in the first row. Page Up goes back.
- On page 3, click Name twice to sort descending. The grid goes back to page 1 and shows Hiro, Grace, and Frank.
- Select a row, go to another page, and come back. It's still selected.
- On page 1, check select all. Every row is selected, on all three pages. Go to page 3: its rows are checked too. Clear it on any page, and every row is cleared.
- On page 2, search for a name that's only on page 1, such as "Alice". Check select all: only the rows that match are selected, so Alice counts and the others don't. Clear the search. The box shows mixed.
- In devtools, remove two cells for a row. The pagination's total drops to 7.

### Searching and Filtering

To search every column, point `searchbox` at the `id` of a search field: an `orb-textbox`, or a plain `input`. The grid shows the body rows that contain every word typed, in any column, ignoring case and accents. With an `orb-textbox`, its `debounce` applies. Set the grid's `search` property to search from code.

To filter a column, set `filter` on its header cell. The header gets a funnel button that opens the filter in a popover. Filters apply as you change them, with text waiting for a short pause in typing:

| `filter` | Popover | Shows rows where the column's cell |
| --- | --- | --- |
| `text` | A text field | Contains the text |
| `number` | Min and Max fields | Is within the range. Either end can be left empty |
| `date` | From and To date fields | Is within the range. Give date cells an ISO date in `value`, such as `value="2021-03-04"` |
| `select` | A checkbox for each value in the column, all checked to start | Has a checked value. Select all checks or clears every value |

Each popover has a Clear button. While a filter hides rows, its funnel is filled in, and screen readers hear "Filtered" on the header. To filter from code, set the header's `filterValue`: a string for `text`, `{ min, max }` for `number` and `date`, and an array of the checked values for `select`.

Cells are compared by their `value` when they have one, and their text otherwise. Numbers in text compare as numbers, so "$95,000" is over a minimum of 90000. A row shows when it matches the search and every filter. Matches are highlighted in the cells, in browsers with the CSS Custom Highlight API.

When nothing matches, a row says "No matching rows". Give an element `slot="empty"` inside the grid to say something else. Each change goes back to the first page, announces how many rows match, and fires `orbFilterChange` with the search, each filtered header and its value, and the number of matches. Selected rows stay selected while they're filtered out.

From the keyboard, press Alt + Down on a header to open its filter. On a header that doesn't sort, Enter opens it too. Tab moves between the filter's controls, and Escape closes it and goes back to the header.

::: live-code-demo

```html
<orb-textbox id="people-search" label="Search people" debounce="200" class="orb-margin-bottom-sm">
  <input type="search" placeholder="Name, department, or city">
</orb-textbox>
<orb-grid id="people-grid" searchbox="people-search" pagination="people-pages">
  <orb-cell section="head" sortable filter="text">Name</orb-cell>
  <orb-cell section="head" sortable filter="select">Department</orb-cell>
  <orb-cell section="head" sortable filter="number">Salary</orb-cell>
  <orb-cell section="head" sortable filter="date">Started</orb-cell>
  <orb-cell section="head" filter="select">City</orb-cell>

  <orb-cell>Alice Johnson</orb-cell><orb-cell>Engineering</orb-cell><orb-cell>$95,000</orb-cell><orb-cell value="2019-03-04">Mar 4, 2019</orb-cell><orb-cell>Seattle</orb-cell>
  <orb-cell>Bob Smith</orb-cell><orb-cell>Marketing</orb-cell><orb-cell>$85,000</orb-cell><orb-cell value="2021-11-15">Nov 15, 2021</orb-cell><orb-cell>Portland</orb-cell>
  <orb-cell>Cara Díaz</orb-cell><orb-cell>Sales</orb-cell><orb-cell>$62,000</orb-cell><orb-cell value="2018-07-30">Jul 30, 2018</orb-cell><orb-cell>Seattle</orb-cell>
  <orb-cell>Dan Lee</orb-cell><orb-cell>Engineering</orb-cell><orb-cell>$120,000</orb-cell><orb-cell value="2021-02-01">Feb 1, 2021</orb-cell><orb-cell>Vancouver</orb-cell>
  <orb-cell>Eve Moreno</orb-cell><orb-cell>Sales</orb-cell><orb-cell>$58,000</orb-cell><orb-cell value="2022-06-13">Jun 13, 2022</orb-cell><orb-cell>Portland</orb-cell>
  <orb-cell>Frank Okafor</orb-cell><orb-cell>Marketing</orb-cell><orb-cell>$77,000</orb-cell><orb-cell value="2020-09-21">Sep 21, 2020</orb-cell><orb-cell>Boise</orb-cell>
  <orb-cell>Grace Park</orb-cell><orb-cell>Engineering</orb-cell><orb-cell>$105,000</orb-cell><orb-cell value="2017-01-09">Jan 9, 2017</orb-cell><orb-cell>Seattle</orb-cell>
  <orb-cell>Hiro Tanaka</orb-cell><orb-cell>Sales</orb-cell><orb-cell>$71,000</orb-cell><orb-cell value="2023-04-03">Apr 3, 2023</orb-cell><orb-cell>Vancouver</orb-cell>

  <p slot="empty">No people match. Try fewer words, or clear a filter.</p>
</orb-grid>
<orb-toolbar class="orb-padding-sm">
  <p id="people-status">Showing everyone.</p>
  <orb-pagination 
    id="people-pages" 
    page-size="5" 
    with-summary 
    slot="end"
  ></orb-pagination>
</orb-toolbar>
```

```javascript
document.querySelector("#people-grid").addEventListener("orbFilterChange", (event) => {
  const { search, filters, matches, total } = event.detail;
  document.querySelector("#people-status").textContent =
    search || filters.length ? `${matches} of ${total} people match.` : "Showing everyone.";
});
```

:::

**Manual test:**
- Type "seattle" in the search. Alice, Cara, and Grace show, "Seattle" is highlighted in each row, and the pagination reads "1–3 of 3".
- Type "seattle eng". Only Alice and Grace show, since every word has to match.
- Search "cara diaz" without the accent. Cara Díaz shows.
- Clear the search. Click the funnel on Department. Every department is checked. Uncheck Engineering and Marketing. Only Cara, Eve, and Hiro show, and the funnel is filled in.
- Click the funnel on Salary, and type 70000 in Min. Only Hiro shows.
- In the Department filter, click Select all, then Clear. Every row shows again, and the funnel is outlined.
- Filter Started from 2020-01-01 to 2021-12-31. Bob, Dan, and Frank show.
- Type "zzz" in the Name filter. The grid shows "No people match. Try fewer words, or clear a filter." under the header.
- Clicking a funnel, or anywhere in its popover, doesn't sort the column. Clicking the header's label still does.
- Focus the Name header and press Alt + Down. The filter opens with focus in its field. Press Escape. It closes, and focus is back on the header. On City, which doesn't sort, Enter opens the filter too.
- With a screen reader, each change is announced, such as "3 of 8 rows match", and a filtered header is described as "Filtered".

### Row Details

To give a body row content it can show and hide, put an [`orb-row-details`](../row-details/) right after the row's cells. The grid adds a column with a toggle button to rows that have details, and shows the details below the row when it's open. The details span every column and lay out however you like, so they can hold anything: text, a form, a chart, or another grid. Set `expanded` on `orb-row-details` to start it open.

`orbRowToggle` fires before the details open or close, with the row's cells, the details, and whether they're opening. Call `preventDefault()` to stop it, or use it to load the content the first time the row opens.

The details follow their row: they sort, page, and move with it. They follow the grid's keyboard rules too: they're one arrow-key stop below their row, and controls inside them are out of the Tab order until you press Enter on the details. With `navigation="row"`, Right opens a row's details and Left closes them.

::: live-code-demo

```html
<orb-grid id="order-grid" selection="multiple">
  <orb-cell section="head">Order</orb-cell>
  <orb-cell section="head">Customer</orb-cell>
  <orb-cell section="head">Total</orb-cell>

  <orb-cell>#1042</orb-cell>
  <orb-cell>Alice Johnson</orb-cell>
  <orb-cell>$120.00</orb-cell>
  <orb-row-details>
    <dl data-orb="mesh">
      <div><dt>Ship to</dt><dd>12 Pine St, Seattle</dd></div>
      <div><dt>Items</dt><dd>2 field guides, 1 feeder</dd></div>
      <div><dt>Status</dt><dd>Shipped May 3</dd></div>
    </dl>
  </orb-row-details>

  <orb-cell>#1043</orb-cell>
  <orb-cell>Bob Smith</orb-cell>
  <orb-cell>$45.50</orb-cell>

  <orb-cell>#1044</orb-cell>
  <orb-cell>Cara Diaz</orb-cell>
  <orb-cell>$310.00</orb-cell>
  <orb-row-details expanded>
    <orb-textbox label="Note for the warehouse">
      <input value="Gift wrap the binoculars">
    </orb-textbox>
  </orb-row-details>
</orb-grid>
<p id="order-status">Open a row to see its details.</p>
```

```javascript
document.querySelector("#order-grid").addEventListener("orbRowToggle", (event) => {
  const { row, expanded } = event.detail;
  document.querySelector("#order-status").textContent =
    `${expanded ? "Opened" : "Closed"} ${row[0].textContent.trim()}.`;
});
```

:::

**Manual test:**
- Orders #1042 and #1044 have a chevron, and #1043 doesn't. #1044 starts open, with its note below it across the whole grid.
- Click #1042's chevron. It turns down, the shipping details open below the row, and the status line reports it. Click it again to close them.
- The details don't line up with the columns. They lay out on their own across the full width.
- Focus #1042's Order cell and press Left. Focus moves to the chevron. Press Space to open the details, then Right and Down. Focus moves to the details.
- On the open note, press Enter. Focus moves into the field. Escape comes back to the details.
- Select #1044. Only the row is selected, not its details.

### Tree Grids

To nest rows, set `depth` on each row's first cell. Top-level rows have a depth of 0, which is the default, so they don't need it. List rows parent first: a row is the child of the closest row above it with a smaller depth. The grid becomes a tree grid, and each parent row's first cell gets a chevron, with every level indented by `--grid-tree-indent`.

Rows start collapsed. Set `expanded` on a row's first cell to start it open. `orbRowExpand` fires before a row expands or collapses, with the row's cells and whether it's expanding. To load a row's children when it first opens, set `expandable` on its first cell, so it has a chevron before it has children, and add the children's cells after the row in the event.

The tree works with the grid's other features:
- Sorting sorts each parent's children, so rows stay under their parents.
- Pagination pages top-level rows, each with its whole subtree.
- Searching and filtering show matching rows, and the rows above them. A row that only shows for a match under it opens while the search is on, without changing its `expanded`. Rows under a matching row show as usual.
- With `selection="multiple"`, a parent's checkbox follows its children. It's checked when all of them are selected, mixed when some are, and clear when none are. Checking or clearing a parent does the same to every row under it, including rows under collapsed rows. Children added under a checked parent, such as ones loaded when it opens, start checked. With `selection="single"`, rows are selected on their own.
- Row details stay with their row, and hide along with it.
- With `reorder`, a row moves with every row under it. Dragging works as in a flat grid, but the row's top quarter drops it before the row at its level, its bottom quarter after it, and its middle drops it *into* the row as its last child, when the row has or can have children. Holding a row's middle opens it if it's closed, so it's easier to drop into. Dragging into a row that it's above, or anywhere under it, does nothing. From the keyboard, Alt + Up and Down swap it with its previous or next sibling, and Alt + Shift + Right moves it under its previous sibling, with Alt + Shift + Left moving it out to just after its parent. Moving is off while sorting or while a search or filter is on.

::: live-code-demo

```html
<orb-textbox id="file-search" label="Search files">
  <input type="search">
</orb-textbox>
<orb-grid id="file-grid" selection="multiple" searchbox="file-search">
  <orb-cell section="head" sortable>Name</orb-cell>
  <orb-cell section="head" sortable>Size</orb-cell>
  <orb-cell section="head">Kind</orb-cell>

  <orb-cell expanded>src</orb-cell>
  <orb-cell value="0">—</orb-cell>
  <orb-cell>Folder</orb-cell>

  <orb-cell depth="1" expanded>components</orb-cell>
  <orb-cell value="0">—</orb-cell>
  <orb-cell>Folder</orb-cell>

  <orb-cell depth="2">grid.tsx</orb-cell>
  <orb-cell value="48">48 KB</orb-cell>
  <orb-cell>TypeScript</orb-cell>

  <orb-cell depth="2">grid.css</orb-cell>
  <orb-cell value="6">6 KB</orb-cell>
  <orb-cell>CSS</orb-cell>

  <orb-cell depth="1">utils</orb-cell>
  <orb-cell value="0">—</orb-cell>
  <orb-cell>Folder</orb-cell>

  <orb-cell depth="2">icons.tsx</orb-cell>
  <orb-cell value="14">14 KB</orb-cell>
  <orb-cell>TypeScript</orb-cell>

  <orb-cell expandable>docs</orb-cell>
  <orb-cell value="0">—</orb-cell>
  <orb-cell>Folder</orb-cell>

  <orb-cell>README.md</orb-cell>
  <orb-cell value="2">2 KB</orb-cell>
  <orb-cell>Markdown</orb-cell>
</orb-grid>
```

```javascript
// "docs" loads its children the first time it opens.
document.querySelector("#file-grid").addEventListener("orbRowExpand", (event) => {
  const [first, , last] = event.detail.row;
  if (!event.detail.expanded || !first.hasAttribute("expandable")) return;
  first.removeAttribute("expandable");
  const files = [["index.md", "3 KB", 3], ["installation.md", "1 KB", 1]];
  const cells = files.flatMap(([name, size, bytes]) => {
    const row = [name, size, "Markdown"].map((text) => {
      const cell = document.createElement("orb-cell");
      cell.textContent = text;
      return cell;
    });
    row[0].setAttribute("depth", "1");
    row[1].setAttribute("value", String(bytes));
    return row;
  });
  last.after(...cells);
});
```

:::

**Manual test:**
- "src" and "components" are open, so their children show, each level indented further. "utils" is closed, with a chevron pointing to the side.
- Click the chevron beside "utils". It opens and shows "icons.tsx". Click it again to close it.
- Click the chevron beside "docs". It loads and shows two files.
- Focus "utils" and press Right. It opens. Press Left. It closes. Press Left again on "icons.tsx" while "utils" is open, and focus moves to "utils".
- Close "src" while focus is on "grid.tsx". Focus moves to "src".
- Sort by Size, descending. Each folder's files sort among themselves, and every file stays under its folder.
- Check "grid.tsx". "components" and "src" show as mixed. Check "grid.css" too. "components" is checked, and "src" is still mixed.
- Check "src". Every row under it is checked, including "icons.tsx" while "utils" is closed. Clear "src", and they all clear.
- Check "docs" before opening it, then open it. Its loaded files start checked.
- Press Space on a mixed row. It and every row under it are checked.
- Close "utils", then search "icons". "src" and "utils" show and open to show "icons.tsx", and the other rows hide. Clear the search, and "utils" is closed again.
- Search "components". The folder shows with its files, since the folder itself matches.
- With a screen reader, each row is announced with its level, its place among its siblings, and whether it's expanded.

With `reorder` too, rows move by pressing and dragging, as in a flat grid, and also into other rows:

::: live-code-demo

```html
<orb-grid id="outline" reorder aria-label="Outline">
  <orb-cell section="head">Section</orb-cell>
  <orb-cell section="head">Words</orb-cell>

  <orb-cell expanded>Introduction</orb-cell>
  <orb-cell numeric>420</orb-cell>

  <orb-cell depth="1">Background</orb-cell>
  <orb-cell numeric>180</orb-cell>

  <orb-cell depth="1">Goals</orb-cell>
  <orb-cell numeric>240</orb-cell>

  <orb-cell expandable>Methods</orb-cell>
  <orb-cell numeric>0</orb-cell>

  <orb-cell>Results</orb-cell>
  <orb-cell numeric>610</orb-cell>
</orb-grid>
<p id="outline-status" role="status">Drag a row to move it.</p>
```

```javascript
document.querySelector("#outline").addEventListener("orbReorder", (event) => {
  const { row, parent, index } = event.detail;
  const name = row[0].textContent.trim();
  document.querySelector("#outline-status").textContent = parent
    ? `Moved "${name}" into "${parent[0].textContent.trim()}", place ${index + 1}.`
    : `Moved "${name}" to the top level, place ${index + 1}.`;
});
```

:::

**Manual test:**
- Drag "Results" to the middle of "Methods". It becomes "Methods"'s only child, indented, and "Methods" opens. The status line says it went into "Methods".
- Drag "Methods" onto "Goals". Nothing happens, since "Methods" can't go inside its own child.
- Drag "Goals" to the very top of the first row. It becomes a top-level row, with "Goals" and its text moving together.
- Focus "Background" and press Alt + Shift + Left. It moves out of "Introduction", just after it.
- Press Alt + Shift + Right on it. It goes back under "Introduction", as its last child, and a screen reader hears its level and place.
- Press Alt + Down on the last row. A screen reader hears "Last row.", and nothing moves.
- Search in another tree that has `reorder`, then try to drag. Nothing moves, and a screen reader hears why.

### Labels

Give a grid a visible name with an `orb-label` whose `for` is the grid's `id`. Screen readers announce the grid with it.

::: live-code-demo

```html
<orb-label for="feeder-grid">Feeder visits this week</orb-label>
<orb-grid id="feeder-grid">
  <orb-cell section="head">Species</orb-cell>
  <orb-cell section="head" numeric>Visits</orb-cell>
  <orb-cell section="head">Seen</orb-cell>

  <orb-cell>American Robin</orb-cell>
  <orb-cell>12</orb-cell>
  <orb-cell>Mornings</orb-cell>

  <orb-cell>Steller's Jay</orb-cell>
  <orb-cell>7</orb-cell>
  <orb-cell>All day</orb-cell>

  <orb-cell section="foot">Total</orb-cell>
  <orb-cell section="foot">19</orb-cell>
  <orb-cell section="foot"></orb-cell>
</orb-grid>
```

:::

**Manual test:**
- With a screen reader, the grid is announced as "Feeder visits this week".
- The Visits column, including the footer, is aligned to the end.

### Borders

::: live-code-demo

```html
<orb-mesh space="lg" style="--min-column-size: 18rem; align-items: start;">
  <orb-grid borders="outer" aria-label="outer">
    <orb-cell section="head">borders="outer"</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
  <orb-grid borders="rows" aria-label="rows">
    <orb-cell section="head">borders="rows"</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
  <orb-grid borders="none" striped aria-label="none striped">
    <orb-cell section="head">borders="none" striped</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
    <orb-cell>Thrush</orb-cell><orb-cell>3</orb-cell>
  </orb-grid>
  <orb-grid separate aria-label="separate">
    <orb-cell section="head">separate</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
  <orb-grid density="compact" aria-label="compact">
    <orb-cell section="head">density="compact"</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
  <orb-grid density="comfortable" aria-label="comfortable">
    <orb-cell section="head">density="comfortable"</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
  <orb-grid selection="multiple" borders="rows" aria-label="rows with selection">
    <orb-cell section="head">rows, with selection</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
  <orb-grid style="--grid-vertical-borders: 0; --grid-border-color: var(--orb-primary-400);" aria-label="custom properties">
    <orb-cell section="head">custom properties</orb-cell>
    <orb-cell section="head">Visits</orb-cell>
    <orb-cell>Robin</orb-cell><orb-cell>12</orb-cell>
    <orb-cell>Jay</orb-cell><orb-cell>7</orb-cell>
  </orb-grid>
</orb-mesh>
```

:::

**Manual test:**
- **outer** has a border around the whole grid and no lines inside.
- **rows** has lines between rows, and above and below the grid, with no vertical lines.
- **none striped** has no lines. Every other body row is tinted.
- **separate** has a small gap between cells, and each cell has its own border with rounded corners.
- **compact** is shorter than the others, and **comfortable** is taller.
- **rows, with selection** has no vertical line beside the checkboxes either.
- **custom properties** has no vertical lines and a primary-colored border.
- No grid has a doubled line anywhere.

### Columns and Text

Set `width` on a header cell to size its column, and `align` or `numeric` to align it. The body and footer cells in the column follow, unless they set their own. With `fixed`, columns without a width share the rest of the space, and `truncate` keeps text on one line.

::: live-code-demo

```html
<orb-grid caps fixed truncate aria-label="Observations">
  <orb-cell section="head" width="xs">ID</orb-cell>
  <orb-cell section="head">Observation</orb-cell>
  <orb-cell section="head" width="sm" align="center">Region</orb-cell>
  <orb-cell section="head" width="sm" numeric>Count</orb-cell>

  <orb-cell>001</orb-cell>
  <orb-cell>A very long note about a Varied Thrush heard calling from deep inside an old-growth stand</orb-cell>
  <orb-cell>Olympic</orb-cell>
  <orb-cell>1,284</orb-cell>

  <orb-cell>002</orb-cell>
  <orb-cell>Short note</orb-cell>
  <orb-cell align="start">Puget Sound</orb-cell>
  <orb-cell>11</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- Header labels are small and uppercase, with extra letter spacing.
- The ID column is narrow, Region and Count are a little wider, and Observation takes the rest.
- The long note ends in an ellipsis on one line, and the grid doesn't get wider.
- "Olympic" is centered under Region, and "Puget Sound" is at the start, since it sets its own alignment.
- The counts are aligned to the end, and their digits line up.

### Rows and Statuses

`row-status` on a row's first cell tints the row, and `status` tints one cell. Don't rely on color alone: say what the status is in the row. `row-header` makes a cell its row's header, and `row-headers` gives row headers the header tint.

::: live-code-demo

```html
<orb-grid hover row-headers striped aria-label="Species status">
  <orb-cell section="head">Species</orb-cell>
  <orb-cell section="head">Status</orb-cell>
  <orb-cell section="head">Notes</orb-cell>

  <orb-cell row-header>American Robin</orb-cell>
  <orb-cell>Normal</orb-cell>
  <orb-cell>Common</orb-cell>

  <orb-cell row-header row-status="success">Bald Eagle</orb-cell>
  <orb-cell>Recovered</orb-cell>
  <orb-cell>Off the endangered list</orb-cell>

  <orb-cell row-header row-status="warning">Pine Siskin</orb-cell>
  <orb-cell>Declining</orb-cell>
  <orb-cell>Watch list</orb-cell>

  <orb-cell row-header row-status="danger">Marbled Murrelet</orb-cell>
  <orb-cell>Endangered</orb-cell>
  <orb-cell>Old growth only</orb-cell>

  <orb-cell row-header>Varied Thrush</orb-cell>
  <orb-cell status="danger">Cell only</orb-cell>
  <orb-cell>Only the status cell is tinted</orb-cell>

  <orb-cell row-header>Barn Owl</orb-cell>
  <orb-cell>Normal</orb-cell>
  <orb-cell>Roosts in barns</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- The species names are semi-bold, with the header tint over each row's own tint.
- Every other body row is striped. Stripes count every row, so the status rows show their status tint instead, and the owl row is striped.
- The eagle, siskin, and murrelet rows are tinted green, yellow, and red, and hovering them doesn't change their tint.
- Move the pointer over the plain rows. Each one tints as the pointer passes.
- Only "Cell only" is tinted red in its row.
- With a screen reader, the species name is read as the row's header when moving across the row.

### Scrolling Headers and Columns

`sticky-header` keeps the header rows at the top, and `sticky-column` keeps the first column at the start, along with the selection, details, and drag handle columns. The grid is its own scroll box, so a sticky header needs `--grid-max-height`. Use `--grid-min-width` to make the content wider than the grid. Sticky cells are opaque, so if the grid isn't on the page's background, set `--grid-background` to the color behind it. `--grid-max-width` caps the grid's width, with the content scrolling inside it, and `--grid-min-width` sets how wide the scrolling content is, not how wide the grid is.

::: live-code-demo

```html
<orb-grid sticky-header sticky-column striped selection="multiple" aria-label="Sighting log" style="--grid-max-width: 32rem; --grid-max-height: 14rem; --grid-min-width: 48rem;">
  <orb-cell section="head">Species</orb-cell>
  <orb-cell section="head">Region</orb-cell>
  <orb-cell section="head">Month</orb-cell>
  <orb-cell section="head">Habitat</orb-cell>
  <orb-cell section="head">Notes</orb-cell>

  <orb-cell>American Robin</orb-cell><orb-cell>Puget Sound</orb-cell><orb-cell>March</orb-cell><orb-cell>Lawns</orb-cell><orb-cell>First singing males</orb-cell>
  <orb-cell>Steller's Jay</orb-cell><orb-cell>Olympic</orb-cell><orb-cell>April</orb-cell><orb-cell>Conifers</orb-cell><orb-cell>Raiding feeders</orb-cell>
  <orb-cell>Varied Thrush</orb-cell><orb-cell>Cascades</orb-cell><orb-cell>May</orb-cell><orb-cell>Old growth</orb-cell><orb-cell>Heard, not seen</orb-cell>
  <orb-cell>Bald Eagle</orb-cell><orb-cell>San Juans</orb-cell><orb-cell>June</orb-cell><orb-cell>Shoreline</orb-cell><orb-cell>Nesting pair</orb-cell>
  <orb-cell>Pine Siskin</orb-cell><orb-cell>Columbia Basin</orb-cell><orb-cell>July</orb-cell><orb-cell>Mixed woods</orb-cell><orb-cell>Large flock</orb-cell>
  <orb-cell>Barn Owl</orb-cell><orb-cell>Willamette</orb-cell><orb-cell>August</orb-cell><orb-cell>Farmland</orb-cell><orb-cell>Roosting in a barn</orb-cell>
  <orb-cell>Great Blue Heron</orb-cell><orb-cell>Puget Sound</orb-cell><orb-cell>September</orb-cell><orb-cell>Tideflats</orb-cell><orb-cell>Fishing at low tide</orb-cell>
  <orb-cell>Black-capped Chickadee</orb-cell><orb-cell>Cascades</orb-cell><orb-cell>October</orb-cell><orb-cell>Mixed woods</orb-cell><orb-cell>Mixed flock</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- Scroll down inside the grid. The header row stays at the top, and the rows scroll under it without showing through.
- Scroll sideways. The checkboxes and the Species column stay at the start, and the other columns scroll under them.
- Scroll both ways. The header's first cells stay put, above everything else.
- The lines under the header and beside the Species column stay visible while scrolling.
- Striped rows stay striped in the sticky columns.
- Press Down and Right with the keyboard. The focused cell scrolls into view, and isn't hidden under the sticky header or column.

### Scrolling With the Page

When the grid is the page's main content, set `document-scroll` and the page scrolls instead of the grid. With `sticky-header`, the header rows stick below the page's header and subheader. Columns that don't fit make the page scroll sideways, and the header, subheader, and footer stay on screen. A sidebar scrolls away sideways. Rows keep their own height while there are too few to fill the page, such as while they load. The [server-side demo](/demos/products/) is laid out this way.

```html
<body>
  <header>…</header>
  <orb-grid document-scroll sticky-header data-landmark="main" aria-label="Products">…</orb-grid>
  <footer>…</footer>
</body>
```

The page's part of this comes from `orb.css`, and expects its [landmarks](/css-utilities/). `--grid-max-width` and `--grid-max-height` don't apply.

**Manual test:**
- Scroll down the page. The header rows stay below the page's header.
- Narrow the window until the columns don't fit, and scroll sideways. The page's header and footer stay put.
- Press Down with the keyboard. The focused cell isn't hidden under the header rows or the footer.

### Cards on Small Screens

With `layout="auto"`, the grid shows each row as a card while it's narrower than `card-breakpoint`, which is 640 pixels by default. Each cell is on its own line, with its column's name at the start and its content at the end. A row's drag handle and details toggle go on the card's first line. The header cells become a row of chips above the cards. `layout="cards"` always shows cards, and `layout="table"`, the default, never does.

The breakpoint is the grid's own width, not the window's, so a grid in a narrow column switches too. Set `card-breakpoint` to a number of pixels, or `sm`, `md`, `lg`, or `xl`.

The grid always fills its container, and its content never makes the container wider. A wide table scrolls sideways inside the grid, so the page never scrolls sideways for it, and the grid switches to cards on the actual space it has. One thing to know: a grid in a container that sizes to its content, such as an `inline-block`, a `fit-content` box, or a grid item with auto margins, doesn't grow the container, so give the grid or the container a width.

Only the look changes. Screen readers hear the same grid, with the same rows, cells, and column headers, and the arrow keys move the same way: Left and Right between the cells of a row, and Up and Down between rows. The column names in the cards are hidden from screen readers, which already hear the column headers.

In cards:
- Nothing sticks, and column widths and alignment don't apply. Content lines up at the end of each line.
- A cell that spans columns is one line. A cell that spans rows only shows in its first row's card.
- Tree cards are indented by their level. Open details show in a card joined to their row's card.
- The footer is a card of its own at the end.
- A chip has no sort arrow or funnel button. Tapping it, or pressing Enter or Alt + Down on it, opens a bottom sheet with a **Sort** control for a `sortable` header (None, plus "A to Z" and "Z to A", or "Low to high" and "High to low" for numbers, or "Oldest first" and "Newest first" for dates), the header's **filter** when it has one, and **Clear** and **Done** buttons. Screen readers announce the same sort state, and `orbSortChange` still fires before a sort changes, so `preventDefault()` still keeps it.
- A chip with neither a sort nor a filter is hidden, but stays a column header for screen readers.
- There are no selection controls. Tapping a card selects it, and with `selection="multiple"`, tapping it again clears it. A press on a button, link, or other control inside a cell does that control's job instead. With `select-all` and `selection="multiple"`, a button at the end of the header row's chips selects every row, or clears the selection, and it reads "Select all" or "Clear selection".
- Space still selects the focused row, so the keyboard works the same way.
- The grid sets the `cards` state, and each body and footer cell the `card` state, for styling. `--grid-card-gap` and `--grid-card-radius` set the space between cards and their corners, and `--grid-selected-border-color` outlines a selected card.

This demo sets `card-breakpoint="480"`, since the docs column is narrow. Drag the corner of the box to make it narrower than 480 pixels.

::: live-code-demo

```html
<div style="resize: horizontal; overflow: auto; max-width: 100%; width: 48rem; min-width: 16rem; padding-block-end: var(--orb-spacing-sm);">
  <orb-grid layout="auto" card-breakpoint="480" selection="multiple" select-all aria-label="Team">
    <orb-cell section="head" sortable>Name</orb-cell>
    <orb-cell section="head" sortable filter="select">Role</orb-cell>
    <orb-cell section="head" filter="select">Status</orb-cell>
    <orb-cell section="head" sortable numeric>Projects</orb-cell>

    <orb-cell row-header>Choi Seo-ah</orb-cell><orb-cell>Designer</orb-cell><orb-cell>Active</orb-cell><orb-cell>4</orb-cell>
    <orb-cell row-header>Marcus Webb</orb-cell><orb-cell>Engineer</orb-cell><orb-cell>On leave</orb-cell><orb-cell>2</orb-cell>
    <orb-cell row-header row-status="warning">Priya Nair</orb-cell><orb-cell>Product</orb-cell><orb-cell>Review</orb-cell><orb-cell>6</orb-cell>
    <orb-cell row-header>Diego Álvarez</orb-cell><orb-cell>Engineer</orb-cell><orb-cell>Active</orb-cell><orb-cell>3</orb-cell>

    <orb-cell section="foot">Total</orb-cell><orb-cell section="foot"></orb-cell><orb-cell section="foot"></orb-cell><orb-cell section="foot">15</orb-cell>
  </orb-grid>
</div>
```

:::

**Manual test:**
- At full width, the grid is a table. Drag the box narrower than 480 pixels. Each row becomes a card, with "NAME", "ROLE", "STATUS", and "PROJECTS" at the start of each line, and the values at the end.
- The headers are chips above the cards, with a "Select all" button at the end of the row. Tap "Name". A sheet slides up from the bottom with Sort set to None.
- Choose "Z to A". The cards sort by name, and the "Name" chip shows a down arrow. Tap "Role". Choose "Designer" and "Engineer" to clear the other roles. Its cards hide, and the sheet's Done button closes it. Open the Role sheet again and tap "Clear". Every card comes back.
- Press Escape while a sheet is open. It closes, and focus goes back to the chip that opened it.
- Tap a card. It's tinted and outlined as selected. Tap it again. It isn't. Tap "Select all". Every card is selected, and the button reads "Clear selection".
- A button or link in a card selects nothing when it's pressed, so its own action runs.
- Priya's card is tinted for its warning status. The footer is a card at the end.
- Focus a cell and press Right. Focus moves to the next cell in the card, which is the line below. Press Down. Focus moves to the same column in the next card.
- Drag the box wider again. The table comes back.

### Controlling the Grid from Code

Methods change the grid the same way the user can. Pass a row as its cells, such as the `row` in an event's detail, or as any one of its cells.

| Method | What it does |
| --- | --- |
| `selectRows(rows, selected = true)` | Selects or deselects rows. In a tree with `selection="multiple"`, rows under each row go with it |
| `selectAllRows()` | Selects every row that passes the search and filters, on every page. Only with `selection="multiple"` |
| `clearSelection()` | Deselects every row |
| `getSelectedRows()` | The selected rows, each as its cells, including rows on other pages |
| `revealRow(row, { focus })` | Expands the rows above it, turns to its page, and scrolls it into view. With `focus`, focus moves to it. Resolves to false when the search or filters hide it |
| `clearFilters()` | Clears the search, the bound search field, and every header filter |
| `resetView()` | Clears the search, filters, and sort, and goes back to the first page |
| `expandAll()`, `collapseAll()` | Expands or collapses every tree row, on every page |

The selection methods emit `orbSelectionChange`, and `clearFilters()` emits `orbFilterChange`. `expandAll()` and `collapseAll()` don't emit `orbRowExpand`, the same as setting `expanded` in the markup, so rows that load their children when they open stay collapsed.

::: live-code-demo

```html
<orb-textbox id="code-search" label="Search birds">
  <input type="search">
</orb-textbox>
<orb-grid id="code-grid" selection="multiple" searchbox="code-search" pagination="code-pages" aria-label="Birds">
  <orb-cell section="head" sortable>Name</orb-cell>
  <orb-cell section="head" filter="select">Region</orb-cell>

  <orb-cell>Thrushes</orb-cell><orb-cell>Everywhere</orb-cell>
  <orb-cell depth="1">American Robin</orb-cell><orb-cell>Puget Sound</orb-cell>
  <orb-cell depth="1">Varied Thrush</orb-cell><orb-cell>Cascades</orb-cell>

  <orb-cell>Corvids</orb-cell><orb-cell>Everywhere</orb-cell>
  <orb-cell depth="1">Steller's Jay</orb-cell><orb-cell>Olympic</orb-cell>
  <orb-cell depth="1">Common Raven</orb-cell><orb-cell>Cascades</orb-cell>

  <orb-cell>Raptors</orb-cell><orb-cell>Everywhere</orb-cell>
  <orb-cell depth="1">Bald Eagle</orb-cell><orb-cell>San Juans</orb-cell>
  <orb-cell depth="1">Barn Owl</orb-cell><orb-cell>Willamette</orb-cell>
</orb-grid>
<orb-mesh class="orb-margin-vertical" space="md">
  <orb-button id="code-expand" size="sm" fill="outline">Expand all</orb-button>
  <orb-button id="code-collapse" size="sm" fill="outline">Collapse all</orb-button>
  <orb-button id="code-select" size="sm" fill="outline">Select all</orb-button>
  <orb-button id="code-clear" size="sm" fill="outline">Clear selection</orb-button>
  <orb-button id="code-reveal" size="sm" fill="outline">Show the owl</orb-button>
  <orb-button id="code-reset" size="sm" fill="outline">Reset</orb-button>
</orb-mesh>
<orb-pagination id="code-pages" page-size="2"></orb-pagination>
<p id="code-status" role="status">No birds selected.</p>
```

```javascript
const grid = document.querySelector("#code-grid");
const status = document.querySelector("#code-status");
const owl = [...grid.querySelectorAll("orb-cell")].find((cell) => cell.textContent === "Barn Owl");

document.querySelector("#code-expand").addEventListener("click", () => grid.expandAll());
document.querySelector("#code-collapse").addEventListener("click", () => grid.collapseAll());
document.querySelector("#code-select").addEventListener("click", () => grid.selectAllRows());
document.querySelector("#code-clear").addEventListener("click", () => grid.clearSelection());
document.querySelector("#code-reset").addEventListener("click", () => grid.resetView());
document.querySelector("#code-reveal").addEventListener("click", async () => {
  const shown = await grid.revealRow(owl, { focus: true });
  if (!shown) status.textContent = "The search or filters hide the owl.";
});

grid.addEventListener("orbSelectionChange", async () => {
  const rows = await grid.getSelectedRows();
  const names = rows.map((cells) => cells[0].textContent.trim());
  status.textContent = names.length ? `Selected: ${names.join(", ")}` : "No birds selected.";
});
```

:::

**Manual test:**
- Click Expand all. Every group opens, on both pages. Collapse all closes them.
- Expand all, focus "Steller's Jay", then click Collapse all. Focus moves to "Corvids".
- Click Show the owl. The grid turns to page 2, Raptors opens, and focus moves to "Barn Owl".
- Click Select all. Every bird is selected, on both pages, and the status lists them. Clear selection deselects them.
- Search "jay", then click Select all. Only Steller's Jay is selected, and Corvids shows as mixed.
- With "jay" still in the search, click Show the owl. The status says the search hides it.
- Sort by Name, filter Region, and type a search. Click Reset. The search field is empty, the filter is cleared, the sort is off, and the grid is on page 1. Expanded groups stay expanded.

### Styling with Custom States

The grid and its cells expose what they work out at runtime as [custom states](https://developer.mozilla.org/en-US/docs/Web/CSS/:state), so page CSS can style them with `:state()`, and other elements can react with `:has()`. The grid's states are listed under [Custom States](#custom-states) below, and the cells' states on the [`orb-cell`](../grid-cell/#custom-states) page.

States are only for styling. Screen readers still hear the same things through ARIA, so don't use a state to show something that isn't also announced.

::: live-code-demo

```html
<style>
  /* Selected rows aren't tinted with multiple selection, so this opts in */
  #state-grid orb-cell:state(selected) {
    background-color: var(--grid-selected-background);
  }

  /* Marks the cell focus comes back to, while focus is outside the grid */
  #state-grid:not(:focus-within) orb-cell:state(current) {
    box-shadow: inset 0 -2px var(--orb-primary-400);
  }

  /* Headers with an active filter */
  #state-grid orb-cell:state(filtered) {
    color: light-dark(var(--orb-primary-600), var(--orb-primary-300));
  }

  /* The bulk actions and clear button only show when they apply */
  #state-tools .bulk,
  #state-tools .clear {
    display: none;
  }
  #state-tools:has(~ #state-grid:state(has-selection)) .bulk,
  #state-tools:has(~ #state-grid:state(filtering)) .clear {
    display: inline-flex;
  }
</style>
<orb-toolbar id="state-tools" class="orb-padding-sm">
  <orb-textbox id="state-search" label="Search">
    <input type="search">
  </orb-textbox>
  <orb-button class="clear" size="sm" fill="outline" onclick="document.querySelector('#state-grid').clearFilters()">Clear filters</orb-button>
  <orb-button class="bulk" size="sm" fill="outline" color="danger" slot="end">Archive selected</orb-button>
</orb-toolbar>
<orb-grid id="state-grid" selection="multiple" searchbox="state-search" aria-label="Birds">
  <orb-cell section="head">Species</orb-cell>
  <orb-cell section="head" filter="select">Region</orb-cell>

  <orb-cell>American Robin</orb-cell><orb-cell>Puget Sound</orb-cell>
  <orb-cell>Steller's Jay</orb-cell><orb-cell>Olympic</orb-cell>
  <orb-cell>Varied Thrush</orb-cell><orb-cell>Cascades</orb-cell>
  <orb-cell>Bald Eagle</orb-cell><orb-cell>San Juans</orb-cell>
</orb-grid>
```

:::

**Manual test:**
- Check a row. Its cells are tinted, and "Archive selected" shows. Uncheck it, and the button hides.
- Type in the search. "Clear filters" shows. Click it. The search field empties, and the button hides.
- Uncheck a value in the Region filter. The Region header turns the primary color, and "Clear filters" shows.
- Focus a cell, then click outside the grid. The cell keeps a line along its bottom. Tab back in, and the line goes away while the focus ring shows.

### Printing and Exporting

`print()` opens the browser's print dialog with the grid as a native table, so it can be printed or saved as a PDF. `toTable()` gives the same `<table>` to use yourself, and `toCSV()` gives the grid as CSV text.

Each one takes the rows in the order shown. By default, that's every row that passes the search and filters, on every page, or only the selected rows when any are selected. Pass `{ rows }` to choose: `"view"`, `"page"`, `"all"`, or `"selected"`. In a tree grid, the children of open rows are included, and open row details. Pass `{ expand: "all" }` to include every row and all details.

The table holds each cell's content as text. Form fields give their value, and buttons are left out. The grid's settings become [`data-orb` words](/css-utilities/tables/), and the grid's label becomes the caption, and the title of a saved PDF. The selection, details, and drag handle columns are left out. When printing, the grid's colors and custom properties carry over, and `truncate` is left off so no text is cut off.

In CSV, each cell gives its `value` when it has one, and its text otherwise. Text that a spreadsheet would run as a formula, such as `=SUM(A1)`, starts with an apostrophe.

::: live-code-demo

```html
<orb-label for="export-grid">Sightings</orb-label>
<orb-grid id="export-grid" pagination="export-pages" selection="multiple" striped>
  <orb-cell section="head" sortable>Species</orb-cell>
  <orb-cell section="head" sortable>Region</orb-cell>
  <orb-cell section="head" sortable numeric>Count</orb-cell>
  <orb-cell section="head">Seen</orb-cell>

  <orb-cell>American Robin</orb-cell><orb-cell>Puget Sound</orb-cell><orb-cell>12</orb-cell><orb-cell value="2025-03-02">March 2</orb-cell>
  <orb-cell>Steller's Jay</orb-cell><orb-cell>Olympic</orb-cell><orb-cell>7</orb-cell><orb-cell value="2025-04-11">April 11</orb-cell>
  <orb-cell>Varied Thrush</orb-cell><orb-cell>Cascades</orb-cell><orb-cell>3</orb-cell><orb-cell value="2025-05-20">May 20</orb-cell>
  <orb-cell row-status="success">Bald Eagle</orb-cell><orb-cell>San Juans</orb-cell><orb-cell>2</orb-cell><orb-cell value="2025-06-08">June 8</orb-cell>
  <orb-cell>Pine Siskin</orb-cell><orb-cell>Columbia Basin</orb-cell><orb-cell>40</orb-cell><orb-cell value="2025-07-15">July 15</orb-cell>
  <orb-cell>Barn Owl</orb-cell><orb-cell>Willamette</orb-cell><orb-cell>1</orb-cell><orb-cell value="2025-08-30">August 30</orb-cell>

  <orb-cell section="foot">Total</orb-cell><orb-cell section="foot"></orb-cell><orb-cell section="foot">65</orb-cell><orb-cell section="foot"></orb-cell>
</orb-grid>
<orb-toolbar class="orb-padding-sm">
  <orb-button id="export-print" size="sm" fill="outline">Print</orb-button>
  <orb-button id="export-csv" size="sm" fill="outline">Download CSV</orb-button>
  <orb-pagination id="export-pages" page-size="3" with-summary slot="end"></orb-pagination>
</orb-toolbar>
```

```javascript
const grid = document.querySelector("#export-grid");

document.querySelector("#export-print").addEventListener("click", () => grid.print());

document.querySelector("#export-csv").addEventListener("click", async () => {
  const csv = await grid.toCSV();
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "sightings.csv" });
  link.click();
  URL.revokeObjectURL(url);
});
```

:::

**Manual test:**
- Click Print. The print dialog opens with a table titled "Sightings" that has all six rows, not only the three on this page, and the footer.
- The printed table is striped, its header is tinted, the Count column is aligned to the end, and the eagle row is tinted green. There are no checkboxes.
- Save it as a PDF. The suggested file name is "Sightings".
- Sort by Count, then print. The rows are in the sorted order.
- Select two rows, then print. Only those two rows are in the table.
- Click Download CSV. The file has a header row, every body row, and the footer. The Seen column has the ISO dates from `value`.
- Close the print dialog. Focus goes back to the page, and no empty frame is left in it.

### Forms

The grid is a form control. Give it a `name`, and it submits its rows with the form: the rows that pass the search and filters, in the order shown, on every page. With `selection`, it submits the selected rows instead, in the order shown.

Each cell is its own entry, named with the grid's name, the row's index from 0, and its column's key, such as `team[0][Name]`. Most server frameworks read names like these as a list of objects. A column's key is its header's `name`, or the header's text when it has none. A cell's value is its `value`, or its text. A grid without a `name` doesn't submit anything, the same as a native field.

Resetting the form clears the selection. A `server-side` grid doesn't submit anything, since it only has one page of rows.

::: live-code-demo

```html
<form id="team-form">
  <orb-grid name="team" selection="multiple" select-all aria-label="Team">
    <orb-cell section="head" name="id" numeric>ID</orb-cell>
    <orb-cell section="head">Name</orb-cell>
    <orb-cell section="head" name="salary" numeric sortable>Salary</orb-cell>

    <orb-cell>1</orb-cell><orb-cell>Alice Johnson</orb-cell><orb-cell value="95000">$95,000</orb-cell>
    <orb-cell>2</orb-cell><orb-cell>Bob Smith</orb-cell><orb-cell value="85000">$85,000</orb-cell>
    <orb-cell>3</orb-cell><orb-cell>Cara Diaz</orb-cell><orb-cell value="105000">$105,000</orb-cell>
  </orb-grid>
  <orb-toolbar class="orb-padding-sm">
    <orb-button type="submit" size="sm">Submit</orb-button>
    <orb-button type="reset" size="sm" fill="outline">Reset</orb-button>
  </orb-toolbar>
</form>
<pre id="team-output" aria-live="polite">Select rows, then submit.</pre>
```

```javascript
document.querySelector("#team-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const entries = [...new FormData(event.target)].map(([name, value]) => `${name} = ${value}`);
  document.querySelector("#team-output").textContent = entries.join("\n") || "Nothing selected.";
});
```

:::

**Manual test:**
- Select Bob and Cara, then submit. The output lists `team[0][id] = 2` through `team[1][salary] = 105000`, with the salaries from `value`.
- Sort by Salary, descending, then submit. Cara comes first.
- Click Reset. The checkboxes clear. Submit again. The output says nothing is selected.

### Server-Side Data

For more rows than the browser should hold, set `server-side`, and let your server sort, search, filter, and page. The grid keeps working the same for the user: headers still sort, the search field and filters still take input, and the pagination still turns pages. But the grid shows the body cells it has, in the order they're in, and leaves the rest to you.

[See it with 100,000 rows](/demos/products/). The demo uses DuckDB in the browser as its server.

`orbQueryChange` fires after any of them change, with the whole query: the sorting header and its column, the search, the active filters, and the page and page size. Fetch the rows for it, and replace the body cells. `getQuery()` gives the same query, for the first load.

```javascript
grid.addEventListener("orbQueryChange", async (event) => {
  const { sort, search, filters, page, pageSize } = event.detail;
  grid.busy = true;
  const { rows, total } = await fetchRows({ sort, search, filters, page, pageSize });
  grid.querySelectorAll(':scope > orb-cell:not([section="head"], [section="foot"])').forEach((cell) => cell.remove());
  grid.append(...rowsToCells(rows));
  pagination.total = total;
  grid.busy = false;
});
```

The cancelable events still work, so `orbSortChange`, `orbRowExpand`, and the pagination's `orbBeforePageChange` can stop a change before it happens. A sort, search, or filter change goes back to page 1.

With `server-side`:
- Set the pagination's `total` to the number of matching rows. The grid uses it to tell screen readers where each row is among them all.
- Set `filterOptions` on each `select` filter's header, since the grid only has one page of values.
- Set `busy` while rows load. It sets `aria-busy` and the `busy` state, and you style the state.
- `orbFilterChange` has no `matches` or `total`, and the grid doesn't announce them. Announce the number of results yourself, such as in a `role="status"` element.
- After Page Up or Page Down, focus moves to the new page's first row once its cells are in.
- Selection, `selectAllRows()`, `revealRow()`, and tree rows only cover the rows the grid has. Selections don't carry across pages, unless [`allMatchingSelected`](#select-all-matching-rows) is on.
- `print()`, `toTable()`, and `toCSV()` aren't available, since the grid doesn't have every row. Export on the server.
- `orbReorder` reports indexes among the rows the grid has. Add the page's offset for an index among all rows.

When the cell that has focus is removed, such as when the rows are replaced, focus moves to the cell in its place, or the nearest one. That's true without `server-side` too.

**Manual test** (on the demo page):
- The grid fills with the first 25 of 100,000 products, and the status says how many there are.
- Sort by Price. The rows are the cheapest of all 100,000, not of the 25 that were showing. The pagination goes back to page 1.
- Search "wireless lamp". The status counts the matches, and the pagination shows their pages.
- Filter Brand to two brands, and Price to a range. The rows only include those.
- Turn to the last page. Its rows are the last of the sorted results.
- Focus a cell, then press Page Down. Focus moves to the same column in the new page's first row, and stays in the grid.
- While a query runs, the grid dims. With a screen reader, the grid is announced as busy.
- With a screen reader, a row on page 3 is announced as row 52 or so, out of the total.

#### Select All Matching Rows

Selecting every row the page shows is only part of a large result. With `server-side`, a pagination whose `total` is set, and rows that can be selected all at once (`selection="multiple"` with `select-all`, or `selection="keyboard"`), selecting every row the grid has shows a banner under the header:

> All 25 rows on this page are selected. **Select all 1,284 rows**

Pressing the button turns on `allMatchingSelected`, and fires `orbSelectAllMatching` with `selected`, the `total`, and the `query`. From then on, every page's rows are selected as they arrive, the header's select all stays checked, and the banner reports instead: "All 1,284 rows are selected." Pressing **Clear selection** turns it off, and clears the selection.

The grid still can't select rows it doesn't have, so act on the query, not on `getSelectedRows()`. `getSelectedRows()` returns only the rows the grid has, on every page it has seen.

```javascript
const grid = document.querySelector("#products-grid");

grid.addEventListener("orbSelectAllMatching", async (event) => {
  if (!event.detail.selected) return;
  const { sort, search, filters } = event.detail.query;
  // For example, archive every matching row on the server
  await archiveMatching({ sort, search, filters });
});
```

It turns off when you clear the selection, uncheck the header's select all, deselect any row, change the search, filters, or sort, or set the prop to `false`. With `selection="keyboard"`, pressing Ctrl or Cmd + A again, once every row the grid has is selected, turns it on. Call `preventDefault()` on `orbSelectAllMatching` to keep it from turning on, such as to ask first or to apply a limit.

From the keyboard, Down from the header reaches the banner's button, and Space or Enter presses it. The banner is the `matching-row`, `matching-cell`, and `matching-button` parts.

**Manual test** (with a fake server that reports 100 rows and sends 3):
- Check the header's select all. A banner appears under the header, saying all 3 rows on the page are selected, with a button to select all 100.
- Press the button. The banner says all 100 rows are selected, and the page's console logs one `orbSelectAllMatching` with `selected: true` and `total: 100`.
- Turn the page, and let the server send other rows. They're selected, and the header's select all stays checked.
- Uncheck one row. The banner disappears, `orbSelectAllMatching` fires with `selected: false`, and the other rows stay selected.
- Focus a header cell, press Down. The banner's button takes the focus ring, and Space presses it.

### Keyboard

The grid is a single Tab stop. Once it has focus, the keys move around inside it.

| Key | Action |
| --- | --- |
| Arrows | Move by cell, or by row when `navigation="row"` |
| Home / End | First or last cell in the row. With `navigation="row"`, the first or last row |
| Ctrl + Home / End | First or last cell in the grid |
| Space | Toggle selection of the focused row, when `selection` is set. On a radio button, select its row |
| Enter | Activate, then enter the cell's content. On a sortable header, sort. With `interactive`, open the row (see [Opening Rows](#opening-rows)) |
| F2 | Enter the cell's content, even with `interactive` |
| Alt + Down, on a header with `filter` | Open the header's filter. On a header that doesn't sort, Enter does too |
| Page Up / Page Down | With `pagination`, the previous or next page. Otherwise, move about one screen of rows |
| Alt + Up / Down | Move the focused row, when `reorder` is set. With several rows selected next to each other, move them together. In a tree grid, among its siblings |
| Alt + Shift + Right | In a tree grid, move the focused row under its previous sibling |
| Alt + Shift + Left | In a tree grid, move the focused row out, to just after its parent |
| Right / Left, with `navigation="row"` | Open or close the focused row's details. Left on open details goes back to their row |
| Right, in a tree grid | On a collapsed row, expand it. With `navigation="row"`, on an expanded row, move to its first child |
| Left, in a tree grid | On an expanded row, collapse it. On a collapsed row or a leaf, move to its parent |
| Escape | Leave the cell's content |

A cell that spans several columns or rows is one stop for the arrow keys. Moving out of it continues from the row or column you entered it from.

Links, buttons, and fields inside a cell aren't in the Tab order, so Tab leaves the grid instead of stopping on every control. Press Enter on a cell to fire `orbActivate` and move focus to the first control inside it. Tab then moves between the controls in that cell, and Escape goes back to the cell. Clicking a control also enters its cell. Call `preventDefault()` on `orbActivate` to handle Enter yourself and keep focus on the cell. With `interactive`, Enter opens the row with `orbRowOpen` instead, and F2 still enters the cell's content.

### Interactive Cells

This grid uses `selection="multiple"`, so each body row has a checkbox in the first column.

::: live-code-demo

```html
<orb-grid id="team-grid" selection="multiple" select-all>
  <orb-cell section="head">Name</orb-cell>
  <orb-cell section="head">Profile</orb-cell>
  <orb-cell section="head">Role</orb-cell>
  <orb-cell section="head">Notes</orb-cell>
  <orb-cell section="head">Actions</orb-cell>

  <orb-cell>Alice Johnson</orb-cell>
  <orb-cell><a href="#alice">View profile</a></orb-cell>
  <orb-cell>
    <select aria-label="Role for Alice Johnson">
      <option>Developer</option>
      <option selected>Lead</option>
      <option>Manager</option>
    </select>
  </orb-cell>
  <orb-cell><input aria-label="Notes for Alice Johnson" value="Owns the release"></orb-cell>
  <orb-cell>
    <orb-button size="sm" fill="outline">Edit</orb-button>
    <orb-button size="sm" fill="outline" color="danger">Remove</orb-button>
  </orb-cell>

  <orb-cell>Bob Smith</orb-cell>
  <orb-cell><a href="#bob">View profile</a></orb-cell>
  <orb-cell>
    <select aria-label="Role for Bob Smith">
      <option selected>Developer</option>
      <option>Lead</option>
      <option>Manager</option>
    </select>
  </orb-cell>
  <orb-cell><input aria-label="Notes for Bob Smith"></orb-cell>
  <orb-cell>
    <orb-button size="sm" fill="outline">Edit</orb-button>
    <orb-button size="sm" fill="outline" color="danger">Remove</orb-button>
  </orb-cell>

  <orb-cell>Cara Diaz</orb-cell>
  <orb-cell>No profile</orb-cell>
  <orb-cell>Manager</orb-cell>
  <orb-cell>On leave until June</orb-cell>
  <orb-cell>
    <orb-button size="sm" fill="outline">Edit</orb-button>
    <orb-button size="sm" fill="outline" color="danger">Remove</orb-button>
  </orb-cell>
</orb-grid>
<p id="team-status" role="status">No rows selected.</p>
```

```javascript
const grid = document.querySelector("#team-grid");
const status = document.querySelector("#team-status");

grid.addEventListener("orbSelectionChange", (event) => {
  const names = event.detail.map((cells) => cells[0].textContent.trim());
  status.textContent = names.length ? `Selected: ${names.join(", ")}` : "No rows selected.";
});

grid.addEventListener("orbActivate", (event) => {
  const { row, cell } = event.detail;
  status.textContent = `Activated ${cell.textContent.trim() || "a cell"} in ${row[0].textContent.trim()}'s row.`;
});
```

:::

**Manual test:**
- Tab into the grid. Focus lands on the "Name" header cell, with a focus ring inside the cell.
- Press Tab again. Focus leaves the grid, without stopping on the links, fields, or buttons.
- Shift+Tab back in. Focus returns to the cell you left.
- Use the arrow keys. Focus moves one cell at a time and stops at the edges.
- Press Home and End. Focus goes to the first and last cell of the row. Ctrl+Home and Ctrl+End go to the first and last cell of the grid.
- On a body row, press Space. Its checkbox is checked, and the status line lists it. The row isn't tinted. Press Space again to deselect it. Space on the header row does nothing.
- Click Bob's checkbox. His row is selected, along with any others. Click it again to deselect it.
- From "Alice Johnson", press Left. Focus moves to her checkbox, and Space toggles it.
- Select one row. The header checkbox shows a dash. Click it. Every row is selected, and it shows a check. Click it again. Every row is cleared.
- Press Ctrl+Home. Focus moves to the header checkbox.
- Make the window narrow. The grid scrolls sideways inside its own box, and the page doesn't. Move focus to the Actions column with the arrow keys. The grid scrolls to show it.
- On Alice's "Actions" cell, press Enter. The status line reports the activation, and focus moves to "Edit". Tab moves to "Remove", and Escape returns to the cell.
- On Alice's "Notes" cell, press Enter, then type. The arrow keys move the caret in the field, not between cells. Escape returns to the cell.
- On Cara's "No profile" cell, press Enter. The status line reports it, and focus stays on the cell.
- Click the "Notes" field for Bob. You can type in it, and Tab moves on from there.

#### Row Navigation

With `navigation="row"`, focus moves between whole rows. The up and down arrows move, and Home and End go to the first and last row. Enter fires `orbActivate` without a `cell`, then moves into the row's first control.

::: live-code-demo

```html
<orb-grid navigation="row" selection="single">
  <orb-cell section="head">Species</orb-cell>
  <orb-cell section="head">Region</orb-cell>
  <orb-cell section="head">Details</orb-cell>

  <orb-cell>American Robin</orb-cell>
  <orb-cell>Puget Sound</orb-cell>
  <orb-cell><a href="#robin">Open sighting</a></orb-cell>

  <orb-cell>Steller's Jay</orb-cell>
  <orb-cell>Olympic</orb-cell>
  <orb-cell><a href="#jay">Open sighting</a></orb-cell>

  <orb-cell>Varied Thrush</orb-cell>
  <orb-cell>Cascades</orb-cell>
  <orb-cell><a href="#thrush">Open sighting</a></orb-cell>
</orb-grid>
```

:::

**Manual test:**
- Tab into the grid. The header row has a focus ring around the whole row.
- Up and down move between rows. Left and right do nothing.
- Press Space on a body row. It's selected, and selecting another row deselects the first.
- Press Enter on a body row. Focus moves to its "Open sighting" link. Escape returns to the row.

### Opening Rows

With `interactive`, body rows do something when they're opened, such as go to a page about them. The grid shows a pointer cursor over them, and emits `orbRowOpen` when the user opens one. The grid does nothing else: the app decides what opening a row means.

| Selection | Pointer | Keyboard |
| --- | --- | --- |
| none | A click | Enter on a cell or row |
| `single`, `multiple` | A click selects the row, then a double click or double tap opens it | Enter on a cell or row |
| `keyboard` | A click selects the row, then a double click or double tap opens it | Enter on a cell or row |

Opening a row never fires for a press on a button, link, field, or other control inside a cell, nor for the end of a drag when `reorder` is set. With a sortable header, Enter still sorts, and in cards a header chip still opens its sheet.

With `single` or `multiple` in a table, where a row has a control in the lead column and its text does nothing when clicked, a click on the row selects it, since the row is what's pressed. `single` selects only that row, and `multiple` toggles it. The click of a double click that opens a row doesn't change the selection again, so a double click selects the row once and opens it.

The detail has the row's cells, the cell that was clicked or had focus as `cell`, how it opened as `source` (`"pointer"` or `"keyboard"`), and the click or key press as `event`, so you can read the modifier keys. For example, open the row in a new tab when Cmd or Ctrl is held.

With `interactive`, Enter opens the row and leaves focus where it is, instead of moving into the cell's content. F2 still moves into the content, which fires `orbActivate` without `interactive`.

::: live-code-demo

```html
<orb-grid id="inbox-grid" interactive hover selection="multiple">
  <orb-cell section="head">From</orb-cell>
  <orb-cell section="head">Subject</orb-cell>
  <orb-cell section="head">Received</orb-cell>

  <orb-cell>Ada Lovelace</orb-cell>
  <orb-cell>Notes on the engine</orb-cell>
  <orb-cell>9:12 AM</orb-cell>

  <orb-cell>Grace Hopper</orb-cell>
  <orb-cell>Compilers, revisited</orb-cell>
  <orb-cell>8:40 AM</orb-cell>

  <orb-cell>Alan Turing</orb-cell>
  <orb-cell>On computable numbers</orb-cell>
  <orb-cell>Yesterday</orb-cell>
</orb-grid>
<p id="inbox-status" role="status">Open a message to read it.</p>
```

```javascript
const grid = document.querySelector("#inbox-grid");
const status = document.querySelector("#inbox-status");

grid.addEventListener("orbSelectionChange", (event) => {
  status.textContent = `${event.detail.length} selected. Double click a message to open it.`;
});

grid.addEventListener("orbRowOpen", (event) => {
  const { row, source, event: press } = event.detail;
  const openInNewTab = (press.metaKey || press.ctrlKey) && source === "pointer";
  const how = source === "keyboard" ? "Enter" : openInNewTab ? "a double click with a modifier" : "a double click";
  status.textContent = `Opened "${row[1].textContent.trim()}" from ${row[0].textContent.trim()}, by ${how}.`;
});
```

:::

**Manual test:**
- Click a row's text. The row is selected, and the status line says so. Double click it to open it, and the status line names the message.
- In a table with `selection`, one click selects the row. A second click opens it, and the row stays selected.
- Focus a body cell, then press Enter. The status line says it opened with Enter, and focus stays on the cell. F2 moves into the cell's content instead.
- On a touch screen, tap a row twice. It opens, and the page doesn't zoom.


### Accessibility

**Manual test checklist:**

- [ ] The grid is announced as a grid, with its number of rows and columns. Each body cell is announced with its column header.
- [ ] The grid is a single Tab stop, and Tab never stops on controls inside cells until the cell is entered.
- [ ] Every focused cell or row shows a focus ring that isn't hidden by its neighbors.
- [ ] A spanning cell is announced with the number of columns or rows it covers.
- [ ] With more than one header row, check which headers a screen reader reads for each body cell. Grids tie cells to headers by column, which can be ambiguous with spanning headers.
- [ ] Selected rows are announced as selected. With `selection="multiple"`, the grid is announced as multi-selectable.
- [ ] Controls inside cells have accessible names that make sense out of context, such as "Notes for Alice Johnson".
- [ ] In forced colors mode, a selected row has an outline with `selection="single"`. With `multiple`, its checkbox shows the state.
- [ ] The select all checkbox is announced as "Select all rows", with checked, not checked, or mixed.
- [ ] With `server-side`, the banner that offers every matching row is read as a row, with its button named by its number of rows.
- [ ] A grid that scrolls sideways can be scrolled by moving focus, since the grid is a Tab stop.
- [ ] Each body row announces Alt + Up and Alt + Down as its shortcuts, and reads as "Movable", when `reorder` is set and nothing blocks it.
- [ ] Moving a row, and reaching the first or last place among its siblings, are each announced, with the row's level and position.
- [ ] Moving several rows at once is announced with how many moved, and where the first landed.
- [ ] Rows can be reordered without a pointer, with Alt + Up and Down.
- [ ] A sortable header is announced with its sort state: ascending, descending, or none. Each sort is announced.
- [ ] A details toggle is announced as "Details for" and the row's name, as expanded or collapsed. Open details are announced as a row with one cell.
- [ ] Closed details aren't read by a screen reader and can't be reached with the keyboard.
- [ ] A tree grid is announced as a tree grid. Each row is announced with its level, its position among its siblings, and whether it's expanded or collapsed.
- [ ] Rows inside a collapsed row aren't read by a screen reader and can't be reached with the keyboard.
- [ ] A parent row's checkbox is announced as checked, not checked, or mixed, matching its children.
- [ ] Each funnel button is named "Filter" and the column's name, and each filter's fields have labels.
- [ ] A filtered header is described as "Filtered" by screen readers.
- [ ] When a filter closes, focus goes back to its header.
- [ ] After the search or a filter changes, the number of matching rows is announced once typing stops.
- [ ] When nothing matches, the empty row is read by a screen reader.
- [ ] Highlighted matches are still readable in light and dark mode, and in forced colors mode.
- [ ] After a page change, the new page is announced by the pagination, and focus stays in the grid when the page was turned from the keyboard.
- [ ] In forced colors mode, a row being moved has a dashed outline, and the drop line is visible.
- [ ] A grid with an `orb-label` is announced with the label's text.
- [ ] With `interactive`, Enter opens a row without moving focus, and F2 enters its content.
- [ ] A cell with `row-header` is announced as a row header, and read as the row's header for the other cells in the row.
- [ ] Text in tinted rows and cells has enough contrast, and statuses are also shown with text, not color alone.
- [ ] A focused cell scrolled under a sticky header or column is still visible when focus moves to it.
- [ ] A printed table, or one from `toTable()`, has a caption, header cells with `scope`, and row headers as `th scope="row"`.
