/**
 * Strip authoring/trace metadata so learners only see human copy.
 */

const ENTITY_ID_RE = /\b(?:VOC|PHR|GRM|EXS|QST|SKL|LSN)-[A-Z0-9-]+\b/gi;
const MACHINE_LINE_RE =
  /^(?:Focus concept|Source|Source-attested|Textbook example|Why \(source-grounded\))\b.*$/gim;

/** Remove internal IDs and empty parentheses left behind. */
export function stripInternalIds(text: string): string {
  return text
    .replace(ENTITY_ID_RE, '')
    .replace(/\(\s*[,;|/·\s-]*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
}

/**
 * Turn bank / authoring explanations into short learner-facing tips.
 * Returns '' when nothing useful remains.
 */
export function toLearnerTip(raw: string | null | undefined, maxLen = 320): string {
  if (!raw?.trim()) return '';

  let s = raw
    .replace(MACHINE_LINE_RE, '')
    .replace(/^Grammar Rule:\s*/gim, '')
    .replace(/^From\s+GRM-\d+:\s*/gim, '')
    .replace(/Source-attested[^.!?\n]*[.!]?\s*/gi, '')
    .replace(/Textbook(?:\s+example)?[^.!?\n]*[.!]?\s*/gi, '')
    .replace(/\bderived pedagogy from textbook topics[^.!?\n]*[.!]?\s*/gi, '')
    .replace(/\bexamples are textbook-attested[^.!?\n]*[.!]?\s*/gi, '')
    .replace(/\bis not separately attested[^.!?\n]*[.!]?\s*/gi, '')
    .replace(/\bin the (?:canonical )?bank[^.!?\n]*[.!]?\s*/gi, '');

  s = stripInternalIds(s)
    .replace(/\|/g, ' · ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (!s || /^[\s·|/,-]+$/.test(s)) return '';

  if (s.length > maxLen) {
    const cut = s.slice(0, maxLen);
    const breakAt = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('\n'), cut.lastIndexOf(' · '));
    s = (breakAt > 100 ? cut.slice(0, breakAt + (cut[breakAt] === '.' ? 1 : 0)) : `${cut.trimEnd()}…`).trim();
  }

  return s;
}
