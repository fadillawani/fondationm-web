import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Logo } from './Logo'

/** Page centrée (404, choix du compte, mot de passe obligatoire) ; `homeLink` : logo cliquable vers la vitrine. */
export function CenteredLayout({ children, wide = false, homeLink = true }: { children: ReactNode; wide?: boolean; homeLink?: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-canvas px-4 py-10 [&>a]:self-center">
      <Logo tone="terra" className="h-14" to={homeLink ? '/' : undefined} />
      <div className={cn('w-full', wide ? 'max-w-[880px]' : 'max-w-[460px]')}>{children}</div>
    </main>
  )
}
