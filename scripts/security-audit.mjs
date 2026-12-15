/**
 * The security audit, with an allowlist for advisories nobody can fix.
 *
 * `npm audit` offers no way to say "this one is known and accepted": it fails
 * on any advisory at or above the level you give it, forever, until upstream
 * publishes a fix. This reads the same `npm audit --json` report and fails
 * ONLY on an advisory that is not on the allowlist below, so the gate stays
 * worth reading.
 *
 * The allowlist is a decision, not a shrug — each entry names what would get
 * rid of it. When an entry stops appearing in the report (upstream fixed it,
 * or a dependency moved on), the script says so and the entry should be
 * deleted. It prints a warning rather than failing: turning good news into a
 * red build is how audits learned to be ignored in the first place.
 *
 * Usage in CI:  npm audit --json | node scripts/security-audit.mjs
 */
import { readFileSync } from 'node:fs';

// GHSA id → why it is accepted, and what retires it.
//
// Empty since 14 December 2026: every advisory that used to be listed here is
// fixed (zod 4, and `overrides` in package.json for exceljs's and Capacitor's
// older libraries).
//
// Keep the machinery. An advisory with no upstream fix will land again, and the
// alternative to a named allowlist is either a permanently red gate that
// everybody learns to ignore, or no gate at all.
const ALLOWED = new Map([]);

let raw;
try {
  raw = readFileSync(0, 'utf8');
} catch {
  console.error('security-audit: could not read the npm audit report on stdin.');
  process.exit(1);
}

let report;
try {
  report = JSON.parse(raw);
} catch {
  console.error('security-audit: npm audit did not produce valid JSON — treating as a failure.');
  process.exit(1);
}

// npm's JSON nests advisories under vulnerabilities[name].via; an entry is
// either an advisory object or a string naming the package that dragged this
// one in. The object's `source` is npm's numeric advisory id — the readable
// GHSA id lives in the advisory URL (older npm carried it in `id`).
const found = new Map(); // GHSA id → package names that bring it in
for (const [name, vuln] of Object.entries(report.vulnerabilities ?? {})) {
  for (const via of vuln.via ?? []) {
    if (typeof via !== 'object') continue;
    const id = via.id ?? (typeof via.url === 'string' ? via.url.split('/').pop() : null);
    if (!id) continue;
    if (!found.has(id)) found.set(id, []);
    found.get(id).push(name);
  }
}

if (found.size === 0) {
  console.log('security-audit: no known vulnerabilities.');
  process.exit(0);
}

const unknown = [...found.keys()].filter((id) => !ALLOWED.has(id));
const stale = [...ALLOWED.keys()].filter((id) => !found.has(id));

for (const [id, names] of found) {
  const tag = ALLOWED.has(id) ? 'accepted' : 'NEW';
  console.log(`  ${tag}  ${id}  (${[...new Set(names)].join(', ')})${ALLOWED.has(id) ? ` — ${ALLOWED.get(id)}` : ''}`);
}

if (unknown.length) {
  console.error(
    `\nsecurity-audit: ${unknown.length} advisory(ies) not on the allowlist. ` +
      'Fix them, or add them with a reason and a retirement path.',
  );
  process.exit(1);
}

if (stale.length) {
  console.warn(
    `\nsecurity-audit: ${stale.length} allowlist entry(ies) no longer reported — ` +
      'upstream fixed or dropped them. Delete them from scripts/security-audit.mjs.',
  );
}

console.log('security-audit: only accepted advisories remain. Passing.');
