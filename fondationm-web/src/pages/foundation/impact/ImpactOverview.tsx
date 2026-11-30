import type { Period } from '../../../lib/period'
import { plural } from '../meetings/foundationMeetingState'
import { ChartCard, MonthBars, ScaleBar, ValuesTable } from './impactCharts'
import { formatNumber, formatPercent, groupRows, monthlySeries, type GroupPoint, type ImpactRow, type MonthPoint } from './impactModel'

function monthLabel(title: string, points: readonly MonthPoint[], text: (point: MonthPoint) => string): string {
  return `${title} : ${points.map((point) => `${point.longLabel} ${text(point)}`).join(', ')}`
}

function groupDetail(group: GroupPoint): string {
  return `${formatNumber(group.presences)} présences · ${plural(group.meetings, 'rencontre', 'rencontres')} · présence ${formatPercent(group.attendanceRate)}`
}

function rateText(point: MonthPoint): string {
  return point.attendanceRate === null ? '—' : `${point.attendanceRate} %`
}

function GroupChart({ title, groups, header }: { title: string; groups: readonly GroupPoint[]; header: string }) {
  const max = Math.max(1, ...groups.map((group) => group.presences))
  return (
    <ChartCard title={title}>
      {groups.length === 0 ? (
        <p className="text-sm font-bold text-muted">Aucune rencontre réalisée.</p>
      ) : (
        <>
          <div role="img" aria-label={`${title} : ${groups.map((group) => `${group.label}, ${groupDetail(group)}`).join(' ; ')}`} className="flex flex-col gap-2.5">
            {groups.map((group) => (
              <div key={group.label} className="flex flex-col gap-1">
                <ScaleBar label={group.label} value={group.presences} max={max} text={formatNumber(group.presences)} />
                <span className="pl-0 text-xs font-bold text-muted sm:pl-[calc(9rem+0.75rem)]">
                  {plural(group.meetings, 'rencontre', 'rencontres')} · présence {formatPercent(group.attendanceRate)}
                </span>
              </div>
            ))}
          </div>
          <ValuesTable
            caption={title}
            headers={[header, 'Présences', 'Rencontres', 'Taux de présence']}
            rows={groups.map((group) => [group.label, formatNumber(group.presences), String(group.meetings), formatPercent(group.attendanceRate)])}
          />
        </>
      )}
    </ChartCard>
  )
}

/**
 * « Où et quand l'impact se produit » (décision 159) : présences, heures-élèves et taux de présence par mois ;
 * répartition par ville et par secteur. Les graphiques suivent la période et les filtres de la page.
 */
export function ImpactOverview({ rows, period }: { rows: readonly ImpactRow[]; period: Period }) {
  const months = monthlySeries(rows, period)
  const monthRows = (text: (point: MonthPoint) => string) => months.map((point) => [point.longLabel, text(point)] as const)
  return (
    <section aria-labelledby="graphiques" className="flex flex-col gap-3">
      <h2 id="graphiques" className="text-[19px] uppercase lg:text-[22px]">
        Où et quand
      </h2>
      <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
        <ChartCard title="Présences par mois">
          <MonthBars
            label={monthLabel('Présences par mois', months, (point) => formatNumber(point.presences))}
            points={months.map((point) => ({ key: point.longLabel, label: point.label, initial: point.initial, value: point.presences, text: formatNumber(point.presences) }))}
          />
          <ValuesTable caption="Présences par mois" headers={['Mois', 'Présences', 'Rencontres']} rows={months.map((point) => [point.longLabel, formatNumber(point.presences), String(point.meetings)])} />
        </ChartCard>
        <ChartCard title="Heures-élèves par mois">
          <MonthBars
            label={monthLabel('Heures-élèves par mois', months, (point) => formatNumber(point.studentHours))}
            points={months.map((point) => ({ key: point.longLabel, label: point.label, initial: point.initial, value: point.studentHours, text: formatNumber(Math.round(point.studentHours)) }))}
          />
          <ValuesTable caption="Heures-élèves par mois" headers={['Mois', 'Heures-élèves']} rows={monthRows((point) => formatNumber(point.studentHours))} />
        </ChartCard>
        <ChartCard title="Taux de présence par mois (%)">
          <MonthBars
            label={monthLabel('Taux de présence par mois', months, rateText)}
            max={100}
            points={months.map((point) => ({
              key: point.longLabel,
              label: point.label,
              initial: point.initial,
              value: point.attendanceRate,
              text: point.attendanceRate === null ? '—' : String(point.attendanceRate),
            }))}
          />
          <p className="text-xs font-bold text-muted">Total des présents ÷ total des effectifs déclarés du mois ; « — » sans effectif déclaré.</p>
          <ValuesTable
            caption="Taux de présence par mois"
            headers={['Mois', 'Taux de présence', 'Rencontres à effectif déclaré']}
            rows={months.map((point) => [point.longLabel, rateText(point), String(point.attendanceBase)])}
          />
        </ChartCard>
        <GroupChart title="Par ville" header="Ville" groups={groupRows(rows, 'city')} />
        <GroupChart title="Par secteur de l’intervenant" header="Secteur" groups={groupRows(rows, 'sector')} />
      </div>
    </section>
  )
}
