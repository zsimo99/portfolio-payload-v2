'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  isProjectTransitionRunning,
  prefersReducedMotion,
  runProjectTransition,
} from '../transitions/projectTransition'

interface ProjectLinkProps extends Omit<React.ComponentProps<typeof Link>, 'href'> {
  slug: string
}

/**
 * A normal link to a project's case-study page that, on a plain left click, runs the shared-image
 * transition (the card's visual flies into the page's hero). New-tab clicks, keyboard-modified
 * clicks and reduced-motion users get the default navigation.
 */
export const ProjectLink: React.FC<ProjectLinkProps> = ({ slug, onClick, children, ...rest }) => {
  const router = useRouter()
  const href = `/projects/${slug}`

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    if (prefersReducedMotion()) return
    if (isProjectTransitionRunning()) {
      event.preventDefault()
      return
    }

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
