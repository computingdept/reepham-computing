import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
const baseline="d4e5c7b1eac12aa0f06bddd9e76acc4ca739ef19";
const changes=execFileSync("git",["diff","--name-only","--no-renames","-z",baseline,"HEAD","--"],{encoding:"utf8"}).split("\0").filter(Boolean);
const allowed=p=>/^data\/database\/[^/]+\.(csv|md|json)$/.test(p)||/^data\/database\/verify-database-only-[^/]+\.mjs$/.test(p)||p===".github/workflows/central-database-only.yml";
const blocked=changes.filter(p=>!allowed(p));
console.log("DATABASE_ONLY_FREEZE "+JSON.stringify({baseline,changes,blocked}));
assert.deepEqual(blocked,[],"Presentation freeze violation");
