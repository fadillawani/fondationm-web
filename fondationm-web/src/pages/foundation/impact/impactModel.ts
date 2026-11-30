import { parseIso } from '../../../lib/dateTime'
import type { Period } from '../../../lib/period'
import { sectorOptionLabel, type Sector } from '../../../lib/referenceData'
import { parseComment, type ClassFigures } from '../../feedback/feedbackFormat'
import type { FoundationFeedback } from '../feedbacks/foundationFeedbacksData'
import type { FoundationMeeting } from '../meetings/foundationMeetingsData'

/**
 * « Impact des rencontres » (F16, décisions 148 à 151) : chiffres de la ligne « Classe » du retour de l'école, par
 * rencontre réalisée. Rien n'est estimé : une donnée absente vaut `null` et la rencontre sort des totaux qui en ont
 * besoin.
 */

export type FeedbackState = 'PUBLISHED' | 'SUBMITTED' | null

/** « inconnu » : intervenant absent des comptes validés (ou comptes non chargés). */
export type SectorFilter = Sector | 'inconnu'

export interface ImpactRow {
  id: string
  start: Date
  schoolName: string
  classTitle: string
  speakerName: string
  city: string
  sector: Sector | null
  /** Ligne « Classe » lisible du retour de l'école ; `null` = « Chiffres non renseignés ». */
  figures: ClassFigures | null
  /** Effectif « sur N » de la ligne « Classe » seulement (jamais l'effectif actuel de la classe). */
  classSize: number | null
  /** Effectif connu et présents ≤ effectif. */
  absent: number | null
  attendanceRate: number | null
  /** Présents > effectif déclaré : signalé, exclu du taux de présence. */
  inconsistent: boolean
  girlsShare: number | null
  /** Durée de la ligne « Classe » ; seule durée comptée. */
  durationMinutes: number | null
  /** Durée du créneau, affichée seulement à défaut, jamais comptée. */
  slotMinutes: number | null
  studentHours: number | null
  ratings: number[]
  averageRating: number | null
  schoolRating: number | null
  speakerRating: number | null
  /** Trois émotions les plus citées (tableau, export de la liste). */
  emotions: string[]
  /** Toutes les émotions des deux retours, avec le nombre de retours qui les citent (fiche, décision 158). */
  emotionCounts: { emotion: string; count: number }[]
  pupils: string[]
  schoolState: FeedbackState
  speakerState: FeedbackState
  /** Retours « Soumis » dont un chiffre compte (ligne « Classe » ou note). */
  submittedCounted: number
}

export interface ImpactFilters {
  city: string | null
  sector: SectorFilter | null
}

function latest(feedbacks: readonly FoundationFeedback[]): FoundationFeedback | undefined {
  return feedbacks.toSorted((a, b) => (parseIso(b.updatedAt)?.getTime() ?? 0) - (parseIso(a.updatedAt)?.getTime() ?? 0))[0]
}

function structured(feedback: FoundationFeedback | undefined) {
  if (feedback === undefined) return null
  const parsed = parseComment(feedback.comment)
  return parsed.kind === 'structured' ? parsed : null
}

/** Émotions des deux retours avec leur nombre de citations : fréquence décroissante, puis ordre alphabétique. */
export function emotionCounts(lists: readonly (readonly string[])[]): { emotion: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const list of lists) for (const emotion of new Set(list)) counts.set(emotion, (counts.get(emotion) ?? 0) + 1)
  return [...counts.entries()]
    .toSorted(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b, 'fr'))
    .map(([emotion, count]) => ({ emotion, count }))
}

/** Émotions des deux retours : fréquence décroissante, puis ordre alphabétique, 3 au plus. */
export function topEmotions(lists: readonly (readonly string[])[], max = 3): string[] {
  return emotionCounts(lists)
    .slice(0, max)
    .map(({ emotion }) => emotion)
}

function percent(part: number, whole: number): number | null {
  return whole > 0 ? Math.round((part / whole) * 100) : null
}

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

/** Heures-élèves : 2 décimales au plus (décision 162). */
function round2(value: number): number {
  return Math.round(value * 100) / 100
}

/** Une ligne par rencontre réalisée, avec ses deux retours (le plus récent de chaque auteur). */
export function buildImpactRow(
  meeting: FoundationMeeting,
  feedbacks: readonly FoundationFeedback[],
  sectors: ReadonlyMap<string, Sector>,
): ImpactRow | null {
  const start = parseIso(meeting.startAt)
  if (start === null) return null
  const school = latest(feedbacks.filter((feedback) => feedback.authorRole === 'SCHOOL'))
  const speaker = latest(feedbacks.filter((feedback) => feedback.authorRole === 'SPEAKER'))
  const schoolParsed = structured(school)
  const speakerParsed = structured(speaker)
  const figures = schoolParsed?.figures ?? null
  const classSize = figures?.classSize ?? null
  const present = figures?.present ?? null
  const inconsistent = present !== null && classSize !== null && present > classSize
  const sized = present !== null && classSize !== null && !inconsistent
  const girls = figures?.girls ?? null
  const boys = figures?.boys ?? null
  const durationMinutes = figures?.durationMinutes ?? null
  const end = parseIso(meeting.endAt)
  const slotMinutes = end !== null && end > start ? Math.round((end.getTime() - start.getTime()) / 60_000) : null
  const rated = [school, speaker].filter((feedback): feedback is FoundationFeedback => feedback !== undefined && feedback.rating !== null)
  const ratings = rated.map((feedback) => feedback.rating ?? 0)
  const counted = new Set<FoundationFeedback>(rated)
  if (figures !== null && school !== undefined) counted.add(school)
  return {
    id: meeting.id,
    start,
    schoolName: meeting.schoolName,
    classTitle: meeting.classTitle,
    speakerName: meeting.speakerName,
    city: meeting.schoolCity.trim(),
    sector: meeting.speakerId === null ? null : (sectors.get(meeting.speakerId) ?? null),
    figures,
    classSize,
    absent: sized ? classSize - present : null,
    attendanceRate: sized ? percent(present, classSize) : null,
    inconsistent,
    girlsShare: girls !== null && boys !== null ? percent(girls, girls + boys) : null,
    durationMinutes,
    slotMinutes,
    studentHours: present !== null && durationMinutes !== null ? round2((durationMinutes / 60) * present) : null,
    ratings,
    averageRating: ratings.length === 0 ? null : round1(ratings.reduce((sum, value) => sum + value, 0) / ratings.length),
    schoolRating: school?.rating ?? null,
    speakerRating: speaker?.rating ?? null,
    emotions: topEmotions([schoolParsed?.emotions ?? [], speakerParsed?.emotions ?? []]),
    emotionCounts: emotionCounts([schoolParsed?.emotions ?? [], speakerParsed?.emotions ?? []]),
    pupils: speakerParsed?.pupils ?? [],
    schoolState: school?.status ?? null,
    speakerState: speaker?.status ?? null,
    submittedCounted: [...counted].filter((feedback) => feedback.status === 'SUBMITTED').length,
  }
}

/** Rencontres réalisées dont le début est dans la période, triées par date décroissante. */
export function impactRows(
  meetings: readonly FoundationMeeting[],
  feedbacks: readonly FoundationFeedback[],
  sectors: ReadonlyMap<string, Sector>,
  period: Period,
): ImpactRow[] {
  const byMeeting = new Map<string, FoundationFeedback[]>()
  for (const feedback of feedbacks) byMeeting.set(feedback.meetingId, [...(byMeeting.get(feedback.meetingId) ?? []), feedback])
  return meetings
    .filter((meeting) => meeting.status === 'COMPLETED')
    .flatMap((meeting) => buildImpactRow(meeting, byMeeting.get(meeting.id) ?? [], sectors) ?? [])
    .filter((row) => row.start >= period.from && row.start < period.to)
    .toSorted((a, b) => b.start.getTime() - a.start.getTime() || a.id.localeCompare(b.id))
}

export function filterRows(rows: readonly ImpactRow[], filters: ImpactFilters): ImpactRow[] {
  return rows.filter(
    (row) =>
      (filters.city === null || row.city === filters.city) &&
      (filters.sector === null || (filters.sector === 'inconnu' ? row.sector === null : row.sector === filters.sector)),
  )
}

/** Villes présentes dans la période (ordre alphabétique français). */
export function cityOptions(rows: readonly ImpactRow[]): string[] {
  return [...new Set(rows.map((row) => row.city).filter(Boolean))].toSorted((a, b) => a.localeCompare(b, 'fr'))
}

export interface ImpactSummary {
  /** Rencontres réalisées (N) et rencontres avec chiffres (N_c). */
  meetings: number
  withFigures: number
  presences: number
  studentHours: number
  studentHoursBase: number
  attendanceRate: number | null
  attendanceBase: number
  girlsShare: number | null
  girlsBase: number
  averageRating: number | null
  ratingCount: number
  submittedCounted: number
}

/** Synthèse : sommes et taux pondérés (Σ ÷ Σ) sur les seules rencontres qui ont la donnée ; aucune extrapolation. */
export function summarize(rows: readonly ImpactRow[]): ImpactSummary {
  let presences = 0
  let studentHours = 0
  let studentHoursBase = 0
  let attended = 0
  let enrolled = 0
  let attendanceBase = 0
  let girls = 0
  let girlsAndBoys = 0
  let girlsBase = 0
  const ratings: number[] = []
  let withFigures = 0
  let submittedCounted = 0
  for (const row of rows) {
    ratings.push(...row.ratings)
    submittedCounted += row.submittedCounted
    const figures = row.figures
    if (figures === null) continue
    withFigures += 1
    presences += figures.present
    if (row.studentHours !== null) {
      studentHours += row.studentHours
      studentHoursBase += 1
    }
    if (row.attendanceRate !== null && row.classSize !== null) {
      attended += figures.present
      enrolled += row.classSize
      attendanceBase += 1
    }
    if (figures.girls !== null && figures.boys !== null && figures.girls + figures.boys > 0) {
      girls += figures.girls
      girlsAndBoys += figures.girls + figures.boys
      girlsBase += 1
    }
  }
  return {
    meetings: rows.length,
    withFigures,
    presences,
    studentHours: round2(studentHours),
    studentHoursBase,
    attendanceRate: percent(attended, enrolled),
    attendanceBase,
    girlsShare: percent(girls, girlsAndBoys),
    girlsBase,
    averageRating: ratings.length === 0 ? null : round1(ratings.reduce((sum, value) => sum + value, 0) / ratings.length),
    ratingCount: ratings.length,
    submittedCounted,
  }
}

const NUMBER = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

/** « 1 240 », « 52,5 » ; « — » pour une valeur absente. */
export function formatNumber(value: number | null): string {
  return value === null ? '—' : NUMBER.format(value)
}

export function formatPercent(value: number | null): string {
  return value === null ? '—' : `${value} %`
}

export function feedbackStateLabel(state: FeedbackState): string {
  return state === 'PUBLISHED' ? 'Validé' : state === 'SUBMITTED' ? 'Soumis' : 'Absent'
}

/** Toutes les rencontres réalisées, sans borne de période (fiche d'une rencontre). */
export function allImpactRows(
  meetings: readonly FoundationMeeting[],
  feedbacks: readonly FoundationFeedback[],
  sectors: ReadonlyMap<string, Sector>,
): ImpactRow[] {
  return impactRows(meetings, feedbacks, sectors, { kind: 'annee', from: new Date(0), to: new Date(8.64e15) })
}

/** Moyenne des heures-élèves des rencontres qui en ont (fiche : comparaison à la période, décision 158). */
export function averageStudentHours(rows: readonly ImpactRow[]): number | null {
  const values = rows.flatMap((row) => (row.studentHours === null ? [] : [row.studentHours]))
  return values.length === 0 ? null : round2(values.reduce((sum, value) => sum + value, 0) / values.length)
}

// ——— Graphiques d'ensemble (décision 159) ———

export interface MonthPoint {
  longLabel: string
  label: string
  initial: string
  meetings: number
  presences: number
  studentHours: number
  /** Σ présents ÷ Σ effectifs des rencontres à effectif cohérent ; `null` sans base. */
  attendanceRate: number | null
  attendanceBase: number
}

const MONTH_SHORT = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const MONTH_LONG = new Intl.DateTimeFormat('fr-FR', { month: 'long' })

function capitalize(value: string): string {
  return value.charAt(0).toLocaleUpperCase('fr-FR') + value.slice(1)
}

/** Séries par mois de la période : 3 mois (trimestre) ou 12 (année) ; un mois vide vaut 0, son taux `null`. */
export function monthlySeries(rows: readonly ImpactRow[], period: Period): MonthPoint[] {
  const count = period.kind === 'trimestre' ? 3 : 12
  const acc = Array.from({ length: count }, (_, offset) => {
    const month = new Date(period.from.getFullYear(), period.from.getMonth() + offset, 1)
    const long = MONTH_LONG.format(month)
    return {
      longLabel: long,
      label: capitalize(MONTH_SHORT.format(month)),
      initial: long.charAt(0).toLocaleUpperCase('fr-FR'),
      meetings: 0,
      presences: 0,
      studentHours: 0,
      attended: 0,
      enrolled: 0,
      attendanceBase: 0,
    }
  })
  for (const row of rows) {
    const index = (row.start.getFullYear() - period.from.getFullYear()) * 12 + row.start.getMonth() - period.from.getMonth()
    const point = acc[index]
    if (point === undefined) continue
    point.meetings += 1
    if (row.figures === null) continue
    point.presences += row.figures.present
    if (row.studentHours !== null) point.studentHours += row.studentHours
    if (row.attendanceRate !== null && row.classSize !== null) {
      point.attended += row.figures.present
      point.enrolled += row.classSize
      point.attendanceBase += 1
    }
  }
  return acc.map(({ attended, enrolled, studentHours, ...point }) => ({
    ...point,
    studentHours: round2(studentHours),
    attendanceRate: percent(attended, enrolled),
  }))
}

export interface GroupPoint {
  label: string
  meetings: number
  presences: number
  attendanceRate: number | null
  attendanceBase: number
}

/** Répartition par ville ou par secteur : présences décroissantes, puis libellé. */
export function groupRows(rows: readonly ImpactRow[], by: 'city' | 'sector'): GroupPoint[] {
  const groups = new Map<string, { meetings: number; presences: number; attended: number; enrolled: number; attendanceBase: number }>()
  for (const row of rows) {
    const label = by === 'city' ? row.city || 'Ville inconnue' : row.sector === null ? 'Secteur inconnu' : sectorOptionLabel(row.sector)
    const group = groups.get(label) ?? { meetings: 0, presences: 0, attended: 0, enrolled: 0, attendanceBase: 0 }
    group.meetings += 1
    if (row.figures !== null) {
      group.presences += row.figures.present
      if (row.attendanceRate !== null && row.classSize !== null) {
        group.attended += row.figures.present
        group.enrolled += row.classSize
        group.attendanceBase += 1
      }
    }
    groups.set(label, group)
  }
  return [...groups.entries()]
    .map(([label, group]) => ({
      label,
      meetings: group.meetings,
      presences: group.presences,
      attendanceRate: percent(group.attended, group.enrolled),
      attendanceBase: group.attendanceBase,
    }))
    .toSorted((a, b) => b.presences - a.presences || a.label.localeCompare(b.label, 'fr'))
}

// ——— Tri du tableau (décision 160) ———

export const SORT_KEYS = ['date', 'etablissement', 'intervenant', 'presents', 'presence', 'filles', 'heures', 'note'] as const
export type SortKey = (typeof SORT_KEYS)[number]
export type SortOrder = 'asc' | 'desc'

function sortValue(row: ImpactRow, key: SortKey): number | string | null {
  switch (key) {
    case 'date':
      return row.start.getTime()
    case 'etablissement':
      return `${row.schoolName} ${row.classTitle}`
    case 'intervenant':
      return row.speakerName
    case 'presents':
      return row.figures?.present ?? null
    case 'presence':
      return row.attendanceRate
    case 'filles':
      return row.girlsShare
    case 'heures':
      return row.studentHours
    case 'note':
      return row.averageRating
  }
}

/**
 * Tri stable : valeurs absentes toujours en bas, quel que soit le sens ; égalités départagées par date décroissante,
 * puis identifiant.
 */
export function sortRows(rows: readonly ImpactRow[], key: SortKey, order: SortOrder): ImpactRow[] {
  const sign = order === 'asc' ? 1 : -1
  return rows.toSorted((a, b) => {
    const left = sortValue(a, key)
    const right = sortValue(b, key)
    if (left === null || right === null) {
      if (left !== right) return left === null ? 1 : -1
    } else {
      const compared = typeof left === 'string' && typeof right === 'string' ? left.localeCompare(right, 'fr') : Number(left) - Number(right)
      if (compared !== 0) return compared * sign
    }
    return b.start.getTime() - a.start.getTime() || a.id.localeCompare(b.id)
  })
}
