import { foundationFeedbackJson } from './feedbackFixtures'
import { foundationMeetingJson, setupFoundationMeetings, type FoundationMeetingJson, type Handler } from './foundationMeetingsFixtures'
import { pagedHandler } from './helpers'

/** Intervenants de la démonstration (identifiant du compte = `speaker.id` des rencontres). */
export const AWA = { id: 'e1600000-0000-4000-8000-000000000001', fullName: 'Awa Ndiaye', sector: 'DIGITAL' }
export const MOUSSA = { id: 'e1600000-0000-4000-8000-000000000002', fullName: 'Moussa Fall', sector: 'HEALTH' }
/** Intervenant sans compte validé : « Secteur inconnu ». */
export const ANONYME = { id: 'e1600000-0000-4000-8000-000000000003', fullName: 'Cheikh Sy', sector: null }

type Speaker = typeof AWA | typeof ANONYME

/** Compte intervenant validé (`GET /api/foundation/accounts?role=SPEAKER&status=VALIDATED`). */
export function speakerAccountJson(speaker: Speaker) {
  return {
    id: speaker.id,
    email: `${speaker.id.slice(-4)}@exemple.test`,
    role: 'SPEAKER',
    status: 'VALIDATED',
    rejectionReason: null,
    createdAt: '2026-01-10T09:00:00+01:00',
    decidedAt: '2026-01-11T09:00:00+01:00',
    profile: { type: 'SPEAKER', fullName: speaker.fullName, city: 'Dakar', country: 'Sénégal', skills: [], sector: speaker.sector },
  }
}

/** Rencontre réalisée de la démonstration (janvier à décembre 2026). */
export function completedMeeting(
  id: string,
  start: string,
  options: { end?: string; school?: string; city?: string; classTitle?: string; speaker?: Speaker } = {},
) {
  const speaker = options.speaker ?? AWA
  return foundationMeetingJson({
    id,
    start,
    end: options.end ?? start.replace(/T(\d{2})/, (_match, hour: string) => `T${String(Number(hour) + 2).padStart(2, '0')}`),
    status: 'COMPLETED',
    speakerDecision: 'VALIDATED',
    foundationDecision: 'VALIDATED',
    speakerId: speaker.id,
    school: { name: options.school ?? 'Lycée de Sor', city: options.city ?? 'Saint-Louis', country: 'Sénégal' },
    schoolClass: { title: options.classTitle ?? 'Terminale S2', studentCount: 40 },
    speaker: { id: speaker.id, fullName: speaker.fullName, city: 'Dakar', country: 'Sénégal', skills: [] },
  })
}

/** Commentaire de l'école au format de F9 (ligne « Classe » facultative). */
export function schoolComment(figures: string | null, emotions = 'Fierté, Joie') {
  return [figures === null ? null : `[Classe] ${figures}`, `[Émotions] ${emotions}`, '[Moment marquant] Une classe attentive.'].filter(Boolean).join('\n\n')
}

export function speakerComment(pupils = 'Curieux, Attentifs', emotions = 'Fierté, Gratitude') {
  return [`[Les élèves étaient] ${pupils}`, `[Émotions] ${emotions}`, '[Moment marquant] Une question sur les études.'].join('\n\n')
}

export function schoolFeedback(meetingId: string, start: string, comment: string, overrides: Record<string, unknown> = {}) {
  return foundationFeedbackJson({ id: `${meetingId}-ecole`, meetingId, startAt: start, authorRole: 'SCHOOL', comment, ...overrides })
}

export function speakerFeedback(meetingId: string, start: string, rating: number | null, overrides: Record<string, unknown> = {}) {
  return foundationFeedbackJson({ id: `${meetingId}-intervenant`, meetingId, startAt: start, authorRole: 'SPEAKER', rating, comment: speakerComment(), ...overrides })
}

/** Espace Fondation simulé pour la page Impact : rencontres, retours (tous) et comptes intervenants validés. */
export function setupImpact({
  meetings,
  feedbacks,
  accounts = [speakerAccountJson(AWA), speakerAccountJson(MOUSSA)],
  extra = {},
}: {
  meetings: FoundationMeetingJson[]
  feedbacks: Record<string, unknown>[]
  accounts?: unknown[]
  extra?: Record<string, Handler>
}) {
  return setupFoundationMeetings({
    meetings,
    extra: {
      'GET /api/foundation/feedbacks': pagedHandler(() => feedbacks),
      'GET /api/foundation/accounts': pagedHandler(() => accounts),
      ...extra,
    },
  })
}

export const M1 = '2026-11-10T09:00:00+01:00'
export const M2 = '2026-10-20T10:00:00+01:00'
export const M3 = '2026-11-02T14:00:00+01:00'
export const M4 = '2026-03-05T09:00:00+01:00'
export const M5 = '2026-06-15T09:00:00+01:00'

/** Jeu de démonstration (maintenant = 24 novembre 2026) : trimestre m1, m3, m2 ; année m1 à m5. */
export const DEMO_MEETINGS = [
  completedMeeting('m1', M1, { city: 'Saint-Louis', speaker: AWA }),
  completedMeeting('m2', M2, { school: 'Lycée de Yoff', city: 'Dakar', speaker: MOUSSA }),
  completedMeeting('m3', M3, { school: 'CEM de Thiès', city: 'Thiès', speaker: ANONYME }),
  completedMeeting('m4', M4, { city: 'Saint-Louis', speaker: AWA }),
  completedMeeting('m5', M5, { school: 'Lycée de Yoff', city: 'Dakar', speaker: MOUSSA }),
  // Non réalisée et année précédente : hors de la page.
  foundationMeetingJson({ id: 'm6', start: '2026-11-20T09:00:00+01:00', end: '2026-11-20T11:00:00+01:00', status: 'CONFIRMED' }),
  completedMeeting('m7', '2025-12-15T09:00:00+01:00'),
]

export const DEMO_FEEDBACKS = [
  schoolFeedback('m1', M1, schoolComment('30 présents sur 32 · 16 filles · 14 garçons · âge moyen 17 ans · durée 1 h 30'), { status: 'PUBLISHED' }),
  speakerFeedback('m1', M1, 5, { status: 'SUBMITTED' }),
  schoolFeedback('m2', M2, schoolComment('25 présents sur 25 · durée 2 h', 'Joie'), { status: 'SUBMITTED' }),
  schoolFeedback('m3', M3, schoolComment(null), { status: 'PUBLISHED' }),
  speakerFeedback('m3', M3, 4, { status: 'PUBLISHED' }),
  schoolFeedback('m4', M4, schoolComment('20 présents · 10 filles · 10 garçons'), { status: 'PUBLISHED' }),
  schoolFeedback('m5', M5, schoolComment('40 présents sur 35 · durée 1 h'), { status: 'PUBLISHED' }),
  schoolFeedback('m6', '2026-11-20T09:00:00+01:00', schoolComment('10 présents sur 10'), { status: 'SUBMITTED' }),
]

