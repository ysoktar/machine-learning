# Step-by-step widgets

`site/js/widgets.js` replaces each `[data-widget=name]` with `W[name](dataset, el)`. A failure becomes an
`.err` box instead of breaking the page, so the page-wide check in `verify.cjs` catches it.

To drive one: find its step/next buttons inside the mounted `.widget`, press them until the end, and
check the numbers against a hand calculation (the instructor's practice sheets in the week pages give
expected values). Look at a screenshot at 390 px; wide matrices must scroll inside their box, not the page.
