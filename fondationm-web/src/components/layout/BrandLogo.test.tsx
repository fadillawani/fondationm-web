import { render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import indexHtml from '../../../index.html?raw'
import { PrintSheets } from '../access/AccessSheet'
import { donorMe } from '../../test/donorFixtures'
import { foundationMe, jsonResponse, makeMe, mockApi, renderApp, speakerMe } from '../../test/helpers'
import { freezeNow } from '../../test/speakerFixtures'
import { studentMe } from '../../test/studentFixtures'
import { BrandLogo } from './BrandLogo'

beforeEach(freezeNow)
afterEach(() => {
  vi.useRealTimers()
})

/** Ton observé d'un logo : image blanche, ou masque encre / terracotta. */
function toneOf(logo: Element | null): string {
  if (logo === null) return 'absent'
  if (logo.tagName === 'IMG') return 'white'
  return logo.classList.contains('bg-ink') ? 'ink' : logo.classList.contains('bg-terra') ? 'terra' : 'inconnu'
}

/** Éléments annoncés « Fondation M » exactement (image ou masque nommé). */
function namedLogos() {
  return screen.queryAllByRole('img', { name: 'Fondation M' })
}

describe('BrandLogo (F17)', () => {
  it('blanc : le PNG 160 × 112, texte alternatif « Fondation M » ; décoratif : rien d’annoncé', () => {
    const { rerender, container } = render(<BrandLogo tone="white" className="h-11" />)
    const img = screen.getByRole('img', { name: 'Fondation M' })
    expect(img.tagName).toBe('IMG')
    expect(img.getAttribute('src')).toMatch(/logo-fondation-blanc-160\.png$/)
    expect(img).toHaveAttribute('width', '160')
    expect(img).toHaveAttribute('height', '112')
    expect(container.querySelector('picture, source')).toBeNull()
    rerender(<BrandLogo tone="white" className="h-11" decorative />)
    expect(namedLogos()).toHaveLength(0)
    expect(container.querySelector('img')).toHaveAttribute('alt', '')
  })

  it('masque : le même PNG en mask-image (préfixé pour Safari), rempli de la couleur du thème', () => {
    const { rerender, container } = render(<BrandLogo tone="ink" className="h-11" />)
    const mask = screen.getByRole('img', { name: 'Fondation M' })
    expect(mask.tagName).toBe('SPAN')
    expect(mask).toHaveClass('bg-ink', 'brand-logo', 'h-11')
    expect(mask.getAttribute('style')).toMatch(/mask-image: url\("?[^)]*logo-fondation-blanc-160\.png"?\)/)
    rerender(<BrandLogo tone="terra" className="h-9" decorative />)
    expect(namedLogos()).toHaveLength(0)
    expect(container.querySelector('span')).toHaveClass('bg-terra')
    expect(container.querySelector('span')).toHaveAttribute('aria-hidden', 'true')
  })

})

describe('Logo dans la barre latérale de chaque rôle (F17)', () => {
  it.each([
    ['Fondation', foundationMe, '/fondation', 'white'],
    ['Établissement', makeMe(), '/ecole', 'white'],
    ['Intervenant', speakerMe, '/intervenant', 'ink'],
    ['Mécène', donorMe, '/donateur', 'white'],
    ['Élève', studentMe, '/eleve', 'ink'],
  ])('%s : un seul lien « Fondation M, accueil » vers l’accueil du rôle, logo %s', async (_label, me, home, tone) => {
    mockApi({ 'GET /api/me': () => jsonResponse(200, me) })
    renderApp(home, { token: true })
    await screen.findByRole('heading', { level: 1 })
    const link = await screen.findByRole('link', { name: 'Fondation M, accueil' })
    expect(screen.getAllByRole('link', { name: 'Fondation M, accueil' })).toHaveLength(1)
    expect(link).toHaveAttribute('href', home)
    expect(namedLogos()).toHaveLength(0)
    const logo = link.querySelector('.brand-logo')
    expect(toneOf(logo)).toBe(tone)
    expect(screen.queryByText('FondationM')).not.toBeInTheDocument()
  })
})

describe('Logo des pages publiques et de statut (F17)', () => {
  it.each([
    ['/connexion', 'white'],
    ['/connexion/intervenant', 'ink'],
    ['/connexion/fondation', 'white'],
    ['/connexion/donateur', 'white'],
    ['/connexion/eleve', 'ink'],
    ['/inscription/ecole', 'white'],
    ['/inscription/intervenant', 'ink'],
    ['/inscription', 'terra'],
    ['/page-inconnue', 'terra'],
  ])('%s : un seul lien « Fondation M, accueil » vers la vitrine (logo %s)', async (path, tone) => {
    mockApi({})
    renderApp(path)
    const link = await screen.findByRole('link', { name: 'Fondation M, accueil' })
    expect(screen.getAllByRole('link', { name: 'Fondation M, accueil' })).toHaveLength(1)
    expect(link).toHaveAttribute('href', '/')
    expect(namedLogos()).toHaveLength(0)
    const logo = link.querySelector('.brand-logo')
    expect(toneOf(logo)).toBe(tone)
    expect(screen.queryByText('FondationM')).not.toBeInTheDocument()
  })

  it('mot de passe obligatoire et compte en attente : logo nommé une fois, non cliquable', async () => {
    mockApi({ 'GET /api/me': () => jsonResponse(200, makeMe({ mustChangePassword: true })) })
    renderApp('/mot-de-passe-obligatoire', { token: true })
    await screen.findByRole('heading', { level: 1 })
    expect(namedLogos()).toHaveLength(1)
    expect(screen.queryByRole('link', { name: 'Fondation M, accueil' })).not.toBeInTheDocument()
  })

  it('compte en attente : logo terracotta nommé une fois, sans lien', async () => {
    mockApi({ 'GET /api/me': () => jsonResponse(200, makeMe({ status: 'PENDING' })) })
    renderApp('/compte-en-attente', { token: true })
    await screen.findByRole('heading', { level: 1 })
    expect(namedLogos()).toHaveLength(1)
    expect(namedLogos()[0]).toHaveClass('bg-terra')
    expect(screen.queryByRole('link', { name: 'Fondation M, accueil' })).not.toBeInTheDocument()
  })

  it('vitrine : pied de page avec le logo décoratif et « Fondation M » écrit une fois', async () => {
    mockApi({})
    renderApp('/')
    const footer = within(await screen.findByRole('contentinfo'))
    expect(footer.getByText('Fondation M')).toBeInTheDocument()
    expect(footer.queryAllByRole('img')).toHaveLength(0)
    expect(screen.getByRole('contentinfo').querySelector('img.brand-logo')).toHaveAttribute('alt', '')
  })

  it('fiche d’accès imprimée : logo décoratif (encre) à côté du nom écrit', () => {
    render(<PrintSheets sheets={[{ key: 'a', name: 'Awa Diop', login: 'awa.diop.sor', code: 'K7PA2QXM' }]} footer="Pied" />)
    const sheet = screen.getByRole('region', { name: 'Fiche de Awa Diop', hidden: true })
    expect(within(sheet).getByText('Fondation M')).toBeInTheDocument()
    const logo = sheet.querySelector('.brand-logo')
    expect(logo).toHaveClass('bg-ink')
    expect(logo).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Icônes de l’onglet (F17)', () => {
  it('déclare le favicon PNG 32 px et l’icône Apple 180 px, sans SVG ni og:image', () => {
    expect(indexHtml).toContain('<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />')
    expect(indexHtml).toContain('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />')
    expect(indexHtml).not.toContain('favicon.svg')
    expect(indexHtml).not.toContain('og:image')
  })
})
