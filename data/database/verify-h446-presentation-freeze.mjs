/* Presentation freeze agreed 19 December 2026.
 * Compare against the validated checkpoint, not against the previous push.
 * Read-only: do not modify lessons, assets or published resources.
 * A failed CI check reports a violation; it is not a server-side push lock. */
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
const baseline="ccd7a470447197471f8a648bc4cf208ffb227b28";
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:32*1024*1024});
const paths=git("diff","--name-only","--no-renames","-z",baseline,"HEAD","--").split("\0").filter(Boolean);
// Allow only data tables, data-only verification scripts and audit records.
// Existing delivery JS, even under data/database, is deliberately NOT allowed.
const allowed=p=>/^data\/database\/[^/]+\.csv$/.test(p)
 || /^data\/database\/verify-h446-[^/]+\.mjs$/.test(p)
 || /^data\/database\/h446-[^/]+\.(md|json)$/.test(p)
 || /^qa\/master-audit-2026\/h446-database-[^/]+\.(json|jsonl|csv|md|mjs|cjs)$/.test(p)
 || p===".github/workflows/h446-core-isolated-validation.yml";
const blocked=paths.filter(p=>!allowed(p));
console.log("H446_PRESENTATION_FREEZE "+JSON.stringify({baseline,changedPaths:paths,blocked}));
assert.deepEqual(blocked,[],"Presentation freeze violation: obtain explicit approval before changing these paths");
console.log("PASS: only database and audit paths changed since the validated freeze checkpoint.");
