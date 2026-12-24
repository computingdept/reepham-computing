# Isolated Print v2 trial

This branch is not a publication. Preparation reads the existing reconciled source adapters (temporary bridge while the authoritative lesson data is normalized), converts the current content into ordered generic print blocks and saves one standalone JSON payload per lesson. The renderer fetches only that prepared payload. The browser test explicitly blocks further curriculum or classroom resource access at render time.

The six representative lessons are 127, 129, 135, 137, 146 and 155. No legacy PDFs are read. A4 four pages first; eight only if necessary. No hub or classroom changes. The prototype is not a complete replacement yet: visual reconciliation, marking placement and response-space policy need teacher review; the final build/deployment and dependency fingerprint verification must be connected to source changes before public routes are enabled. JSON is a derived representation, not a new curriculum source.

Preparation currently uses the previously verified source adapters and marking functions; these remain a bridge, not the target architecture. It uses native tables for recognized worksheets, existing code and execution state for code learning, and retains source diagrams for visual teaching. Do not publish until all six pass and visual/educational review is complete.

Print is monochrome only: black text, restrained neutral rules and grayscale source diagrams. The rendered RGB channels must match on every page. Lesson 137 is a four-page acceptance case. Semantic distinctions in originally coloured diagrams require visual review before publication. Keep the branch isolated until the representative trial is accepted.
