import type { CSSProperties } from 'react'
import logoUrl from '../../assets/logo-fondation-blanc-160.png'
import { cn } from '../../lib/cn'

/**
 * Logo de la Fondation M (F17, décisions 165 à 170). Un seul fichier affiché : le PNG blanc transparent 160 × 112
 * (l'AVIF de `src/assets` n'est que la source). Sur fond foncé (indigo, terracotta, vert, encre), l'image blanche telle
 * quelle ; sur fond clair ou vif, un masque CSS de ce même PNG rempli de la couleur du thème (encre sur orange et jaune,
 * terracotta sur blanc et `#F7F3EA`). La hauteur vient de `className` ; la largeur suit le ratio 160 : 112.
 */
export type BrandTone = 'white' | 'ink' | 'terra'

const FILL: Record<Exclude<BrandTone, 'white'>, string> = {
  ink: 'bg-ink',
  terra: 'bg-terra',
}

interface BrandLogoProps {
  tone: BrandTone
  /** Hauteur (classes Tailwind, par exemple « h-11 ») ; la largeur suit le ratio. */
  className: string
  /** true : rien n'est annoncé (le nom « Fondation M » est écrit à côté ou porté par le lien). */
  decorative?: boolean
}

export const BRAND_NAME = 'Fondation M'

export function BrandLogo({ tone, className, decorative = false }: BrandLogoProps) {
  if (tone === 'white') {
    return (
      <img
        src={logoUrl}
        width={160}
        height={112}
        alt={decorative ? '' : BRAND_NAME}
        aria-hidden={decorative || undefined}
        className={cn('brand-logo block w-auto shrink-0', className)}
      />
    )
  }
  const mask: CSSProperties = {
    aspectRatio: '160 / 112',
    WebkitMaskImage: `url(${logoUrl})`,
    maskImage: `url(${logoUrl})`,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  }
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : BRAND_NAME}
      aria-hidden={decorative || undefined}
      style={mask}
      className={cn('brand-logo block shrink-0', FILL[tone], className)}
    />
  )
}
