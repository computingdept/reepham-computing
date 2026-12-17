# H446 Coding Lab — classroom acceptance review
Date: 17 December 2026
Deployment evidence: Pages run 50063302264, commit 892ecbb01896b799cc49a3d367ea39163868dc5b, success. Bank blob 783e4ec8ad96e0e6dcfed3f0ac3383eb79a138bb, 48 challenges. H446 workflow 50028549150 and independent trace audit 50028027623 passed.
Review selector: https://rhsccs.org/exercise/h446/coding-lab/?journey=review
Review mode is opt-in; normal pilot unchanged. Source confirms editor iframe https://dotnetfiddle.net/Widget/CsCons and separate editor link; public widget endpoint returned an HTML page with Run control. This is not evidence of successful interactive execution. Public review workspace could not be fetched by the web lookup tool; deployment verified through GitHub, not through a real student browser.

## Representative classroom checks (pending)
| ID | Focus | Review link | Acceptance |
|---|---|---|---|
| 001 | Starter procedural | https://rhsccs.org/exercise/h446/coding-lab/?workspace=1&id=h446-pilot-001&journey=review | Copy starter, edit and run C#; input three scores, record result |
| 006 | OOP encapsulation | https://rhsccs.org/exercise/h446/coding-lab/?workspace=1&id=h446-pilot-006&journey=review | Separate object state, complete normal/invalid tests; check trace |
| 025 | Dijkstra | https://rhsccs.org/exercise/h446/coding-lab/?workspace=1&id=h446-pilot-025&journey=review | Long code SVG, distance-array entry, wide trace, restore splitter |
| 033 | Files | https://rhsccs.org/exercise/h446/coding-lab/?workspace=1&id=h446-pilot-033&journey=review | Real editor permits temporary-file creation/read/delete; if sandbox rejects file I/O, assess separate local C# route before release |
| 047 | BST deletion | https://rhsccs.org/exercise/h446/coding-lab/?workspace=1&id=h446-pilot-047&journey=review | Long OOP code, class guide, deletion trace |

## Student journey
- I Do / We Do / You Do initially collapsed. Open plan and scaffold, then use own C# code.
- Paste starter in actual iframe, edit, run, enter test input where applicable and record observed outputs with Pass/Fail.
- Fill trace, deliberately enter one incorrect value and check red/green without answer disclosure; correct it and check again.
- Confirm on-screen fit at classroom resolution, scroll only within appropriate panels, splitter restore, phase completion indicators.
- Reload and confirm session evidence persists. Copy to OneNote and paste into an actual student page, including own code separately.
- Check school network restrictions and fallback Open separately link.
- Review actual student-facing wording, keyboard interaction and task progression.

Automated browser tests stub the external editor and inspect clipboard content; they do not run student code in .NET Fiddle or paste into OneNote. All manual checks remain pending. No student data needed for this acceptance review. No release promotion until teacher approval; no J277 changes, no new challenges or interface edits.
