import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { donorMe } from '../../../test/donorFixtures'
import { errorResponse, jsonResponse, makeMe, mockApi, renderApp } from '../../../test/helpers'
import { DEMO_FEEDBACKS, DEMO_MEETINGS, setupImpact } from '../../../test/impactFixtures'
import { freezeNow } from '../../../test/speakerFixtures'

beforeEach(freezeNow)
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function desktop() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('min-width: 1024px'),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

function setup(options: Partial<Parameters<typeof setupImpact>[0]> = {}) {
  return setupImpact({ meetings: DEMO_MEETINGS, feedbacks: DEMO_FEEDBACKS, ...options })
}

async function synthesis() {
  return within(await screen.findByRole('region', { name: 'Synthèse' }))
}

function card(summary: ReturnType<typeof within>, label: string) {
  return summary.getByText(label).closest('li') as HTMLElement
}

/** Téléchargements interceptés : contenu du Blob et nom de fichier. */
function captureDownloads() {
  const files: { name: string; blob: Blob }[] = []
  let last: Blob | null = null
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn<(blob: Blob) => string>((blob) => ((last = blob), 'blob:impact')), revokeObjectURL: vi.fn<() => void>() }))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(this: HTMLAnchorElement) {
    if (last !== null) files.push({ name: this.download, blob: last })
  })
  return files
}

describe('Impact des rencontres (Fondation, F16)', () => {
  it('synthétise le trimestre, signale les retours « Soumis » comptés et charge chaque liste une seule fois', async () => {
    const { calls } = setup()
    renderApp('/fondation/impact', { token: true })

    expect(await screen.findByRole('heading', { level: 1, name: 'Impact des rencontres' })).toBeInTheDocument()
    const summary = await synthesis()
    expect(card(summary, 'rencontres avec chiffres')).toHaveTextContent('2 / 3rencontres avec chiffresréalisées sur la période')
    expect(card(summary, 'présences cumulées')).toHaveTextContent('55présences cumuléessur 2 rencontres avec chiffres')
    expect(card(summary, 'heures-élèves')).toHaveTextContent('95heures-élèvessur 2 rencontres à durée renseignée')
    expect(card(summary, 'taux de présence')).toHaveTextContent('96 %taux de présencesur 2 rencontres à effectif déclaré')
    expect(card(summary, 'part de filles')).toHaveTextContent('53 %part de fillessur 1 rencontre (filles et garçons indiqués)')
    expect(card(summary, 'note moyenne')).toHaveTextContent('4,5 / 5note moyennesur 2 notes')
    expect(summary.getByText('Ces totaux comptent 2 retours encore « Soumis », pas encore validés par la Fondation M.')).toBeInTheDocument()

    expect(calls('GET', '/api/foundation/meetings')).toHaveLength(1)
    expect(calls('GET', '/api/foundation/feedbacks')).toHaveLength(1)
    // Les autres appels aux comptes (PENDING) sont la pastille de la barre latérale, déjà existante.
    const validated = calls('GET', '/api/foundation/accounts')
      .map((request) => Object.fromEntries(new URL(request.url).searchParams))
      .filter((query) => query.status === 'VALIDATED')
    expect(validated).toEqual([{ role: 'SPEAKER', status: 'VALIDATED', page: '0', size: '100' }])
  })

  it('montre les 5 graphiques d’ensemble avec leurs valeurs ; mois vides à 0 et taux « — » sans base', async () => {
    setup()
    renderApp('/fondation/impact?periode=annee', { token: true })

    const charts = within(await screen.findByRole('region', { name: 'Où et quand' }))
    expect(charts.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Présences par mois',
      'Heures-élèves par mois',
      'Taux de présence par mois (%)',
      'Par ville',
      'Par secteur de l’intervenant',
    ])
    const presences = charts.getByRole('img', { name: /^Présences par mois :/ }).getAttribute('aria-label') ?? ''
    expect(presences).toContain('janvier 0')
    expect(presences).toContain('mars 20')
    expect(presences).toContain('juin 40')
    expect(presences).toContain('novembre 30')
    const rates = charts.getByRole('img', { name: /^Taux de présence par mois :/ }).getAttribute('aria-label') ?? ''
    expect(rates).toContain('janvier —')
    expect(rates).toContain('juin —')
    expect(rates).toContain('octobre 100 %')
    const cities = charts.getByRole('img', { name: /^Par ville :/ }).getAttribute('aria-label') ?? ''
    expect(cities).toMatch(/^Par ville : Dakar, 65 présences · 2 rencontres · présence 100 % ; Saint-Louis, 50 présences/)
    expect(charts.getByRole('img', { name: /^Par secteur de l’intervenant :/ }).getAttribute('aria-label')).toContain('Secteur inconnu, 0 présences · 1 rencontre')
    expect(charts.getAllByText('Voir les valeurs')).toHaveLength(5)
  })

  it('mobile : une carte par rencontre, un seul lien par carte vers la fiche (période et filtres gardés)', async () => {
    setup()
    renderApp('/fondation/impact?ville=Saint-Louis', { token: true })

    const list = within(await screen.findByRole('list', { name: 'Rencontres réalisées' }))
    const items = list.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    const links = within(items[0] as HTMLElement).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([['Lycée de Sor', '/fondation/impact/m1?ville=Saint-Louis']])
    expect(within(items[0] as HTMLElement).getByText('Intervenant : Soumis')).toBeInTheDocument()
  })

  it('PC : région de défilement focalisable, en-têtes triables (aria-sort, URL), un seul lien par ligne', async () => {
    desktop()
    const { calls } = setup()
    const { user, router } = renderApp('/fondation/impact?periode=annee', { token: true })

    const region = await screen.findByRole('region', { name: 'Tableau des rencontres réalisées' })
    expect(region).toHaveAttribute('tabindex', '0')
    const table = within(region)
    expect(table.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Date',
      'Établissement · classe',
      'Intervenant',
      'Présents / effectif',
      'Présence',
      'Filles',
      'Heures-élèves',
      'Note',
      'Retours',
    ])
    const rowheaders = () => table.getAllByRole('rowheader').map((cell) => cell.closest('tr')?.querySelector('a')?.getAttribute('href'))
    expect(rowheaders()).toEqual(['/fondation/impact/m1?periode=annee', '/fondation/impact/m3?periode=annee', '/fondation/impact/m2?periode=annee', '/fondation/impact/m5?periode=annee', '/fondation/impact/m4?periode=annee'])
    expect(table.getByRole('columnheader', { name: 'Date' })).toHaveAttribute('aria-sort', 'descending')
    for (const row of table.getAllByRole('row').slice(1)) {
      expect(within(row).getAllByRole('link')).toHaveLength(1)
      expect(row).not.toHaveAttribute('tabindex')
    }
    expect(table.getByText('Chiffres non renseignés')).toHaveAttribute('colspan', '4')
    expect(table.getByText('Incohérent')).toBeInTheDocument()
    expect(table.getAllByText('École : Validé').length).toBeGreaterThan(0)

    await user.click(table.getByRole('button', { name: 'Présence' }))
    expect(router.state.location.search).toContain('tri=presence')
    expect(table.getByRole('columnheader', { name: 'Présence' })).toHaveAttribute('aria-sort', 'descending')
    expect(rowheaders().map((href) => href?.split('?')[0])).toEqual(['/fondation/impact/m2', '/fondation/impact/m1', '/fondation/impact/m3', '/fondation/impact/m5', '/fondation/impact/m4'])
    await user.click(table.getByRole('button', { name: 'Présence' }))
    expect(router.state.location.search).toContain('ordre=asc')
    expect(rowheaders().map((href) => href?.split('?')[0])).toEqual(['/fondation/impact/m1', '/fondation/impact/m2', '/fondation/impact/m3', '/fondation/impact/m5', '/fondation/impact/m4'])

    await user.selectOptions(screen.getByLabelText('Ville'), 'Dakar')
    expect(table.getAllByRole('rowheader')).toHaveLength(2)
    expect(calls('GET', '/api/foundation/meetings')).toHaveLength(1)
    expect(calls('GET', '/api/foundation/feedbacks')).toHaveLength(1)
  })

  it('redirige l’ancien ?rencontre= vers la fiche', async () => {
    setup()
    const { router } = renderApp('/fondation/impact?rencontre=m1', { token: true })
    expect(await screen.findByRole('heading', { level: 1, name: 'Lycée de Sor' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/fondation/impact/m1')
  })

  it('exporte le CSV filtré après avertissement (« Annuler » d’abord) : contenu et nom de fichier par période', async () => {
    const files = captureDownloads()
    setup()
    const { user } = renderApp('/fondation/impact?periode=annee&ville=Dakar', { token: true })

    await user.click(await screen.findByRole('button', { name: 'Exporter (CSV)' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Exporter les données ?' }))
    expect(dialog.getByRole('button', { name: 'Annuler' })).toHaveFocus()
    expect(dialog.getByText(/Ce fichier contient les chiffres des retours de 2 rencontres/)).toBeInTheDocument()
    expect(dialog.queryByText(/trac|enregistr|journal/i)).not.toBeInTheDocument()
    await user.click(dialog.getByRole('button', { name: 'Annuler' }))
    expect(files).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'Exporter (CSV)' }))
    await user.click(screen.getByRole('button', { name: 'Télécharger le CSV' }))
    expect(files.map((file) => file.name)).toEqual(['impact-rencontres-2026.csv'])
    const text = await (files[0] as { blob: Blob }).blob.text()
    const lines = text.replace(/^﻿/, '').split('\r\n')
    expect(lines[0]?.split(';')).toHaveLength(26)
    expect(lines.slice(1, -1).map((line) => line.split(';')[0])).toEqual(['20/10/2026', '15/06/2026'])
    expect(text).not.toMatch(/Moment marquant|Une classe attentive|@exemple/)
  })

  it('imprime après le même avertissement adapté', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    setup()
    const { user } = renderApp('/fondation/impact', { token: true })

    await user.click(await screen.findByRole('button', { name: 'Imprimer' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Imprimer les données ?' }))
    expect(dialog.getByRole('button', { name: 'Annuler' })).toHaveFocus()
    expect(dialog.getByText(/^Ce document contient/)).toBeInTheDocument()
    await user.click(dialog.getByRole('button', { name: 'Imprimer' }))
    await vi.waitFor(() => expect(print).toHaveBeenCalledTimes(1))
    const header = screen.getByText(/^Document interne de la Fondation M\. Données sensibles : ne pas diffuser\./)
    const logo = header.querySelector('.brand-logo')
    expect(logo).toHaveClass('bg-ink', 'h-8')
    expect(logo).toHaveAttribute('aria-hidden', 'true')
  })

  it('reste lisible si les comptes ne se chargent pas : secteur inconnu et « Réessayer »', async () => {
    setup({ extra: { 'GET /api/foundation/accounts': () => errorResponse(503, 'INTERNAL_ERROR') } })
    renderApp('/fondation/impact', { token: true })
    expect(await screen.findByText('Les secteurs des intervenants n’ont pas pu être chargés : ils s’affichent « Secteur inconnu ».')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /^Par secteur de l’intervenant : Secteur inconnu, 55 présences · 3 rencontres/ })).toBeInTheDocument()
  })

  it('annonce une période sans rencontre réalisée et désactive l’export', async () => {
    setup({ meetings: [], feedbacks: [] })
    renderApp('/fondation/impact', { token: true })
    expect(await screen.findByText('Aucune rencontre réalisée sur cette période (ce trimestre).')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Exporter (CSV)' })).toBeDisabled()
  })

  it('est dans la barre latérale de la Fondation, pas dans la navigation basse', async () => {
    setup()
    renderApp('/fondation/impact', { token: true })
    await screen.findByRole('heading', { level: 1, name: 'Impact des rencontres' })
    const links = screen.getAllByRole('link', { name: /Impact des rencontres/ })
    expect(links.every((link) => link.getAttribute('href') === '/fondation/impact')).toBe(true)
    expect(screen.queryByRole('link', { name: /^Impact$/ })).not.toBeInTheDocument()
  })
})

describe('Impact des rencontres : accès réservé à la Fondation (F16)', () => {
  it.each([
    ['un mécène', donorMe, '/donateur/impact', '/fondation/impact'],
    ['une école', makeMe(), '/ecole/intervenants', '/fondation/impact'],
    ['un mécène sur une fiche', donorMe, '/donateur/impact', '/fondation/impact/m1'],
    ['une école sur une fiche', makeMe(), '/ecole/intervenants', '/fondation/impact/m1'],
  ])('renvoie %s vers son espace, sans aucun appel /api/foundation', async (_label, me, home, path) => {
    const fetchMock = mockApi({ 'GET /api/me': () => jsonResponse(200, me) })
    const { router } = renderApp(path, { token: true })

    await expect.poll(() => router.state.location.pathname).toBe(home)
    expect(screen.queryByRole('heading', { name: 'Impact des rencontres' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Exporter/ })).not.toBeInTheDocument()
    expect(document.querySelector('a[href^="/fondation/impact"]')).toBeNull()
    const paths = fetchMock.mock.calls.map(([request]) => new URL(request.url).pathname)
    expect(paths.some((value) => value.startsWith('/api/foundation'))).toBe(false)
  })
})
