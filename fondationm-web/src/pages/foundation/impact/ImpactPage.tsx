import { useId, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { errorMessage } from '../../../api/errors'
import { foundationImpactPath } from '../../../auth/roles'
import { BrandLogo } from '../../../components/layout/BrandLogo'
import { PageTitle } from '../../../components/layout/PageTitle'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { ErrorState } from '../../../components/ui/ErrorState'
import { PeriodTabs } from '../../../components/ui/PeriodTabs'
import { Select } from '../../../components/ui/Select'
import { Spinner } from '../../../components/ui/Spinner'
import { downloadText } from '../../../lib/download'
import { PERIOD_LABEL, periodBounds, periodFromParam, type PeriodKind } from '../../../lib/period'
import { SECTORS, sectorOptionLabel, type Sector } from '../../../lib/referenceData'
import { DESKTOP_QUERY, useMediaQuery } from '../../../lib/useMediaQuery'
import { useNow } from '../../../lib/useNow'
import { useFoundationFeedbacks } from '../feedbacks/foundationFeedbacksData'
import { useFoundationMeetings } from '../meetings/foundationMeetingsData'
import { ExportDialog, type ExportMode } from './ExportDialog'
import { ChartPatterns } from './impactCharts'
import { impactCsv, listFileName } from './impactCsv'
import { useSpeakerSectors } from './impactData'
import { SORT_KEYS, cityOptions, filterRows, impactRows, sortRows, summarize, type SectorFilter, type SortKey, type SortOrder } from './impactModel'
import { ImpactOverview } from './ImpactOverview'
import { ImpactCards, ImpactTable, SummaryCards } from './ImpactViews'

const PANEL_ID = 'impact-periode'
const NO_SECTORS: ReadonlyMap<string, Sector> = new Map()
/** Clés triées d'abord par ordre croissant (texte) ; les autres d'abord par ordre décroissant. */
const ASCENDING_FIRST: readonly SortKey[] = ['etablissement', 'intervenant']

function sectorFromParam(value: string | null): SectorFilter | null {
  if (value === 'inconnu') return 'inconnu'
  return SECTORS.find((sector) => sector === value) ?? null
}

/**
 * « Impact des rencontres » de la Fondation (F16, F16.1 ; décisions 148 à 163) : synthèse, graphiques d'ensemble,
 * tableau triable dont chaque ligne ouvre la fiche, export CSV et impression après avertissement. Réservée au rôle
 * FOUNDATION. URL : `?periode=`, `?ville=`, `?secteur=`, `?tri=`, `?ordre=` ; l'ancien `?rencontre=` mène à la fiche.
 */
export function ImpactPage() {
  const now = useNow()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const [params, setParams] = useSearchParams()
  const [exportMode, setExportMode] = useState<ExportMode | null>(null)
  const cityId = useId()
  const sectorId = useId()
  const kind = periodFromParam(params.get('periode'))
  const period = periodBounds(kind, now)
  const city = params.get('ville')
  const sector = sectorFromParam(params.get('secteur'))
  const sort = SORT_KEYS.find((key) => key === params.get('tri')) ?? 'date'
  const defaultOrder: SortOrder = ASCENDING_FIRST.includes(sort) ? 'asc' : 'desc'
  const order: SortOrder = params.get('ordre') === 'asc' ? 'asc' : params.get('ordre') === 'desc' ? 'desc' : defaultOrder
  const meetings = useFoundationMeetings()
  const feedbacks = useFoundationFeedbacks()
  const sectors = useSpeakerSectors()

  const legacy = params.get('rencontre')
  if (legacy !== null) return <Navigate to={foundationImpactPath(legacy)} replace />

  function update(changes: Record<string, string | null>) {
    const search = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') search.delete(key)
      else search.set(key, value)
    }
    setParams(search, { replace: true })
  }

  function chooseSort(key: SortKey) {
    const first: SortOrder = ASCENDING_FIRST.includes(key) ? 'asc' : 'desc'
    const next: SortOrder = key === sort ? (order === 'asc' ? 'desc' : 'asc') : first
    update({ tri: key === 'date' ? null : key, ordre: next === (ASCENDING_FIRST.includes(key) ? 'asc' : 'desc') ? null : next })
  }

  const ready = meetings.data !== undefined && feedbacks.data !== undefined
  const rows = ready ? impactRows(meetings.data.items, feedbacks.data.items, sectors.data?.sectors ?? NO_SECTORS, period) : []
  const cities = cityOptions(rows)
  if (city !== null && !cities.includes(city)) cities.push(city)
  const shown = sortRows(filterRows(rows, { city, sector }), sort, order)
  const summary = summarize(shown)
  const truncated = meetings.data?.truncated === true || feedbacks.data?.truncated === true || sectors.data?.truncated === true
  const filtered = city !== null || sector !== null
  const listSearch = (() => {
    const search = new URLSearchParams()
    for (const key of ['periode', 'ville', 'secteur']) {
      const value = params.get(key)
      if (value !== null) search.set(key, value)
    }
    const text = search.toString()
    return text === '' ? '' : `?${text}`
  })()
  const hrefOf = (row: { id: string }) => foundationImpactPath(row.id, listSearch)
  const filtersText = [
    `Période : ${PERIOD_LABEL[kind].toLocaleLowerCase('fr-FR')}`,
    `ville : ${city ?? 'toutes'}`,
    `secteur : ${sector === null ? 'tous' : sector === 'inconnu' ? 'secteur inconnu' : sectorOptionLabel(sector)}`,
  ].join(' · ')

  function confirmExport(mode: ExportMode) {
    setExportMode(null)
    if (mode === 'csv') downloadText(impactCsv(shown), listFileName(period))
    else window.setTimeout(() => window.print(), 0)
  }

  return (
    <div className="flex flex-col gap-4 lg:gap-[22px]">
      <ChartPatterns />
      <p className="hidden items-center gap-3 rounded-[12px] border-2 border-ink px-3 py-2 text-sm font-black text-ink print:flex">
        <BrandLogo tone="ink" className="h-8" decorative />
        Document interne de la Fondation M. Données sensibles : ne pas diffuser. Imprimé le {now.toLocaleDateString('fr-FR')}.
      </p>
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between lg:gap-4">
        <PageTitle
          kicker="Pilotage"
          title="Impact des rencontres"
          subtitle="Les chiffres des retours d’expérience, rencontre par rencontre. Réservé à la Fondation M."
          mobileSubtitle="Les chiffres des retours, rencontre par rencontre."
        />
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <PeriodTabs value={kind} onChange={(next: PeriodKind) => update({ periode: next === 'trimestre' ? null : next })} panelId={PANEL_ID} />
          <Button variant="outlineInk" size="md" disabled={!ready || shown.length === 0} onClick={() => setExportMode('csv')}>
            Exporter (CSV)
          </Button>
          <Button variant="outlineInk" size="md" disabled={!ready} onClick={() => setExportMode('print')}>
            Imprimer
          </Button>
        </div>
      </div>
      <p className="hidden text-sm font-bold text-ink print:block">{filtersText}</p>

      <div role="tabpanel" id={PANEL_ID} aria-labelledby={`periode-${kind}`} className="flex flex-col gap-4 lg:gap-5">
        <div role="group" aria-label="Filtres" className="flex flex-col gap-3 rounded-[20px] bg-surface p-4 sm:flex-row sm:items-end print:hidden">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor={cityId} className="text-[13px] font-extrabold text-ink">
              Ville
            </label>
            <Select id={cityId} value={city ?? ''} onChange={(event) => update({ ville: event.target.value })}>
              <option value="">Toutes les villes</option>
              {cities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor={sectorId} className="text-[13px] font-extrabold text-ink">
              Secteur de l’intervenant
            </label>
            <Select id={sectorId} value={sector ?? ''} onChange={(event) => update({ secteur: event.target.value })}>
              <option value="">Tous les secteurs</option>
              {SECTORS.map((value) => (
                <option key={value} value={value}>
                  {sectorOptionLabel(value)}
                </option>
              ))}
              <option value="inconnu">Secteur inconnu</option>
            </Select>
          </div>
        </div>

        {sectors.isError && (
          <Alert
            tone="error"
            action={
              <Button size="md" variant="ghost" loading={sectors.isFetching} onClick={() => void sectors.refetch()}>
                Réessayer
              </Button>
            }
          >
            Les secteurs des intervenants n’ont pas pu être chargés : ils s’affichent « Secteur inconnu ».
          </Alert>
        )}
        {truncated && <Alert tone="warning">Chiffres partiels : toutes les rencontres ou tous les retours n’ont pas pu être chargés.</Alert>}

        {meetings.isError ? (
          <ErrorState message={errorMessage(meetings.error)} onRetry={() => void meetings.refetch()} retrying={meetings.isFetching} />
        ) : feedbacks.isError ? (
          <ErrorState message={errorMessage(feedbacks.error)} onRetry={() => void feedbacks.refetch()} retrying={feedbacks.isFetching} />
        ) : !ready ? (
          <div className="flex justify-center py-8 text-terra">
            <Spinner label="Chargement des rencontres et des retours…" />
          </div>
        ) : (
          <>
            <SummaryCards summary={summary} />
            <ImpactOverview rows={shown} period={period} />
            <section aria-labelledby="par-rencontre" className="flex flex-col gap-3">
              <h2 id="par-rencontre" className="text-[19px] uppercase lg:text-[22px]">
                Par rencontre · {shown.length}
              </h2>
              {shown.length === 0 ? (
                <p className="rounded-[20px] bg-surface p-5 text-sm font-bold text-muted">
                  {filtered
                    ? 'Aucune rencontre réalisée ne correspond à ces filtres.'
                    : `Aucune rencontre réalisée sur cette période (${PERIOD_LABEL[kind].toLocaleLowerCase('fr-FR')}).`}
                </p>
              ) : desktop ? (
                <ImpactTable rows={shown} hrefOf={hrefOf} sort={sort} order={order} onSort={chooseSort} />
              ) : (
                <ImpactCards rows={shown} hrefOf={hrefOf} />
              )}
            </section>
          </>
        )}
      </div>
      <ExportDialog mode={exportMode} count={shown.length} onClose={() => setExportMode(null)} onConfirm={confirmExport} />
    </div>
  )
}
