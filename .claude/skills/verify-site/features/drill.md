# Practice generator

`[data-widget="drill"]` mounts a generator; `data-week="8,9,11"` limits it to those weeks.

Drive: click the button that makes a new question, type an answer in the input, then check it. The
verdict appears in the widget. Every generated question must have an integer or simple-fraction answer,
because the exam allows no calculator. Generate many seeds per type and assert the answer satisfies that rule
and no question throws.

`drill.html?type=svm&no=123` opens that question. Results are kept by type in `localStorage["drill-stats"].by`; "the types
I find hardest" asks from the five lowest-rated types.
