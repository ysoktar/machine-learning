# Layout

Built by `site/js/layout.js` once per page; `window.__layoutDone` stops a second module copy from building it again.

- Exactly one `.site-header` and one `.sidebar`. The current page is `.sidebar [aria-current]`.
- Glossary terms are `.term` elements in `main`. Clicking one opens its definition popover.
- The header's EN button shows the English subtitles; the theme button toggles `data-theme` on `<html>`.
  Check both themes when a change touches colours.
- Week pages show a `.kicker .chip` with the week number above the title. Other pages show none.
