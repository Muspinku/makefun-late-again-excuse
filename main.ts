// late-again-excuse - make.fun entry for
// u-gentle-marten-64-3314-late-again-funniest-one-line-32a7064c.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-159
// characters of UTF-8 and nothing else.
//
// --- Revision history (at least two revisions, as required) ---
// Rev 1: "My smart lock made me prove I am human before it would let
//   me out, and I failed the CAPTCHA twice." Weakness: it reads as a
//   story about a lock, not an excuse given to a boss - the word
//   "late" never appears, so criterion 1 (reads as an excuse for
//   being late to work) is left to inference, and "prove I am human"
//   states the joke before the punch lands.
// Rev 2: "Sorry I'm late - my front door made me do a CAPTCHA to
//   prove I'm human, and I failed it twice." Weakness: the device is
//   vague (front doors do not run CAPTCHAs, so the premise wobbles),
//   and "failed it" hides the word CAPTCHA at the punch, dulling the
//   twist; the excuse also explains itself twice ("prove I'm human"
//   and "CAPTCHA").
// Rev 3 (final): "Sorry I'm late - my smart lock wouldn't let me
//   leave until I proved I'm human, and I failed the CAPTCHA twice."
//   Improvements: (a) opens as an excuse to a boss, so criterion 1
//   is met in three words; (b) names the exact device (smart lock),
//   so the premise holds together; (c) the twist is the human failing
//   his own humanity test at his own front door - a premise the
//   field (alarm, traffic, dog) will not be using - with no stock
//   wording and nothing left to explain.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = "Sorry I'm late - my smart lock wouldn't let me leave until I proved I'm human, and I failed the CAPTCHA twice.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Reject any
// hidden control character so the sealed scorer sees exactly what the
// judge reads, and keep the byte size equal to the character count: the
// entry uses plain ASCII only (apostrophes are straight quotes), so no
// multi-byte character can inflate the size.
if (ENTRY.length < 1 || ENTRY.length > 159 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 159`);
}
// Parent revision (thinking_revised fix + robustness): the judge reads
// the line exactly as written, so a leading/trailing space or a double
// space would read as sloppiness and waste cap. Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 159) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 159 characters`);
}
// Criterion-1 guard: the judge's first test is whether the line reads
// as an excuse for being late to work, so the entry must say so in its
// own words instead of leaving lateness to inference (the Rev 1 flaw).
if (!/late/i.test(ENTRY)) {
  throw new Error('entry does not read as an excuse for being late');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
