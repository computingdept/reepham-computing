# Assessment coverage register
The coverage generator reads the existing lesson inventory, source mapping, shared bank adapter and approved model/variant records. It produces a derived per-lesson register with stable IDs only, not duplicate questions, answers or schemes.

Run from repository root:
`node qa/master-audit-2026/assessment-coverage-register.mjs /tmp/assessment-coverage.json`

The existing answer content is retained. This distinguishes recorded answer presence, code/visual evidence, dedicated original model routes, existing mapped bank routes, text-only candidates, and the three progressive response previews. No authoring, database migration, lesson editing or activation. The inventory and independent bank overlap and must not be summed as unique questions. Text-only records can contain calculations and working, so do not automatically convert them to prose. An unestablished dedicated model is not proof of absence. Registered routes do not imply visual sign-off.

Next: use the register to select existing text-only examples where marking guidance is explicit; reuse the source answer where possible. Do not reauthor the 635 bank answers, duplicate bank data, or alter specialist layouts.
