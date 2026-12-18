/**
 * Gauge-Motiv des Alt-Designs (nur `StatusBlock`). Liegt getrennt von
 * `industrial.tsx`, damit das bleibende Vokabular frei von Verläufen und
 * Radien ist; Gate 4 löscht diese Datei zusammen mit dem StatusBlock.
 *
 * Circular progress ring with a mono percentage in the middle. `value` is 0–100.
 */
export function GaugeRing({
  value,
  label,
  size = 88,
}: {
  value: number;
  label?: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const ring = `conic-gradient(from -90deg, var(--color-primary) ${clamped}%, var(--color-secondary) ${clamped}%, color-mix(in srgb, var(--color-foreground) 10%, transparent) ${clamped}%)`;

  return (
    <div
      className="relative shrink-0 rounded-full"
      style={{ width: size, height: size, background: ring }}
      role="img"
      aria-label={label ? `${label}: ${clamped}%` : `${clamped}%`}
    >
      <div className="absolute inset-[3px] flex flex-col items-center justify-center rounded-full bg-surface">
        <span className="font-mono text-base font-semibold tabular-nums leading-none text-foreground">
          {clamped}
          <span className="text-[0.6em] text-muted-foreground">%</span>
        </span>
        {label && <span className="mono-label mt-1 text-[9px] text-muted-foreground">{label}</span>}
      </div>
    </div>
  );
}

/** Deterministic gauge value from a string (purely decorative, static). */
export function stableGaugeValue(seed: string, min = 62, max = 96): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
  }
  return min + (hash % (max - min + 1));
}
