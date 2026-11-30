import { describe, expect, it } from 'vitest'
import { periodBounds } from '../../../lib/period'
import type { Sector } from '../../../lib/referenceData'
import { AWA, DEMO_FEEDBACKS, DEMO_MEETINGS, MOUSSA } from '../../../test/impactFixtures'
import { readFoundationFeedback, type FoundationFeedback } from '../feedbacks/foundationFeedbacksData'
import { readFoundationMeeting, type FoundationMeeting } from '../meetings/foundationMeetingsData'
import { averageStudentHours, cityOptions, filterRows, groupRows, impactRows, monthlySeries, sortRows, summarize, topEmotions, type ImpactRow } from './impactModel'

const NOW = new Date('2026-11-24T08:00:00+01:00')
const QUARTER = periodBounds('trimestre', NOW)
const YEAR = periodBounds('annee', NOW)
const SECTORS = new Map<string, Sector>([
  [AWA.id, 'DIGITAL'],
  [MOUSSA.id, 'HEALTH'],
])

const MEETINGS = DEMO_MEETINGS.map(readFoundationMeeting).filter((meeting): meeting is FoundationMeeting => meeting !== null)
const FEEDBACKS = DEMO_FEEDBACKS.map(readFoundationFeedback).filter((feedback): feedback is FoundationFeedback => feedback !== null)

function row(rows: ReturnType<typeof impactRows>, id: string) {
  const found = rows.find((candidate) => candidate.id === id)
  if (found === undefined) throw new Error(`Rencontre ${id} absente`)
  return found
}

describe('Impact des rencontres : une rencontre (F16)', () => {
  const rows = impactRows(MEETINGS, FEEDBACKS, SECTORS, YEAR)

  it('ne garde que les rencontres réalisées de la période, de la plus récente à la plus ancienne', () => {
    expect(rows.map((candidate) => candidate.id)).toEqual(['m1', 'm3', 'm2', 'm5', 'm4'])
    expect(impactRows(MEETINGS, FEEDBACKS, SECTORS, QUARTER).map((candidate) => candidate.id)).toEqual(['m1', 'm3', 'm2'])
  })

  it('calcule absents, présence, part de filles, heures-élèves, note et émotions d’une rencontre complète', () => {
    expect(row(rows, 'm1')).toMatchObject({
      classSize: 32,
      absent: 2,
      attendanceRate: 94,
      inconsistent: false,
      girlsShare: 53,
      durationMinutes: 90,
      studentHours: 45,
      ratings: [5],
      averageRating: 5,
      emotions: ['Fierté', 'Gratitude', 'Joie'],
      pupils: ['Curieux', 'Attentifs'],
      sector: 'DIGITAL',
      city: 'Saint-Louis',
      schoolState: 'PUBLISHED',
      speakerState: 'SUBMITTED',
      submittedCounted: 1,
    })
  })

  it('absents = 0 : présence de 100 %, sans part de filles si elles ne sont pas indiquées', () => {
    expect(row(rows, 'm2')).toMatchObject({ absent: 0, attendanceRate: 100, girlsShare: null, studentHours: 50, averageRating: null, speakerState: null })
  })

  it('sans ligne « Classe » : chiffres non renseignés, mais note, émotions et statuts gardés', () => {
    expect(row(rows, 'm3')).toMatchObject({ figures: null, absent: null, attendanceRate: null, studentHours: null, averageRating: 4, sector: null })
  })

  it('sans « sur N » : effectif, absents et présence « — » (jamais l’effectif actuel) ; sans durée : pas d’heures-élèves', () => {
    expect(row(rows, 'm4')).toMatchObject({ classSize: null, absent: null, attendanceRate: null, durationMinutes: null, studentHours: null, slotMinutes: 120 })
  })

  it('présents > effectif : signalé incohérent et exclu du taux de présence', () => {
    expect(row(rows, 'm5')).toMatchObject({ inconsistent: true, absent: null, attendanceRate: null, studentHours: 40 })
  })

  it('classe les émotions par fréquence, puis dans l’ordre alphabétique, 3 au plus', () => {
    expect(topEmotions([['Joie', 'Fierté', 'Espoir'], ['Fierté', 'Utilité', 'Espoir']])).toEqual(['Espoir', 'Fierté', 'Joie'])
    expect(topEmotions([['Joie', 'Joie'], []])).toEqual(['Joie'])
  })
})

describe('Impact des rencontres : synthèse et filtres (F16)', () => {
  it('somme et pondère sur les seules rencontres qui ont la donnée (trimestre)', () => {
    expect(summarize(impactRows(MEETINGS, FEEDBACKS, SECTORS, QUARTER))).toEqual({
      meetings: 3,
      withFigures: 2,
      presences: 55,
      studentHours: 95,
      studentHoursBase: 2,
      attendanceRate: 96,
      attendanceBase: 2,
      girlsShare: 53,
      girlsBase: 1,
      averageRating: 4.5,
      ratingCount: 2,
      submittedCounted: 2,
    })
  })

  it('exclut les effectifs absents ou incohérents et les durées absentes (année)', () => {
    expect(summarize(impactRows(MEETINGS, FEEDBACKS, SECTORS, YEAR))).toMatchObject({
      meetings: 5,
      withFigures: 4,
      presences: 115,
      studentHours: 135,
      studentHoursBase: 3,
      attendanceRate: 96,
      attendanceBase: 2,
      girlsShare: 52,
      girlsBase: 2,
    })
    expect(summarize([])).toMatchObject({ meetings: 0, withFigures: 0, attendanceRate: null, girlsShare: null, averageRating: null })
  })

  it('filtre par ville et par secteur, « Secteur inconnu » compris', () => {
    const rows = impactRows(MEETINGS, FEEDBACKS, SECTORS, YEAR)
    expect(cityOptions(rows)).toEqual(['Dakar', 'Saint-Louis', 'Thiès'])
    expect(filterRows(rows, { city: 'Dakar', sector: null }).map((candidate) => candidate.id)).toEqual(['m2', 'm5'])
    expect(filterRows(rows, { city: null, sector: 'DIGITAL' }).map((candidate) => candidate.id)).toEqual(['m1', 'm4'])
    expect(filterRows(rows, { city: null, sector: 'inconnu' }).map((candidate) => candidate.id)).toEqual(['m3'])
    expect(filterRows(rows, { city: 'Dakar', sector: 'DIGITAL' })).toEqual([])
  })

  it('sans les comptes, tous les secteurs sont inconnus', () => {
    expect(impactRows(MEETINGS, FEEDBACKS, new Map(), QUARTER).every((candidate) => candidate.sector === null)).toBe(true)
  })
})

function ids(rows: readonly ImpactRow[]): string[] {
  return rows.map((candidate) => candidate.id)
}

describe('Impact des rencontres : graphiques d’ensemble et tri (F16.1)', () => {
  const year = impactRows(MEETINGS, FEEDBACKS, SECTORS, YEAR)

  it('séries par mois : 12 mois sur l’année, 3 sur le trimestre, mois vides à 0, taux « — » sans base', () => {
    const months = monthlySeries(year, YEAR)
    expect(months).toHaveLength(12)
    expect(months.map((point) => point.presences)).toEqual([0, 0, 20, 0, 0, 40, 0, 0, 0, 25, 30, 0])
    expect(months.map((point) => point.studentHours)).toEqual([0, 0, 0, 0, 0, 40, 0, 0, 0, 50, 45, 0])
    expect(months.map((point) => point.attendanceRate)).toEqual([null, null, null, null, null, null, null, null, null, 100, 94, null])
    expect(months[10]).toMatchObject({ longLabel: 'novembre', initial: 'N', meetings: 2, attendanceBase: 1 })
    expect(monthlySeries(impactRows(MEETINGS, FEEDBACKS, SECTORS, QUARTER), QUARTER).map((point) => point.longLabel)).toEqual([
      'octobre',
      'novembre',
      'décembre',
    ])
  })

  it('regroupe par ville et par secteur (présences décroissantes, « Secteur inconnu » compris)', () => {
    expect(groupRows(year, 'city')).toEqual([
      { label: 'Dakar', meetings: 2, presences: 65, attendanceRate: 100, attendanceBase: 1 },
      { label: 'Saint-Louis', meetings: 2, presences: 50, attendanceRate: 94, attendanceBase: 1 },
      { label: 'Thiès', meetings: 1, presences: 0, attendanceRate: null, attendanceBase: 0 },
    ])
    expect(groupRows(year, 'sector').map((group) => [group.label, group.presences])).toEqual([
      [expect.stringContaining('Santé'), 65],
      [expect.stringMatching(/Numérique/), 50],
      ['Secteur inconnu', 0],
    ])
  })

  it('moyenne des heures-élèves sur les rencontres qui en ont', () => {
    expect(averageStudentHours(year)).toBe(45)
    expect(averageStudentHours([])).toBeNull()
  })

  it('trie chaque colonne, valeurs absentes toujours en bas, égalités départagées par date puis identifiant', () => {
    expect(ids(sortRows(year, 'date', 'desc'))).toEqual(['m1', 'm3', 'm2', 'm5', 'm4'])
    expect(ids(sortRows(year, 'date', 'asc'))).toEqual(['m4', 'm5', 'm2', 'm3', 'm1'])
    expect(ids(sortRows(year, 'presents', 'desc'))).toEqual(['m5', 'm1', 'm2', 'm4', 'm3'])
    expect(ids(sortRows(year, 'presents', 'asc'))).toEqual(['m4', 'm2', 'm1', 'm5', 'm3'])
    expect(ids(sortRows(year, 'heures', 'asc'))).toEqual(['m5', 'm1', 'm2', 'm3', 'm4'])
    expect(ids(sortRows(year, 'note', 'desc'))).toEqual(['m1', 'm3', 'm2', 'm5', 'm4'])
    // Établissements homonymes (« Lycée de Sor » m1 et m4, « Lycée de Yoff » m2 et m5) : date décroissante.
    expect(ids(sortRows(year, 'etablissement', 'asc'))).toEqual(['m3', 'm1', 'm4', 'm2', 'm5'])
    expect(ids(sortRows(year, 'etablissement', 'desc'))).toEqual(['m2', 'm5', 'm1', 'm4', 'm3'])
    const twins = [row(year, 'm1'), { ...row(year, 'm1'), id: 'm0' }]
    expect(ids(sortRows(twins, 'presents', 'desc'))).toEqual(['m0', 'm1'])
    expect(ids(sortRows(twins, 'presents', 'asc'))).toEqual(['m0', 'm1'])
  })
})
