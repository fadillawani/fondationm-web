import { useId, type ReactNode } from 'react'
import { cn } from '../../../lib/cn'

/**
 * Graphiques de l'impact (F16.1, décisions 158, 159 et 161) : SVG et CSS maison, sans bibliothèque. Les valeurs ne
 * dépendent jamais de la couleur seule : plein contre hachuré, libellés écrits, libellé ARIA et volet « Voir les
 * valeurs » (tableau). `impact-print` garde les couleurs et hachures à l'impression (`print-color-adjust: exact`).
 */

export type Look = 'indigo' | 'terra' | 'hatch' | 'cross'

const SWATCH: Record<Look, { fill: string }> = {
  indigo: { fill: '#2b337a' },
  terra: { fill: '#8f3720' },
  hatch: { fill: 'url(#impact-hachures)' },
  cross: { fill: 'url(#impact-croisillons)' },
}

/** Motifs partagés (une fois par page) : hachures et croisillons gris foncé sur blanc. */
export function ChartPatterns() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        <pattern id="impact-hachures" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#ffffff" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#4a4a57" strokeWidth="2.5" />
        </pattern>
        <pattern id="impact-croisillons" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="#ffffff" />
          <path d="M0 0L7 7M7 0L0 7" stroke="#2b337a" strokeWidth="1.6" />
        </pattern>
      </defs>
    </svg>
  )
}

function Swatch({ look }: { look: Look }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 14 14" className="size-3.5 shrink-0">
      <rect x="0.5" y="0.5" width="13" height="13" rx="3" fill={SWATCH[look].fill} stroke="#1b1f3b" strokeWidth="1" />
    </svg>
  )
}

export function ChartCard({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn('impact-print flex min-w-0 flex-col gap-3 rounded-[20px] bg-surface p-4 shadow-card print:break-inside-avoid print:shadow-none lg:p-5', className)}>
      <h3 id={id} className="text-lg">
        {title}
      </h3>
      {children}
    </section>
  )
}

/** Tableau des valeurs d'un graphique, dans un volet (aussi pour les personnes voyantes au clavier). */
export function ValuesTable({ caption, headers, rows }: { caption: string; headers: readonly string[]; rows: readonly (readonly string[])[] }) {
  return (
    <details className="text-sm print:hidden">
      <summary className="inline-flex min-h-touch cursor-pointer items-center font-extrabold text-indigo">Voir les valeurs</summary>
      <table className="mt-1 w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="border-b border-line px-2 py-1.5 text-xs font-black uppercase text-muted">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-line last:border-0">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={`${row[0]}-h`} scope="row" className="px-2 py-1.5 font-bold text-ink">
                    {cell}
                  </th>
                ) : (
                  <td key={`${row[0]}-${headers[index] ?? index}`} className="px-2 py-1.5 font-bold text-ink">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

export interface Segment {
  name: string
  value: number
  look: Look
  /** Texte de la légende (« 30 · 94 % »). */
  text: string
}

/** Barre horizontale empilée (présents / absents, filles / garçons). */
export function StackedBar({ label, segments }: { label: string; segments: readonly Segment[] }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0)
  const widths = segments.map((segment) => (total === 0 ? 0 : (segment.value / total) * 100))
  const starts = widths.map((_, index) => widths.slice(0, index).reduce((sum, width) => sum + width, 0))
  return (
    <div className="flex flex-col gap-2">
      <svg role="img" aria-label={label} viewBox="0 0 100 10" preserveAspectRatio="none" className="h-7 w-full overflow-visible">
        {segments.map((segment, index) => (
          <rect key={segment.name} x={starts[index]} y="0" width={widths[index]} height="10" fill={SWATCH[segment.look].fill} />
        ))}
        <rect x="0" y="0" width="100" height="10" fill="none" stroke="#1b1f3b" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      </svg>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-ink">
        {segments.map((segment) => (
          <li key={segment.name} className="flex items-center gap-1.5">
            <Swatch look={segment.look} />
            {segment.name} : {segment.text}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Barre de valeur sur une échelle (notes, émotions, heures-élèves comparées). */
export function ScaleBar({ label, value, max, text, look = 'indigo' }: { label: string; value: number; max: number; text: string; look?: Look }) {
  const width = max <= 0 ? 0 : Math.min(100, (value / max) * 100)
  return (
    <div className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 text-sm font-bold text-ink">
      <span className="min-w-0">{label}</span>
      <span className="flex min-w-0 items-center gap-2">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 10" preserveAspectRatio="none" className="h-3 min-w-0 flex-1">
          <rect x="0" y="0" width="100" height="10" fill="#f7f3ea" />
          <rect x="0" y="0" width={width} height="10" fill={SWATCH[look].fill} />
          <rect x="0" y="0" width="100" height="10" fill="none" stroke="#4a4a57" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="shrink-0 whitespace-nowrap">{text}</span>
      </span>
    </div>
  )
}

export interface BarPoint {
  key: string
  label: string
  initial: string
  value: number | null
  text: string
}

/** Barres verticales par mois (3 ou 12) ; une valeur absente (taux sans base) est écrite « — », sans barre. */
export function MonthBars({ label, points, max }: { label: string; points: readonly BarPoint[]; max?: number }) {
  const top = max ?? Math.max(1, ...points.map((point) => point.value ?? 0))
  const dense = points.length > 6
  const gap = dense ? 'gap-1 lg:gap-2' : 'gap-3.5 lg:gap-5'
  return (
    <div className="flex flex-col gap-1">
      <div role="img" aria-label={label} className={cn('flex h-[140px] items-end border-b-2 border-line px-1 lg:h-[170px]', gap)}>
        {points.map((point) => (
          <div key={point.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className={cn('whitespace-nowrap font-black text-ink', dense ? 'text-[11px] lg:text-xs' : 'text-[13px]')}>{point.text}</span>
            {point.value !== null && (
              <svg aria-hidden="true" focusable="false" viewBox="0 0 10 100" preserveAspectRatio="none" className="w-full max-w-[56px]" style={{ height: `${(point.value / top) * 75}%` }}>
                <rect x="0" y="0" width="10" height="100" fill="#2b337a" />
              </svg>
            )}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className={cn('flex px-1', gap)}>
        {points.map((point) => (
          <span key={point.key} className="min-w-0 flex-1 text-center text-xs font-extrabold text-muted">
            {dense ? (
              <>
                <span className="lg:hidden">{point.initial}</span>
                <span className="hidden lg:inline">{point.label}</span>
              </>
            ) : (
              point.label
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

