import { describe, expect, it } from 'vitest'
import { periodBounds } from '../../../lib/period'
import type { Sector } from '../../../lib/referenceData'
import { AWA, DEMO_FEEDBACKS, DEMO_MEETINGS, MOUSSA } from '../../../test/impactFixtures'
import { readFoundationFeedback, type FoundationFeedback } from '../feedbacks/foundationFeedbacksData'
import { readFoundationMeeting, type FoundationMeeting } from '../meetings/foundationMeetingsData'
import { CSV_COLUMNS, impactCsv, listFileName, numberCell, rowFileName, textCell } from './impactCsv'
import { impactRows, type ImpactRow } from './impactModel'

const NOW = new Date('2026-11-24T08:00:00+01:00')
const YEAR = periodBounds('annee', NOW)
const SECTORS = new Map<string, Sector>([
  [AWA.id, 'DIGITAL'],
  [MOUSSA.id, 'HEALTH'],
])
const ROWS = impactRows(
  DEMO_MEETINGS.map(readFoundationMeeting).filter((meeting): meeting is FoundationMeeting => meeting !== null),
  DEMO_FEEDBACKS.map(readFoundationFeedback).filter((feedback): feedback is FoundationFeedback => feedback !== null),
  SECTORS,
  YEAR,
)

function find(id: string): ImpactRow {
  const found = ROWS.find((row) => row.id === id)
  if (found === undefined) throw new Error(id)
  return found
}

/** Ligne de données d'un CSV d'une seule rencontre, découpée en cellules (aucune cellule citée ici). */
function dataCells(row: ImpactRow): string[] {
  return (impactCsv([row]).slice(1).split('\r\n')[1] ?? '').split(';')
}

describe('Export CSV de l’impact (F16.1)', () => {
  it('écrit le BOM, « ; », CRLF et les 26 colonnes dans l’ordre', () => {
    const text = impactCsv(ROWS)
    expect(text.startsWith('﻿')).toBe(true)
    expect(text.endsWith('\r\n')).toBe(true)
    const lines = text.slice(1).split('\r\n')
    expect(lines).toHaveLength(ROWS.length + 2)
    expect((lines[0] ?? '').split(';')).toEqual([
      'Date',
      'Heure de début',
      'Établissement',
      'Classe',
      'Ville',
      'Intervenant',
      'Secteur',
      'Chiffres',
      'Présents',
      'Effectif déclaré',
      'Absents',
      'Taux de présence (%)',
      'Cohérence',
      'Filles',
      'Garçons',
      'Part de filles (%)',
      'Âge moyen',
      'Durée (min)',
      'Heures-élèves',
      'Note école',
      'Note intervenant',
      'Note moyenne',
      'Émotions les plus citées',
      'Les élèves étaient',
      'Retour école',
      'Retour intervenant',
    ])
    expect(CSV_COLUMNS).toHaveLength(26)
  })

  it('formate une rencontre complète : date lisible, nombres, cellules vides pour l’inconnu', () => {
    const line = dataCells(find('m1'))
    expect(line.slice(0, 6)).toEqual(['10/11/2026', '09:00', 'Lycée de Sor', 'Terminale S2', 'Saint-Louis', 'Awa Ndiaye'])
    expect(line[6]).toMatch(/Numérique/)
    expect(line.slice(7, 13)).toEqual(['renseignés', '30', '32', '2', '94', ''])
    expect(line.slice(13)).toEqual(['16', '14', '53', '17', '90', '45', '', '5', '5', 'Fierté, Gratitude, Joie', 'Curieux, Attentifs', 'Validé', 'Soumis'])
  })

  it('laisse vides les chiffres absents et signale l’incohérence', () => {
    expect(dataCells(find('m3')).slice(6, 12)).toEqual(['Secteur inconnu', 'non renseignés', '', '', '', ''])
    expect(dataCells(find('m5')).slice(8, 13)).toEqual(['40', '35', '', '', 'présents > effectif'])
    const noSize = dataCells(find('m4'))
    expect(noSize.slice(8, 12)).toEqual(['20', '', '', ''])
    expect(noSize[17]).toBe('')
    expect(noSize[18]).toBe('')
  })

  it('virgule décimale (2 décimales au plus) et protection contre les formules', () => {
    expect(numberCell(52.5)).toBe('52,5')
    expect(numberCell(1 / 3)).toBe('0,33')
    expect(numberCell(1240)).toBe('1240')
    expect(textCell('=HYPERLINK("http://x")')).toBe('\'=HYPERLINK("http://x")')
    expect(textCell('+33')).toBe("'+33")
    expect(textCell('-1')).toBe("'-1")
    expect(textCell('@SOMME')).toBe("'@SOMME")
    expect(textCell('\tTab')).toBe("'\tTab")
    expect(textCell('Lycée')).toBe('Lycée')
    const evil = { ...find('m1'), schoolName: '=1+1', classTitle: 'Terminale; "S2"' }
    const line = impactCsv([evil]).slice(1).split('\r\n')[1] ?? ''
    expect(line).toContain(";'=1+1;")
    expect(line).toContain(';"Terminale; ""S2""";')
  })

  it('n’exporte ni récit ni coordonnées', () => {
    expect(impactCsv(ROWS, true)).not.toMatch(/Moment marquant|Une classe attentive|Une question sur les études|@|Sénégal/)
  })

  it('nomme le fichier par période, sans donnée sensible', () => {
    expect(listFileName(periodBounds('annee', NOW))).toBe('impact-rencontres-2026.csv')
    expect(listFileName(periodBounds('trimestre', NOW))).toBe('impact-rencontres-2026-T4.csv')
    expect(listFileName(periodBounds('trimestre', new Date('2026-02-10T10:00:00+01:00')))).toBe('impact-rencontres-2026-T1.csv')
    expect(listFileName(periodBounds('trimestre', new Date('2026-07-01T00:00:00+01:00')))).toBe('impact-rencontres-2026-T3.csv')
    expect(rowFileName(find('m1'))).toBe('impact-rencontre-2026-11-10.csv')
  })
})
