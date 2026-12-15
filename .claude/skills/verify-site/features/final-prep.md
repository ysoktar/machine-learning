# Term quiz and checklists (final-hazirlik.html)

- `.checklist-box` per week. Ticks are stored under `localStorage["check-wN"]` by item text, so
  reordering items keeps them. Ticking, reloading and seeing the tick again is the check. Clicking a
  `.term` inside an item must not tick the box.
- The term quiz shows a definition with the term masked as `___`. Masking must hide the term, its English name, its
  parts and its stem. Leaked words make the quiz trivial. The input takes the number or the name.
  A right answer shows "Doğru", a wrong one "Yanlış: …". The score is kept in `localStorage["termquiz-score"]`.
