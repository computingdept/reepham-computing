# Print lesson assembly

The derived lesson dataset is one JSON Lines record per J277 lesson ID. Each record contains ordered lesson sections with actual text, code, retrieval questions, worked solutions, model answers and source-linked visual dependencies. It is not a second curriculum source. It preserves both classroom captures and candidate question-bank mappings with explicit selection status.

`node tools/independent_booklets/build-j277-print-lessons.mjs` builds the 164 source-assembled records. The read-only source-update workflow regenerates this artifact. A source-assembled record is **not** a validated printable lesson: unresolved visual state, assessment selection and protected or interactive activity must remain held.

For the 30-lesson verification batch the existing strict source adapter now assembles a complete renderer payload before PDF generation; typed worked blocks are converted at that stage. CI serializes and deserializes the lesson payload before rendering, and retains successful assembled JSON with the PDFs. The approved runtime routes continue to assemble from current sources until a deployed, freshness-checked prebuilt payload is available. This avoids serving stale print content or prematurely changing school routes. The full prebuild deployment and generic lesson renderer are outstanding.

No teaching tables, classroom presentation, or CurriculumLoom assets have changed.
