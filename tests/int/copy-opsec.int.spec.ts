import { describe, expect, it } from 'vitest';
import { COPY_KEYS, COPY_LIST_KEYS } from '@/lib/translations';
import { containsForbiddenPlace } from './forbiddenPlaces';

/**
 * OpSec (Plankopf Gate 2, Task 9): Registry-Fallbacks nennen keinen konkreten
 * Ort. Erlaubt ist nur die Umschreibung „vor den Toren Hamburgs“ bzw. EN
 * „outside Hamburg“ — oder gar keine Ortsangabe. Die Sperrliste liegt nur als
 * Hash vor (`forbiddenPlaces.ts`), damit kein Ortsname im Klartext im Repo steht.
 */
const ALLOWED_HAMBURG = /(vor den Toren Hamburgs|outside Hamburg)/gi;

const values = (): string[] => [
  ...Object.values(COPY_KEYS),
  ...Object.values(COPY_LIST_KEYS).flatMap((v) => (Array.isArray(v) ? v : [String(v)])),
];

describe('Copy-Registry: keine konkreten Ortsnamen', () => {
  it('kein verbotener Ortsname in den Fallbacks', () => {
    expect(values().filter(containsForbiddenPlace)).toEqual([]);
  });

  it('Hamburg nur in der erlaubten Umschreibung', () => {
    const rest = values()
      .map((v) => v.replace(ALLOWED_HAMBURG, ''))
      .filter((v) => /hamburg/i.test(v));
    expect(rest).toEqual([]);
  });
});
