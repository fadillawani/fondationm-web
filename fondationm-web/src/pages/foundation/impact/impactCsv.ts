import type { Period } from '../../../lib/period'
import { sectorOptionLabel } from '../../../lib/referenceData'
import { feedbackStateLabel, type ImpactRow } from './impactModel'

/**
 * Export CSV de l'impact (F16.1, décision 162) : Excel en français (UTF-8 avec BOM, « ; », CRLF, virgule décimale,
 * dates jj/mm/aaaa), cellule vide pour une valeur inconnue, protection contre les formules. Aucun récit, aucun nom
 * d'élève, ni e-mail ni téléphone : seulement les chiffres de la ligne « Classe », les notes, les émotions et
 * l'ambiance, avec les noms de l'établissement, de la classe et de l'intervenant.
 */

type Cell = string | number | null

const pad = (value: number) => String(value).padStart(2, '0')

function dateCell(date: Date): string {
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`
}

function timeCell(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Nombre au format français : virgule décimale, 2 décimales au plus, pas de séparateur de milliers. */
export function numberCell(value: number): string {
  return String(Math.round(value * 100) / 100).replace('.', ',')
}

/** Texte protégé : apostrophe devant =, +, -, @, tabulation ou retour chariot (injection de formules). */
export function textCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

function serialize(cell: Cell): string {
  if (cell === null) return ''
  const raw = typeof cell === 'number' ? numberCell(cell) : textCell(cell)
  return /[";\r\n]/.test(raw) ? `"${raw.replaceAll('"', '""')}"` : raw
}

/** Colonnes exportées, dans l'ordre (26). */
export const CSV_COLUMNS: readonly [string, (row: ImpactRow, allEmotions: boolean) => Cell][] = [
  ['Date', (row) => dateCell(row.start)],
  ['Heure de début', (row) => timeCell(row.start)],
  ['Établissement', (row) => row.schoolName],
  ['Classe', (row) => row.classTitle || null],
  ['Ville', (row) => row.city || null],
  ['Intervenant', (row) => row.speakerName],
  ['Secteur', (row) => (row.sector === null ? 'Secteur inconnu' : sectorOptionLabel(row.sector))],
  ['Chiffres', (row) => (row.figures === null ? 'non renseignés' : 'renseignés')],
  ['Présents', (row) => row.figures?.present ?? null],
  ['Effectif déclaré', (row) => row.classSize],
  ['Absents', (row) => row.absent],
  ['Taux de présence (%)', (row) => row.attendanceRate],
  ['Cohérence', (row) => (row.inconsistent ? 'présents > effectif' : null)],
  ['Filles', (row) => row.figures?.girls ?? null],
  ['Garçons', (row) => row.figures?.boys ?? null],
  ['Part de filles (%)', (row) => row.girlsShare],
  ['Âge moyen', (row) => row.figures?.averageAge ?? null],
  ['Durée (min)', (row) => row.durationMinutes],
  ['Heures-élèves', (row) => row.studentHours],
  ['Note école', (row) => row.schoolRating],
  ['Note intervenant', (row) => row.speakerRating],
  ['Note moyenne', (row) => row.averageRating],
  ['Émotions les plus citées', (row, all) => (all ? row.emotionCounts.map(({ emotion }) => emotion) : row.emotions).join(', ') || null],
  ['Les élèves étaient', (row) => row.pupils.join(', ') || null],
  ['Retour école', (row) => feedbackStateLabel(row.schoolState)],
  ['Retour intervenant', (row) => feedbackStateLabel(row.speakerState)],
]

/** CSV complet, BOM compris ; `allEmotions` : toutes les émotions (fiche) au lieu des trois premières (liste). */
export function impactCsv(rows: readonly ImpactRow[], allEmotions = false): string {
  const lines = [CSV_COLUMNS.map(([header]) => serialize(header)).join(';')]
  for (const row of rows) lines.push(CSV_COLUMNS.map(([, read]) => serialize(read(row, allEmotions))).join(';'))
  return `﻿${lines.join('\r\n')}\r\n`
}

/** Nom de fichier neutre, sans établissement, intervenant, ville ni filtre. */
export function listFileName(period: Period): string {
  const year = period.from.getFullYear()
  return period.kind === 'trimestre' ? `impact-rencontres-${year}-T${Math.floor(period.from.getMonth() / 3) + 1}.csv` : `impact-rencontres-${year}.csv`
}

export function rowFileName(row: ImpactRow): string {
  return `impact-rencontre-${row.start.getFullYear()}-${pad(row.start.getMonth() + 1)}-${pad(row.start.getDate())}.csv`
}
