import { createHash } from 'node:crypto';

/**
 * OpSec-Sperrliste ohne Klartext (das Repo ist öffentlich): konkrete Ortsnamen
 * und Regionsangaben, die weder in Copy-Fallbacks noch in Fixtures stehen
 * dürfen, liegen hier nur als SHA-256 des kleingeschriebenen Begriffs.
 *
 * Geprüft wird wie früher per Regex (Teilstring, case-insensitiv): jedes
 * Fenster der Begriffslänge im kleingeschriebenen, whitespace-normalisierten
 * Text wird gehasht. Ein Begriff mit Leerzeichen (Zwei-Wort-Angabe) trifft
 * deshalb auch über Wortgrenzen.
 *
 * Neuen Begriff sperren: `node -e "console.log(require('crypto')
 * .createHash('sha256').update('<begriff klein>').digest('hex'))"` und
 * Länge + Hash eintragen — den Begriff selbst nie committen.
 */
const FORBIDDEN_PLACE_HASHES: readonly { length: number; sha256: string }[] = [
  { length: 7, sha256: '73f3b4a285172e3c7a2ab6fa2a91b94b83dc8b31288e55db71e90aca007d8d32' },
  { length: 9, sha256: 'f159c0ef1dffcb83ef4560480c8dde920527e5d1949d9297bd18e1db48ef4bf9' },
  { length: 8, sha256: '3681b7f4c6063755a1c824224f78971dc36c66076e3f48d35b8606c43e0a32d6' },
  { length: 14, sha256: '0248d28c7413715ec9572507d85f0a65826bfd1d14714b02bfa590c6ef2d864f' },
  { length: 12, sha256: '0150ee7985185ba5ee0052ed71509c6b6bdc86a424528b4b056ac1490c3f6c37' },
];

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

/** True, wenn `text` einen gesperrten Ortsnamen enthält (Teilstring, case-insensitiv). */
export function containsForbiddenPlace(text: string): boolean {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ');
  const lengths = new Set(FORBIDDEN_PLACE_HASHES.map((entry) => entry.length));
  const hashes = new Set(FORBIDDEN_PLACE_HASHES.map((entry) => entry.sha256));
  for (const length of lengths) {
    for (let start = 0; start + length <= normalized.length; start += 1) {
      if (hashes.has(sha256(normalized.slice(start, start + length)))) return true;
    }
  }
  return false;
}
