import { Link } from 'react-router'
import { cn } from '../../../lib/cn'
import { formatShortDay } from '../../../lib/dateTime'
import { plural } from '../meetings/foundationMeetingState'
import {
  feedbackStateLabel,
  formatNumber,
  formatPercent,
  type FeedbackState,
  type ImpactRow,
  type ImpactSummary,
  type SortKey,
  type SortOrder,
} from './impactModel'

const NO_FIGURES = 'Chiffres non renseignés'

// ——— Synthèse ———

function SummaryCard({ value, label, base }: { value: string; label: string; base: string }) {
  return (
    <li className="flex flex-col gap-1 rounded-[18px] bg-surface p-4 shadow-card print:shadow-none">
      <span className="font-display text-[30px] leading-none text-ink lg:text-[34px]">{value}</span>
      <span className="text-sm font-black text-ink">{label}</span>
      <span className="text-xs font-bold text-muted">{base}</span>
    </li>
  )
}

export function SummaryCards({ summary }: { summary: ImpactSummary }) {
  return (
    <section aria-labelledby="synthese" className="flex flex-col gap-3">
      <h2 id="synthese" className="text-[19px] uppercase lg:text-[22px]">
        Synthèse
      </h2>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <SummaryCard value={`${summary.withFigures} / ${summary.meetings}`} label="rencontres avec chiffres" base="réalisées sur la période" />
        <SummaryCard
          value={formatNumber(summary.presences)}
          label="présences cumulées"
          base={`sur ${plural(summary.withFigures, 'rencontre', 'rencontres')} avec chiffres`}
        />
        <SummaryCard
          value={formatNumber(summary.studentHours)}
          label="heures-élèves"
          base={`sur ${plural(summary.studentHoursBase, 'rencontre', 'rencontres')} à durée renseignée`}
        />
        <SummaryCard
          value={formatPercent(summary.attendanceRate)}
          label="taux de présence"
          base={`sur ${plural(summary.attendanceBase, 'rencontre', 'rencontres')} à effectif déclaré`}
        />
        <SummaryCard
          value={formatPercent(summary.girlsShare)}
          label="part de filles"
          base={`sur ${plural(summary.girlsBase, 'rencontre', 'rencontres')} (filles et garçons indiqués)`}
        />
        <SummaryCard
          value={summary.averageRating === null ? '—' : `${formatNumber(summary.averageRating)} / 5`}
          label="note moyenne"
          base={summary.ratingCount === 0 ? 'aucune note' : `sur ${plural(summary.ratingCount, 'note', 'notes')}`}
        />
      </ul>
      <p className="rounded-[14px] bg-cream px-4 py-3 text-sm font-bold text-ink">
        {summary.submittedCounted === 0
          ? 'Tous les retours comptés sont validés par la Fondation M.'
          : `Ces totaux comptent ${plural(summary.submittedCounted, 'retour encore « Soumis »', 'retours encore « Soumis »')}, pas encore ${summary.submittedCounted > 1 ? 'validés' : 'validé'} par la Fondation M.`}
      </p>
      <details className="rounded-[14px] bg-surface px-4 py-3 text-sm font-semibold text-ink print:hidden">
        <summary className="min-h-touch cursor-pointer content-center font-black">Comment ces chiffres sont calculés</summary>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-muted">
          <li>
            Les chiffres viennent de la ligne « Classe » du retour de l’établissement. Une rencontre sans cette ligne compte parmi les
            rencontres réalisées, pas dans les totaux.
          </li>
          <li>Présences cumulées : somme des présents. Un élève présent à deux rencontres compte deux fois.</li>
          <li>
            Heures-élèves : durée indiquée dans le retour × présents. Sans durée indiquée, la rencontre n’est pas comptée ; la durée du
            créneau n’est jamais utilisée.
          </li>
          <li>
            Taux de présence : total des présents ÷ total des effectifs déclarés (« sur N » du retour), sur les rencontres où l’effectif est
            indiqué et cohérent. L’effectif actuel de la classe n’est jamais utilisé.
          </li>
          <li>Part de filles : filles ÷ (filles + garçons), sur les rencontres où les deux sont indiqués.</li>
          <li>Note moyenne : moyenne de toutes les notes des retours (établissement et intervenant).</li>
          <li>Aucun chiffre n’est estimé ni extrapolé. Les retours « Soumis » sont comptés et signalés.</li>
        </ul>
      </details>
    </section>
  )
}

// ——— Statuts : texte + forme (jamais la couleur seule) ———

const STATE_LOOK: Record<'PUBLISHED' | 'SUBMITTED' | 'NONE', string> = {
  PUBLISHED: 'bg-green-tint text-green',
  SUBMITTED: 'bg-cream text-ink',
  NONE: 'bg-canvas text-muted',
}

function StateShape({ state }: { state: FeedbackState }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 12 12" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {state === 'PUBLISHED' ? <path d="m2 6.5 2.5 2.5L10 3" /> : state === 'SUBMITTED' ? <circle cx="6" cy="6" r="4" /> : <path d="M2.5 6h7" />}
    </svg>
  )
}

function StatePill({ who, state }: { who: string; state: FeedbackState }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-pill px-2.5 py-1 text-xs font-black', STATE_LOOK[state ?? 'NONE'])}>
      <StateShape state={state} />
      {who} : {feedbackStateLabel(state)}
    </span>
  )
}

export function FeedbackStates({ row }: { row: ImpactRow }) {
  return (
    <span className="flex flex-col items-start gap-1">
      <StatePill who="École" state={row.schoolState} />
      <StatePill who="Intervenant" state={row.speakerState} />
    </span>
  )
}

/** Mini-barre de présence (60 × 8 px) avec le pourcentage écrit ; « Incohérent » avec un triangle. */
function AttendanceMini({ row }: { row: ImpactRow }) {
  if (row.inconsistent) {
    return (
      <span className="inline-flex items-center gap-1 font-black text-red">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 12 12" className="size-3" fill="currentColor">
          <path d="M6 1 11.5 11H.5Z" />
        </svg>
        Incohérent
      </span>
    )
  }
  if (row.attendanceRate === null) return <span>—</span>
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 60 8" className="impact-print h-2 w-[60px] shrink-0">
        <rect width="60" height="8" rx="4" fill="#f7f3ea" stroke="#4a4a57" strokeWidth="0.8" />
        <rect width={(Math.min(100, row.attendanceRate) / 100) * 60} height="8" rx="4" fill="#2b337a" />
      </svg>
      {formatPercent(row.attendanceRate)}
    </span>
  )
}

function presentText(row: ImpactRow): string {
  if (row.figures === null) return NO_FIGURES
  return row.classSize === null ? `${row.figures.present} / —` : `${row.figures.present} / ${row.classSize}`
}

// ——— PC : tableau triable ———

const COLUMNS: readonly { key: SortKey | null; label: string }[] = [
  { key: 'date', label: 'Date' },
  { key: 'etablissement', label: 'Établissement · classe' },
  { key: 'intervenant', label: 'Intervenant' },
  { key: 'presents', label: 'Présents / effectif' },
  { key: 'presence', label: 'Présence' },
  { key: 'filles', label: 'Filles' },
  { key: 'heures', label: 'Heures-élèves' },
  { key: 'note', label: 'Note' },
  { key: null, label: 'Retours' },
]

const TH = 'sticky top-0 z-10 border-b-2 border-line bg-surface px-2.5 py-1 text-left align-bottom text-xs font-black uppercase text-muted print:static'
const TD = 'px-2.5 py-3 align-middle text-sm font-bold text-ink'

function SortIcon({ order }: { order: SortOrder | null }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 12 12" className="size-3 shrink-0" fill="currentColor">
      <path d="M6 1.5 9 5H3Z" opacity={order === 'desc' ? 0.3 : 1} />
      <path d="M6 10.5 3 7h6Z" opacity={order === 'asc' ? 0.3 : 1} />
    </svg>
  )
}

interface TableProps {
  rows: readonly ImpactRow[]
  hrefOf: (row: ImpactRow) => string
  sort: SortKey
  order: SortOrder
  onSort: (key: SortKey) => void
}

/**
 * Tableau des rencontres (décision 160) : cadre de défilement accessible (région focalisable) avec en-tête collant ;
 * un seul lien par ligne (l'établissement), étendu à toute la ligne en CSS : un seul arrêt de tabulation.
 */
export function ImpactTable({ rows, hrefOf, sort, order, onSort }: TableProps) {
  return (
    <div
      role="region"
      aria-label="Tableau des rencontres réalisées"
      // Région défilante focalisable (décision 160) : son contenu doit pouvoir défiler au clavier.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="max-h-[70vh] overflow-auto rounded-[20px] bg-surface shadow-card focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-indigo print:max-h-none print:overflow-visible print:shadow-none"
    >
      <table className="w-full min-w-[840px] border-collapse">
        <caption className="sr-only">Rencontres réalisées ; une ligne ouvre la fiche d’impact de la rencontre</caption>
        <thead>
          <tr>
            {COLUMNS.map((column) => {
              const key = column.key
              const active = key !== null && key === sort
              return (
                <th key={column.label} scope="col" aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : undefined} className={TH}>
                  {key === null ? (
                    <span className="inline-flex min-h-touch items-center">{column.label}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSort(key)}
                      className={cn('inline-flex min-h-touch items-center gap-1 rounded-[8px] text-left uppercase hover:text-ink', active && 'text-ink')}
                    >
                      {column.label}
                      <SortIcon order={active ? order : null} />
                    </button>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className="relative border-t border-line hover:bg-canvas focus-within:bg-canvas focus-within:outline-[3px] focus-within:-outline-offset-[3px] focus-within:outline-indigo print:break-inside-avoid"
            >
              <th scope="row" className={cn(TD, 'whitespace-nowrap text-left')}>
                {formatShortDay(row.start)}
              </th>
              <td className={TD}>
                <Link
                  to={hrefOf(row)}
                  className="font-black text-ink underline decoration-line decoration-2 underline-offset-4 after:absolute after:inset-0 after:content-[''] hover:decoration-indigo focus-visible:outline-none"
                >
                  {row.schoolName}
                </Link>
                {row.classTitle && <span className="block text-xs text-muted">{row.classTitle}</span>}
              </td>
              <td className={TD}>{row.speakerName}</td>
              {row.figures === null ? (
                <td colSpan={4} className={cn(TD, 'text-muted')}>
                  {NO_FIGURES}
                </td>
              ) : (
                <>
                  <td className={TD}>{presentText(row)}</td>
                  <td className={TD}>
                    <AttendanceMini row={row} />
                  </td>
                  <td className={TD}>{formatPercent(row.girlsShare)}</td>
                  <td className={TD}>{formatNumber(row.studentHours)}</td>
                </>
              )}
              <td className={cn(TD, 'whitespace-nowrap')}>{row.averageRating === null ? '—' : `${formatNumber(row.averageRating)} / 5`}</td>
              <td className={TD}>
                <FeedbackStates row={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ——— Mobile : cartes (un seul lien, étendu à la carte) ———

export function ImpactCards({ rows, hrefOf }: { rows: readonly ImpactRow[]; hrefOf: (row: ImpactRow) => string }) {
  return (
    <ul aria-label="Rencontres réalisées" className="flex flex-col gap-3">
      {rows.map((row) => (
        <li
          key={row.id}
          className="relative flex flex-col gap-3 rounded-[20px] bg-surface p-4 shadow-card focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-indigo"
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-black uppercase text-terra-dark">{formatShortDay(row.start)}</span>
            <h3 className="text-lg">
              <Link to={hrefOf(row)} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                {row.schoolName}
              </Link>
            </h3>
            <span className="text-sm font-bold text-muted">{[row.classTitle, row.speakerName].filter(Boolean).join(' · ')}</span>
          </div>
          {row.figures === null ? (
            <p className="text-sm font-bold text-muted">{NO_FIGURES}</p>
          ) : (
            <dl className="grid grid-cols-3 gap-2">
              {[
                ['Présents', presentText(row)],
                ['Présence', row.inconsistent ? 'Incohérent' : formatPercent(row.attendanceRate)],
                ['Heures-élèves', formatNumber(row.studentHours)],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5 rounded-[12px] bg-canvas px-3 py-2">
                  <dt className="text-[11px] font-black uppercase text-muted">{label}</dt>
                  <dd className="font-black text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <FeedbackStates row={row} />
        </li>
      ))}
    </ul>
  )
}
