import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../../test/helpers'
import { DEMO_FEEDBACKS, DEMO_MEETINGS, setupImpact } from '../../../test/impactFixtures'
import { freezeNow } from '../../../test/speakerFixtures'

beforeEach(freezeNow)
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function setup() {
  return setupImpact({ meetings: DEMO_MEETINGS, feedbacks: DEMO_FEEDBACKS })
}

function chart(name: string) {
  return within(screen.getByRole('region', { name }))
}

function values(name: string) {
  return chart(name)
    .getAllByRole('row')
    .slice(1)
    .map((row) => [...row.children].map((cell) => cell.textContent))
}

describe('Fiche d’impact d’une rencontre (F16.1)', () => {
  it('rencontre complète : graphiques avec libellé et valeurs, moyenne de la période, retour à la liste', async () => {
    setup()
    renderApp('/fondation/impact/m1?periode=annee', { token: true })

    expect(await screen.findByRole('heading', { level: 1, name: 'Lycée de Sor' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Impact des rencontres' })).toHaveAttribute('href', '/fondation/impact?periode=annee')
    expect(screen.getByRole('link', { name: 'Lire les retours de cette rencontre' })).toHaveAttribute('href', '/fondation/retours?onglet=tous&rencontre=m1')

    expect(chart('Présence').getByRole('img', { name: 'Présence : 30 présents, 2 absents, 94 %' })).toBeInTheDocument()
    expect(values('Présence')).toEqual([
      ['Présents', '30'],
      ['Effectif déclaré', '32'],
      ['Absents', '2'],
      ['Taux de présence', '94 %'],
    ])
    expect(chart('Filles et garçons').getByRole('img', { name: 'Filles et garçons : 16 filles (53 %), 14 garçons (47 %)' })).toBeInTheDocument()
    expect(chart('Temps passé').getByRole('img', { name: 'Heures-élèves : 45 pour cette rencontre, 45 en moyenne sur la période' })).toBeInTheDocument()
    expect(chart('Notes').getByRole('img', { name: 'Notes : école Pas de note, intervenant 5 / 5 · Inoubliable' })).toBeInTheDocument()
    expect(chart('Émotions citées').getByRole('img', { name: 'Émotions citées : Fierté (les deux retours), Gratitude (un retour), Joie (un retour)' })).toBeInTheDocument()
    expect(chart('Les élèves étaient').getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Curieux', 'Attentifs'])
  })

  it('sans ligne « Classe » : message, puis notes, émotions et ambiance', async () => {
    setup()
    renderApp('/fondation/impact/m3', { token: true })
    expect(await screen.findByText('Chiffres non renseignés : le retour de l’établissement ne contient pas la ligne « Classe ».')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Présence' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Temps passé' })).not.toBeInTheDocument()
    expect(chart('Notes').getByRole('img', { name: 'Notes : école Pas de note, intervenant 4 / 5 · Très bien' })).toBeInTheDocument()
    expect(screen.getByText('Secteur inconnu')).toBeInTheDocument()
  })

  it('présents > effectif : incohérent, sans barre', async () => {
    setup()
    renderApp('/fondation/impact/m5', { token: true })
    expect(await screen.findByText('Incohérent : 40 présents pour 35 déclarés. Rencontre exclue du taux de présence.')).toBeInTheDocument()
    expect(chart('Présence').queryByRole('img')).not.toBeInTheDocument()
  })

  it('sans « sur N » ni durée : effectif non déclaré, durée du créneau à part, pas d’heures-élèves', async () => {
    setup()
    renderApp('/fondation/impact/m4', { token: true })
    expect(await screen.findByRole('img', { name: 'Présence : 20 présents, effectif non déclaré' })).toBeInTheDocument()
    expect(screen.getByText('Effectif non déclaré dans le retour : ni absents ni taux de présence.')).toBeInTheDocument()
    expect(screen.getByText('Durée du créneau : 2 h, non comptée.')).toBeInTheDocument()
    expect(chart('Temps passé').queryByRole('img')).not.toBeInTheDocument()
  })

  it('identifiant inconnu ou rencontre non réalisée : « Rencontre introuvable »', async () => {
    setup()
    renderApp('/fondation/impact/m6', { token: true })
    expect(await screen.findByRole('heading', { level: 1, name: 'Rencontre introuvable' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '← Impact des rencontres' })).toHaveAttribute('href', '/fondation/impact')
  })

  it('exporte une ligne CSV (toutes les émotions) après avertissement, nom de fichier daté', async () => {
    const files: { name: string; blob: Blob }[] = []
    let last: Blob | null = null
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn<(blob: Blob) => string>((blob) => ((last = blob), 'blob:fiche')), revokeObjectURL: vi.fn<() => void>() }))
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(this: HTMLAnchorElement) {
      if (last !== null) files.push({ name: this.download, blob: last })
    })
    setup()
    const { user } = renderApp('/fondation/impact/m1', { token: true })

    await user.click(await screen.findByRole('button', { name: 'Exporter cette rencontre' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Exporter les données ?' }))
    expect(dialog.getByText(/de 1 rencontre,/)).toBeInTheDocument()
    await user.click(dialog.getByRole('button', { name: 'Télécharger le CSV' }))
    expect(files.map((file) => file.name)).toEqual(['impact-rencontre-2026-11-10.csv'])
    const lines = (await (files[0] as { blob: Blob }).blob.text()).split('\r\n')
    expect(lines).toHaveLength(3)
    expect(lines[1]).toContain('Fierté, Gratitude, Joie')
  })
})
