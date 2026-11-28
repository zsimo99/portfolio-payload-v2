import gsap from 'gsap'

/**
 * Shared-image page transition from a project card to its case-study page.
 *
 * 1. A copy of the card's visual is pinned over the card (fixed, above everything) and the page
 *    behind it fades to the background colour.
 * 2. The route changes underneath while the copy stays on screen.
 * 3. Once the project page's hero visual is in the DOM, the copy glides into its exact box while the
 *    new page fades in around it; the real hero then takes over and the copy is removed.
 *
 * While it runs, `<html data-project-transition>` hides every real project visual (CSS in
 * globals.css), so the card and the hero never show twice.
 */

const ACTIVE_ATTR = 'data-project-transition'
const BACKGROUND = '#030303'
const COVER_DURATION = 0.4
const GLIDE_DURATION = 1.05
const TARGET_TIMEOUT_MS = 5000

let running = false

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function isProjectTransitionRunning(): boolean {
  return running
}

/** Resolves with the project page's hero visual once it is mounted and the page has scrolled to the top */
function waitForHero(slug: string, timeoutMs: number): Promise<HTMLElement | null> {
  const selector = `[data-project-hero="${CSS.escape(slug)}"]`
  const started = performance.now()
  return new Promise((resolve) => {
    let settledFrames = 0
    const tick = () => {
      const hero = document.querySelector<HTMLElement>(selector)
      if (hero && window.scrollY < 1) {
        // Two quiet frames so layout (fonts, scroll reset, smooth-scroll init) has settled
        if (++settledFrames >= 2) return resolve(hero)
      } else {
        settledFrames = 0
      }
      if (performance.now() - started > timeoutMs) return resolve(hero)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

/**
 * The card may be mid-hover (zoomed artwork, lit border). Freeze those styles on the copy so it
 * starts identical, and return the zoomed elements so they can ease back while the copy travels.
 */
function freezeHoverStyles(source: HTMLElement, copy: HTMLElement): HTMLElement[] {
  const sourceNodes = [source, ...source.querySelectorAll<HTMLElement | SVGElement>('*')]
  const copyNodes = [copy, ...copy.querySelectorAll<HTMLElement | SVGElement>('*')]
  const zoomed: HTMLElement[] = []
  sourceNodes.forEach((node, i) => {
    const target = copyNodes[i] as HTMLElement | undefined
    if (!target) return
    const style = getComputedStyle(node)
    target.style.transition = 'none'
    if (i === 0) target.style.borderColor = style.borderColor
    if (style.transform && style.transform !== 'none') {
      target.style.transform = style.transform
      zoomed.push(target)
    }
  })
  return zoomed
}

export function runProjectTransition({
  slug,
  href,
  source,
  navigate,
}: {
  slug: string
  href: string
  source: HTMLElement
  navigate: (href: string) => void
}): void {
  if (running) return
  running = true

  const from = source.getBoundingClientRect()

  const backdrop = document.createElement('div')
  Object.assign(backdrop.style, {
    position: 'fixed',
    inset: '0',
    background: BACKGROUND,
    opacity: '0',
    zIndex: '9998',
    pointerEvents: 'none',
  })

  const overlay = document.createElement('div')
  overlay.setAttribute('aria-hidden', 'true')
  Object.assign(overlay.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: '0',
    zIndex: '9999',
    pointerEvents: 'none',
  })

  const copy = source.cloneNode(true) as HTMLElement
  copy.removeAttribute('data-project-visual')
  copy.removeAttribute('data-project-hero')
  copy.style.width = '100%'
  copy.style.height = '100%'
  const zoomed = freezeHoverStyles(source, copy)
  overlay.appendChild(copy)

  document.body.append(backdrop, overlay)
  document.documentElement.setAttribute(ACTIVE_ATTR, slug)

  const cleanup = () => {
    document.documentElement.removeAttribute(ACTIVE_ATTR)
    overlay.remove()
    backdrop.remove()
    running = false
  }

  const covered = gsap.to(backdrop, { opacity: 1, duration: COVER_DURATION, ease: 'power2.out' })
  if (zoomed.length)
    gsap.to(zoomed, { scale: 1, duration: COVER_DURATION + GLIDE_DURATION, ease: 'power3.out' })

  navigate(href)

  void Promise.all([waitForHero(slug, TARGET_TIMEOUT_MS), covered.then()]).then(([hero]) => {
    if (!hero) {
      // The page never showed its hero (slow network, missing visual): just dissolve the copy
      gsap.to([overlay, backdrop], {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: cleanup,
      })
      return
    }
    const to = hero.getBoundingClientRect()
    // Border fades from the card's (hover) colour to the hero's. Done by the browser: Tailwind 4
    // colours compute to oklab(), which GSAP's colour interpolation can't parse
    copy.style.transition = `border-color ${GLIDE_DURATION}s ease`
    copy.style.borderColor = getComputedStyle(hero).borderColor
    gsap
      .timeline({ onComplete: cleanup })
      .to(
        overlay,
        {
          left: to.left,
          top: to.top,
          width: to.width,
          height: to.height,
          duration: GLIDE_DURATION,
          ease: 'expo.inOut',
        },
        0,
      )
      .to(
        backdrop,
        { opacity: 0, duration: GLIDE_DURATION * 0.7, ease: 'power2.inOut' },
        GLIDE_DURATION * 0.3,
      )
  })
}
