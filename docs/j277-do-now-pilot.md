# J277 Do Now audit and Lesson 129 pilot

12 December 2026 · Teacher review only

Read the [central standard](do-now-central-standard.md) and [presentation standard](../data/do-now/answer-presentation-standard.md). Scope is classroom Do Now only.

## Source audit

The [existing J277 bank](../lessons/j277/donow-bank-20261020.json) contains 164 sets of four questions with 656 distinct IDs. Each Q2 has four options. All 164 keys have a corresponding published Q1. This counts records, not unique meanings or verified curriculum links.

For Lesson 129, autumn2-rebuilt.js reads the existing bank and the shared do-now.js overlays [published Q1](../data/do-now/q1-published/j277.json). Preserve this override. The central note about separate Q2 publication does not match the inspected J277 path. The equivalent q2-published/j277.json returned 404 and the Q2 overlay targets H446. Keep Q2–Q4 in the existing bank. No duplicate bank, new Q1 copy or rebuild. Separate early lesson loaders exist, including autumn1-rebuilt.js for 004–018. Check these before extending coverage.

## Pilot decisions

| Slot | Source | Decision |
|---|---|---|
| Q1 | 128 | Keep published array total statement and explanation. |
| Q2 | 127 | Preserve embedded thermostat MCQ. Correct the reference from 020, which teaches variables. |
| Q3 | 024 | Preserve DNS question and concise definition. |
| Q4 | 066 and 128 | Replace virtual memory recall with a 2–3 minute OCR ERL task using four daily counts. No subprogram knowledge required. The first test includes zero and non-zero endpoints. The second checks zero total. |

The original Q4 remains in Git history. Only 129 differs in the bank. The approved validWorked function accepted Q4 and independent sums matched both expected outputs. No ERL execution claimed.

## Review before rollout

Serve this branch from the repository root and open /lessons/j277/lesson-129/pilot.html. The isolated review page loads the original lesson and calls the common replaceWorkedDoNow function for Q4. It contains no question text or alternative answer renderer. The ordinary lesson still uses plain answer text. Do not merge as a production rollout until the coordinated shared integration handles structured J277 answers.

Preview module syntax passed. Chromium was missing locally. Browser loading, answer concealment, keyboard and swipe navigation, table alignment and fit remain unverified. Check 1280×720, 1366×768, 1920×1080 and phone stacking. Confirm the actual taught sequence with the teacher. Catch Up, Print, other phases and shared assets are unchanged.
