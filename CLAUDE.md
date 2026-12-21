# AudioQuest

Choose-your-own-adventure mixing and recording challenges (18: 12 mixing, 6 recording) for Mr. Comiskey's classes.
Vite + React + TypeScript + Tailwind. `npm run dev` (port 3000), `npm run build`, `npm run lint` (tsc).

## Hard rules (same as the other labs)
- No student data stored anywhere, no backend. Work leaves the app only as a code pasted into Google Classroom.
- The browser keeps only the finished challenges (`aq_student_portfolio_data`) and the challenge in progress
  (`aq_active_adventure`, `aq_active_track`). **Never a name** (Dec 2026): the name is typed on Turn In each time and
  lives only inside the code. Older saves with a name, and the old `aq_student_name` / `aq_student_period` keys, are
  cleaned out when read (`portfolioStorage.ts`). No Period dropdown any more (older codes still show theirs).
- Work on a branch; don't push or merge to main unless he says so. Chromebooks first.

## Codes (`src/utils/codec.ts`), never break old ones
- `AUDIOQUEST-` + base64 JSON. Portfolio codes (`_type: 'audioquest-portfolio'`, v2) and legacy single-session codes
  both decode. `computePortfolioHash` must not change for old fields; new optional fields go into the hash only when
  present: `assignment` (assignment title) and `broughtInFrom` (Dec 2026).
- Challenge ids are saved in codes and links: never rename or remove one.

## Turn In and Teacher tools (Dec 2026, same pattern across the labs)
- Tab "Turn In": "Turn in your work", "Not finished yet!" (assigned challenges left), Your Name (placeholder "First
  name and last initial"), the code, Copy Code. Teacher tools closed at the bottom: Grade a class / One student,
  Make an assignment link, Bring in a student's code (teacher only, never on the student page: his call).
- Bring in adds a code's challenges to this browser (better score per challenge wins); the name stays in memory
  only, and a code then made under another name carries `broughtInFrom`.
- Flags ⚑ in Grade a class (teacher only, CSV "Flags"): same exact code pasted more than once, edited/damaged
  (hash mismatch: shown flagged; Inspect opens the exact pasted code), brought in from another name's code, more than
  one code with one name, same answers with 3+ wrong tries matching under two names (`parseClassCodes`).
- Assignment links `?a=<ids>&t=<title>` (`utils/assignment.ts`): only those challenges show; a slim step bar
  (`AssignmentBar.tsx`, 2+ challenges) with chips, Turn In last, and "Next" = next unfinished assigned challenge after
  the current one, else Turn In. The finish screen's big button is "Next: <challenge>" / "Next: Turn In". The code
  covers only the assigned challenges and carries the title.
