# Term quiz (soru-bankasi.html) and checklists (end of each week page)

- One `.checklist-box` per week page. Ticks are stored under `localStorage["check-wN"]` by item text, so
  reordering items keeps them. Ticking, reloading and seeing the tick again is the check. Clicking a
  `.term` inside an item must not tick the box.
- The term quiz shows a definition with the term masked as `___`. Masking must hide the term, its English name, its
  parts and its stem. Leaked words make the quiz trivial. The input takes the number or the name.
  A right answer shows "Doğru", a wrong one "Yanlış: …". The score is kept in `localStorage["termquiz-score"]`.
- Question bank and practice paper: typed answers are kept under `localStorage["qb:<set>"]` and return after a reload;
  answers shown by "show the answers" are not kept.
