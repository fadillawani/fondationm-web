import { Link } from 'react-router'
import { cn } from '../../lib/cn'
import { BRAND_NAME, BrandLogo, type BrandTone } from './BrandLogo'

interface LogoProps {
  tone: BrandTone
  /** Hauteur du logo (classes Tailwind). */
  className: string
  /** Destination du lien « Fondation M, accueil » ; sans destination, le logo n'est pas cliquable. */
  to?: string
  /** Couleur du contour de focus, lisible sur le fond (thème). */
  focusClassName?: string
}

/**
 * Logo de marque des mises en page (F17, décision 167) : cliquable vers l'accueil (« / » pour les pages publiques,
 * l'accueil du rôle dans la barre latérale), un seul « Fondation M » lu (le lien porte le nom, l'image est décorative).
 */
export function Logo({ tone, className, to, focusClassName }: LogoProps) {
  if (to === undefined) return <BrandLogo tone={tone} className={className} />
  return (
    <Link
      to={to}
      aria-label={`${BRAND_NAME}, accueil`}
      className={cn('inline-flex self-start rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-4', focusClassName)}
    >
      <BrandLogo tone={tone} className={className} decorative />
    </Link>
  )
}
