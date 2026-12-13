// The app version. Bump on every release (see CHANGELOG.md).

// ---------- version ----------
//
// Bump on every release, together with package.json, the CACHE name in sw.js
// and a line in CHANGELOG.md (a test checks they agree). A new cache name is
// what makes phones download the new files.
export const VERSION = '1.4.1';
export const RELEASED = '2026-12-13';

/** "December 13, 2026" from a YYYY-MM-DD date. */
export function fromRelease(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}
