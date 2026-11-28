'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  isProjectTransitionRunning,
  prefersReducedMotion,
  runProjectReturnTransition,
  runProjectTransition,
} from '../transitions/projectTransition'

interface ProjectLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href'> {
  slug: string
}

/**
 * Whether a click should run the shared-image transition. New-tab / modified clicks and
 * reduced-motion users keep the default navigation; clicks during a running transition are dropped.
 */
function shouldAnimate(event: React.MouseEvent<HTMLAnchorElement>): boolean {
  if (event.defaultPrevented) return false
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return false
  if (prefersReducedMotion()) return false
  if (isProjectTransitionRunning()) {
    event.preventDefault()
    return false
  }
  return true
}

/**
 * A normal link to a project's case-study page that, on a plain left click, runs the shared-image
 * transition (the card's visual flies into the page's hero).
 */
export const ProjectLink: React.FC<ProjectLinkProps> = ({ slug, onClick, children, ...rest }) => {
  const router = useRouter()
  const href = `/projects/${slug}`

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (!shouldAnimate(event)) return

    const scope = event.currentTarget.closest('article') ?? document
    const source = scope.querySelector<HTMLElement>(`[data-project-visual="${CSS.escape(slug)}"]`)
    if (!source) return

    event.preventDefault()
    runProjectTransition({ slug, href, source, navigate: (to) => router.push(to) })
  }

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
}

/**
 * "Back to Selected Works" on a case-study page: a normal link to /#projects that, on a plain left
 * click, flies the page's hero back into its card on the home page.
 */
export const ProjectBackLink: React.FC<ProjectLinkProps> = ({
  slug,
  onClick,
  children,
  ...rest
}) => {
  const router = useRouter()

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (!shouldAnimate(event)) return

    const source = document.querySelector<HTMLElement>(`[data-project-hero="${CSS.escape(slug)}"]`)
    if (!source) return

    event.preventDefault()
    // The transition scrolls the home page to the card itself
    runProjectReturnTransition({
      slug,
      source,
      navigate: (to) => router.push(to, { scroll: false }),
    })
  }

  return (
    <Link href="/#projects" onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
}
