# Layout

Built by `site/js/layout.js` once per page; `window.__layoutDone` stops a second module copy from building it again.

- Exactly one `.site-header` and one `.sidebar`. The current page is `.sidebar [aria-current]`.
- Glossary terms are `.term` elements in `main`. Clicking one opens its definition popover.
- The header's EN button shows the English subtitles; the theme button toggles `data-theme` on `<html>`.
  Check both themes when a change touches colours.
- Week pages show a `.kicker .chip` with the week number above the title. Other pages show none.
- Search (`js/search.js`): `/`, Ctrl+K or `.search-btn` opens `dialog.search`; type in `.sr-in`, results are `.sr-list a`,
  arrows and Enter work. The index `js/search-<lang>.js` is generated, so also check the unzipped offline copy over `file://`.
- At 600 px and below the theme and (en) buttons are in `.side-settings` at the top of the menu, not in the header.
- "Studied" (`.studied-in`) is at the top and the end of a page; both and the menu's check mark change together.
- Home page (`js/home.js`): `#resume` is empty on a first visit; after reading a page it links to that page and section.
- Printing opens every closed box, uses light colours, and puts both back; the formula sheet prints in two columns.
