# PowerPoint export — development log

## Architectural agreement · 13 December 2026

- The fully rendered HTML website is the authoritative teaching product. PowerPoint is a disposable export, never a separate curriculum source.
- Keep the PowerPoint exporter isolated from lesson HTML, shared CSS/JS and curriculum data. No changes to those components for the sake of an export.
- Capture the actual desktop classroom layout, CSS colours, visible diagrams, navigation and each progressive stage after JavaScript and central data have loaded. Do not paraphrase or rewrite content.
- Preserve inline SVGs as vector images with a raster fallback; use the rendered screen as the visual reference. Prefer fidelity over editability.
- Link each phase to its first screen and retain Previous/Continue. External labs remain external links and need internet access.
- Refuse publication if required runtime data is missing, an unexpected fallback occurs, a stage repeats, or content does not fit. Protect intentionally different assessment/guided endings; require explicit handling rather than treating old markup as the default.

## Pilot history

1. Lesson 157 (Data Protection): clickable PowerPoint concept. Layout manually recreated; not the production export method.
2. Lesson 045 (Recursion): coding and SVG prototype. Defect: raw HTML contains a legacy True/False Exit Ticket. The website replaces it at runtime using `assets/h446-lesson/exit-summary.js` and `data/exit-ticket/h446.csv`. The manual conversion bypassed this; other runtime-managed phases may also differ. Do not approve that deck as authoritative.
3. Render-first exporter prototype (standalone Python/Playwright/PowerPoint packaging): captures browser screenshots, preserves visible inline SVG vector layers, overlays hyperlinks, includes source and rendered text in notes, and refuses a missing current Exit Summary by default. The prototype was exercised against a synthetic eight-phase browser fixture: 9 slides, 88 hyperlinks, 2 SVG instances, ZIP integrity passed. **Not yet validated against the actual website:** the export environment cannot reach rhsccs.org. Desktop PowerPoint playback and visual fidelity are not verified. The standalone prototype is supplied separately; this commit is documentation only.

## Next acceptance gate — Lesson 045

- Run against the current local website (e.g. `http://localhost:8000/lessons/h446/lesson-045/index.html`) with all dependencies available.
- Verify all central Do Now updates and answer stages, Objectives, New Learning, ten I Do code stages, We Do, You Do, notes, vocabulary and final lesson summary against the live renderer.
- Confirm the three central recap statements and the verified next-lesson preview, rather than the legacy True/False screen.
- Confirm all phase links, Previous/Continue, vector rendering, no clipping or scrolling, and offline slide-show navigation in desktop PowerPoint.
- Record source commit, export timestamp, stage counts, warnings, validation results and approval before extending to other lessons. Do not treat a synthetic test as approval of a real lesson.

## Real-site acceptance attempt · 13 December 2026

- Launched the exporter with installed system Chromium and the published Lesson 045 URL. Browser navigation failed with `net::ERR_BLOCKED_BY_ADMINISTRATOR`; local port 8000 is also unavailable in the export environment.
- Confirmed that no PowerPoint was written on failure. Fail-closed behaviour passed for this connection error; real lesson rendering and desktop PowerPoint playback remain untested.
- Next step: run the same exporter from the local development machine with the website serving on port 8000. Inspect the final lesson summary, central question bank output, stage counts and navigation before approval.
- No lesson, shared renderer or curriculum files were changed.

## Local acceptance attempt — optional resource handling (v0.2)

- Local Lesson 045 reached the renderer and the required Exit Summary wait, but the exporter stopped because same-folder `catch-up.json` and `exam-practice.json` returned HTTP 404.
- Verified `assets/h446-lesson/optional-resources.js`: its loader returns null on non-OK responses and installs a phase only when resource data exists. `lesson.js` also documents that empty optional phases are not registered.
- Corrected the standalone exporter to allow only exact HTTP 404 responses for these two same-folder optional JSON files when their phase is absent. Warnings remain in the JSON audit. Other HTTP failures, failed requests, renderer fallback warnings and the required Exit Summary gate remain fatal. Registered optional phases are explicitly rejected by the current eight-phase pilot rather than omitted.
- Nine targeted regression checks and Python compilation passed. Revised v0.2 ZIP supplied separately. Real Lesson 045 export and desktop playback remain pending the local rerun.
- No lesson, shared CSS/JS or curriculum files changed.
