import { useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { errorMessage } from '../../../api/errors'
import { PATHS, foundationFeedbackPath } from '../../../auth/roles'
import { BrandLogo } from '../../../components/layout/BrandLogo'
import { PageTitle } from '../../../components/layout/PageTitle'
import { Button } from '../../../components/ui/Button'
import { ErrorState } from '../../../components/ui/ErrorState'
import { Spinner } from '../../../components/ui/Spinner'
import { formatDayWithYear } from '../../../lib/dateTime'
import { downloadText } from '../../../lib/download'
import { periodBounds, periodFromParam } from '../../../lib/period'
import { SECTORS, sectorOptionLabel, type Sector } from '../../../lib/referenceData'
import { useNow } from '../../../lib/useNow'
import { durationLabel } from '../../feedback/feedbackFormat'
import { ratingLabel } from '../../feedback/feedbackText'
import { useFoundationFeedbacks } from '../feedbacks/foundationFeedbacksData'
import { useFoundationMeetings } from '../meetings/foundationMeetingsData'
import { ExportDialog, type ExportMode } from './ExportDialog'
import { ChartCard, ChartPatterns, ScaleBar, StackedBar, ValuesTable } from './impactCharts'
import { impactCsv, rowFileName } from './impactCsv'
import { useSpeakerSectors } from './impactData'
import { allImpactRows, averageStudentHours, filterRows, formatNumber, formatPercent, impactRows, type ImpactRow, type SectorFilter } from './impactModel'
import { FeedbackStates } from './ImpactViews'

const NO_SECTORS: ReadonlyMap<string, Sector> = new Map()

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[12px] bg-canvas px-3 py-2">
      <dt className="text-[11px] font-black uppercase text-muted">{label}</dt>
      <dd className="font-black text-ink">{children}</dd>
    </div>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-sm font-bold text-muted">{children}</p>
}

function PresenceChart({ row }: { row: ImpactRow }) {
  const figures = row.figures
  if (figures === null) return null
  const size = row.classSize
  return (
    <ChartCard title="Présence">
      {row.inconsistent ? (
        <p className="rounded-[12px] bg-red-tint px-3 py-2 text-sm font-black text-red">
          Incohérent : {figures.present} présents pour {size} déclarés. Rencontre exclue du taux de présence.
        </p>
      ) : size === null ? (
        <>
          <StackedBar label={`Présence : ${figures.present} présents, effectif non déclaré`} segments={[{ name: 'Présents', value: figures.present, look: 'indigo', text: String(figures.present) }]} />
          <Note>Effectif non déclaré dans le retour : ni absents ni taux de présence.</Note>
        </>
      ) : (
        <StackedBar
          label={`Présence : ${figures.present} présents, ${row.absent ?? 0} absents, ${formatPercent(row.attendanceRate)}`}
          segments={[
            { name: 'Présents', value: figures.present, look: 'indigo', text: `${figures.present} · ${formatPercent(row.attendanceRate)}` },
            { name: 'Absents', value: row.absent ?? 0, look: 'hatch', text: String(row.absent ?? 0) },
          ]}
        />
      )}
      <ValuesTable
        caption="Présence"
        headers={['Mesure', 'Valeur']}
        rows={[
          ['Présents', String(figures.present)],
          ['Effectif déclaré', size === null ? '—' : String(size)],
          ['Absents', row.inconsistent ? 'Incohérent' : formatNumber(row.absent)],
          ['Taux de présence', row.inconsistent ? 'Incohérent' : formatPercent(row.attendanceRate)],
        ]}
      />
    </ChartCard>
  )
}

function GenderChart({ row }: { row: ImpactRow }) {
  const girls = row.figures?.girls ?? null
  const boys = row.figures?.boys ?? null
  if (row.figures === null) return null
  const known = girls !== null && boys !== null && girls + boys > 0
  const boysShare = row.girlsShare === null ? null : 100 - row.girlsShare
  return (
    <ChartCard title="Filles et garçons">
      {known ? (
        <StackedBar
          label={`Filles et garçons : ${girls} filles (${formatPercent(row.girlsShare)}), ${boys} garçons (${formatPercent(boysShare)})`}
          segments={[
            { name: 'Filles', value: girls, look: 'terra', text: `${girls} · ${formatPercent(row.girlsShare)}` },
            { name: 'Garçons', value: boys, look: 'cross', text: `${boys} · ${formatPercent(boysShare)}` },
          ]}
        />
      ) : (
        <Note>Non renseigné : le retour n’indique pas la répartition filles et garçons.</Note>
      )}
      {row.figures.averageAge !== null && <p className="text-sm font-bold text-ink">Âge moyen : {row.figures.averageAge} ans</p>}
      <ValuesTable
        caption="Filles et garçons"
        headers={['Mesure', 'Valeur']}
        rows={[
          ['Filles', formatNumber(girls)],
          ['Garçons', formatNumber(boys)],
          ['Part de filles', formatPercent(row.girlsShare)],
          ['Âge moyen', row.figures.averageAge === null ? '—' : `${row.figures.averageAge} ans`],
        ]}
      />
    </ChartCard>
  )
}

function TimeChart({ row, average }: { row: ImpactRow; average: number | null }) {
  if (row.figures === null) return null
  const hours = row.studentHours
  const max = Math.max(hours ?? 0, average ?? 0, 1)
  return (
    <ChartCard title="Temps passé">
      <dl className="grid grid-cols-2 gap-2">
        <Fact label="Durée">{row.durationMinutes === null ? 'Non renseignée' : durationLabel(row.durationMinutes)}</Fact>
        <Fact label="Heures-élèves">{formatNumber(hours)}</Fact>
      </dl>
      {row.durationMinutes === null && row.slotMinutes !== null && (
        <Note>Durée du créneau : {durationLabel(row.slotMinutes)}, non comptée.</Note>
      )}
      {hours !== null && (
        <div role="img" aria-label={`Heures-élèves : ${formatNumber(hours)} pour cette rencontre, ${formatNumber(average)} en moyenne sur la période`} className="flex flex-col gap-2">
          <ScaleBar label="Cette rencontre" value={hours} max={max} text={formatNumber(hours)} />
          {average !== null && <ScaleBar label="Moyenne de la période" value={average} max={max} text={formatNumber(average)} look="hatch" />}
        </div>
      )}
      <ValuesTable
        caption="Temps passé"
        headers={['Mesure', 'Valeur']}
        rows={[
          ['Durée (min)', row.durationMinutes === null ? '—' : String(row.durationMinutes)],
          ['Heures-élèves', formatNumber(hours)],
          ['Moyenne de la période', formatNumber(average)],
        ]}
      />
    </ChartCard>
  )
}

function ratingText(rating: number | null): string {
  return rating === null ? 'Pas de note' : `${rating} / 5 · ${ratingLabel(rating) ?? ''}`
}

function RatingsChart({ row }: { row: ImpactRow }) {
  return (
    <ChartCard title="Notes">
      <div role="img" aria-label={`Notes : école ${ratingText(row.schoolRating)}, intervenant ${ratingText(row.speakerRating)}`} className="flex flex-col gap-2">
        <ScaleBar label="École" value={row.schoolRating ?? 0} max={5} text={ratingText(row.schoolRating)} />
        <ScaleBar label="Intervenant" value={row.speakerRating ?? 0} max={5} text={ratingText(row.speakerRating)} />
      </div>
      <ValuesTable caption="Notes" headers={['Auteur', 'Note']} rows={[['École', ratingText(row.schoolRating)], ['Intervenant', ratingText(row.speakerRating)]]} />
    </ChartCard>
  )
}

function cited(count: number): string {
  return count > 1 ? 'les deux retours' : 'un retour'
}

function EmotionsChart({ row }: { row: ImpactRow }) {
  return (
    <ChartCard title="Émotions citées">
      {row.emotionCounts.length === 0 ? (
        <Note>Aucune émotion notée dans les retours.</Note>
      ) : (
        <>
          <div role="img" aria-label={`Émotions citées : ${row.emotionCounts.map(({ emotion, count }) => `${emotion} (${cited(count)})`).join(', ')}`} className="flex flex-col gap-2">
            {row.emotionCounts.map(({ emotion, count }) => (
              <ScaleBar key={emotion} label={emotion} value={count} max={2} text={cited(count)} />
            ))}
          </div>
          <ValuesTable caption="Émotions citées" headers={['Émotion', 'Citée par']} rows={row.emotionCounts.map(({ emotion, count }) => [emotion, cited(count)])} />
        </>
      )}
    </ChartCard>
  )
}

function MoodChart({ row }: { row: ImpactRow }) {
  return (
    <ChartCard title="Les élèves étaient">
      {row.pupils.length === 0 ? (
        <Note>Non renseigné dans le retour de l’intervenant.</Note>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {row.pupils.map((pupil) => (
            <li key={pupil} className="rounded-pill bg-indigo-tint px-3 py-1.5 text-sm font-black text-indigo">
              {pupil}
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  )
}

function sectorFromParam(value: string | null): SectorFilter | null {
  if (value === 'inconnu') return 'inconnu'
  return SECTORS.find((sector) => sector === value) ?? null
}

/**
 * Fiche d'impact d'une rencontre (F16.1, décisions 157 et 158) : graphiques de ses chiffres, chacun avec ses valeurs ;
 * export CSV d'une ligne et impression après avertissement. La moyenne des heures-élèves porte sur la période et les
 * filtres de la liste d'où l'on vient (`?periode=`, `?ville=`, `?secteur=`).
 */
export function ImpactDetailPage() {
  const { meetingId } = useParams()
  const [params] = useSearchParams()
  const now = useNow()
  const [exportMode, setExportMode] = useState<ExportMode | null>(null)
  const meetings = useFoundationMeetings()
  const feedbacks = useFoundationFeedbacks()
  const sectors = useSpeakerSectors()
  const back = `${PATHS.foundationImpact}${params.toString() === '' ? '' : `?${params.toString()}`}`
  const backLink = (
    <Link to={back} className="inline-flex min-h-touch items-center gap-1.5 self-start font-extrabold text-indigo underline underline-offset-2 print:hidden">
      ← Impact des rencontres
    </Link>
  )

  if (meetings.isError || feedbacks.isError) {
    const failed = meetings.isError ? meetings : feedbacks
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <ErrorState message={errorMessage(failed.error)} onRetry={() => void failed.refetch()} retrying={failed.isFetching} />
      </div>
    )
  }
  if (meetings.data === undefined || feedbacks.data === undefined) {
    return (
      <div className="flex justify-center py-8 text-terra">
        <Spinner label="Chargement de la rencontre…" />
      </div>
    )
  }
  const sectorMap = sectors.data?.sectors ?? NO_SECTORS
  const row = allImpactRows(meetings.data.items, feedbacks.data.items, sectorMap).find((candidate) => candidate.id === meetingId)
  if (row === undefined) {
    return (
      <div className="flex flex-col gap-4">
        {backLink}
        <PageTitle kicker="Impact des rencontres" title="Rencontre introuvable" />
        <p className="rounded-[20px] bg-surface p-5 text-sm font-bold text-muted">Cette rencontre n’existe pas ou n’est pas encore réalisée.</p>
      </div>
    )
  }
  const periodRows = filterRows(impactRows(meetings.data.items, feedbacks.data.items, sectorMap, periodBounds(periodFromParam(params.get('periode')), now)), {
    city: params.get('ville'),
    sector: sectorFromParam(params.get('secteur')),
  })
  const average = averageStudentHours(periodRows)

  function confirmExport(mode: ExportMode) {
    setExportMode(null)
    if (row === undefined) return
    if (mode === 'csv') downloadText(impactCsv([row], true), rowFileName(row))
    else window.setTimeout(() => window.print(), 0)
  }

  return (
    <div className="flex flex-col gap-4 lg:gap-[22px]">
      <ChartPatterns />
      {backLink}
      <p className="hidden items-center gap-3 rounded-[12px] border-2 border-ink px-3 py-2 text-sm font-black text-ink print:flex">
        <BrandLogo tone="ink" className="h-8" decorative />
        Document interne de la Fondation M. Données sensibles : ne pas diffuser. Imprimé le {now.toLocaleDateString('fr-FR')}.
      </p>
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between lg:gap-4">
        <PageTitle
          kicker={`Fiche d’impact · ${formatDayWithYear(row.start)}`}
          mobileKicker="Fiche d’impact"
          title={row.schoolName}
          subtitle={[row.classTitle, row.speakerName].filter(Boolean).join(' · ')}
          mobileSubtitle={[formatDayWithYear(row.start), row.classTitle, row.speakerName].filter(Boolean).join(' · ')}
        />
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="outlineInk" size="md" onClick={() => setExportMode('csv')}>
            Exporter cette rencontre
          </Button>
          <Button variant="outlineInk" size="md" onClick={() => setExportMode('print')}>
            Imprimer la fiche
          </Button>
        </div>
      </div>

      <section aria-label="La rencontre" className="flex flex-col gap-3 rounded-[20px] bg-surface p-4 lg:p-5">
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Fact label="Ville">{row.city || '—'}</Fact>
          <Fact label="Secteur">{row.sector === null ? 'Secteur inconnu' : sectorOptionLabel(row.sector)}</Fact>
          <Fact label="Classe">{row.classTitle || '—'}</Fact>
          <Fact label="Intervenant">{row.speakerName}</Fact>
        </dl>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FeedbackStates row={row} />
          <Link to={foundationFeedbackPath(row.id)} className="inline-flex min-h-touch items-center font-extrabold text-indigo underline underline-offset-2 print:hidden">
            Lire les retours de cette rencontre
          </Link>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        {row.figures === null && (
          <ChartCard title="Chiffres de la classe" className="lg:col-span-2">
            <Note>Chiffres non renseignés : le retour de l’établissement ne contient pas la ligne « Classe ».</Note>
          </ChartCard>
        )}
        <PresenceChart row={row} />
        <GenderChart row={row} />
        <TimeChart row={row} average={average} />
        <RatingsChart row={row} />
        <EmotionsChart row={row} />
        <MoodChart row={row} />
      </div>
      <ExportDialog mode={exportMode} count={1} onClose={() => setExportMode(null)} onConfirm={confirmExport} />
    </div>
  )
}
