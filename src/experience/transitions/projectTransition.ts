import gsap from 'gsap'
import { experienceController } from '../state/experienceStore'

/**
 * Shared-image page transitions between a project card (home page, #projects) and its
 * case-study page hero, in both directions.
 *
 * 1. A copy of the clicked visual is pinned over it (fixed, above everything) and the page behind
 *    it fades to the background colour.
 * 2. The route changes underneath while the copy stays on screen.
 * 3. Once the destination visual is in place, the copy glides into its exact box while the new page
 *    fades in around it; the real visual then takes over and the copy is removed.
 *
 * Going back, the home page is first scrolled so the card sits where it was when the visitor left
 * (or centred), and the card's scroll-reveal slide-in is accounted for so the copy lands on the
 * card's final position.
 *
 * While it runs, `<html data-project-transition>` hides every real project visual (CSS in
 * globals.css), so the picture never shows twice.
 */

const ACTIVE_ATTR = 'data-project-transition'
const BACKGROUND = '#030303'
const COVER_DURATION = 0.4
const GLIDE_DURATION = 1.05
const TARGET_TIMEOUT_MS = 5000
/** Keeps a returning card clear of the fixed navigation bar */
const MIN_CARD_TOP = 96
/** Longest a return waits for the home page's particle engine before gliding anyway */
const PARTICLES_WAIT_MS = 2500
const SCROLL_LOCK_HOLDER = 'project-transition'

let running = false
/** Viewport top of each card when the visitor last left it, to put it back in the same place */
const cardViewportTop = new Map<string, number>()

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function isProjectTransitionRunning(): boolean {
  return running
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const sameRect = (a: DOMRect, b: DOMRect) =>
  Math.abs(a.left - b.left) < 0.5 &&
  Math.abs(a.top - b.top) < 0.5 &&
  Math.abs(a.width - b.width) < 0.5 &&
  Math.abs(a.height - b.height) < 0.5

/**
 * The project page's hero, once mounted and the page is at the top. Keeps the page there itself: a
 * late scroll write (e.g. from the leaving page's smooth scroll) would otherwise stall the wait
 * until it times out.
 */
async function resolveHero(slug: string): Promise<DOMRect | null> {
  const selector = `[data-project-hero="${CSS.escape(slug)}"]`
  const started = performance.now()
  let settled = 0
  while (performance.now() - started < TARGET_TIMEOUT_MS) {
    await nextFrame()
    const hero = document.querySelector<HTMLElement>(selector)
    // Two quiet frames so layout (fonts, scroll reset, smooth-scroll init) has settled
    if (hero && window.scrollY < 1) {
      if (++settled >= 2) return hero.getBoundingClientRect()
    } else {
      settled = 0
      if (hero) window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }
  return null
}

/**
 * The home page's card, once mounted: scrolls the page so the card sits where it was when the
 * visitor left it, then returns the box the card will occupy once its scroll-reveal slide-in ends.
 */
async function resolveCard(slug: string): Promise<DOMRect | null> {
  const selector = `#projects [data-project-visual="${CSS.escape(slug)}"]`
  const started = performance.now()
  let last: DOMRect | null = null
  let settled = 0
  let cardSeenAt = 0
  while (performance.now() - started < TARGET_TIMEOUT_MS) {
    await nextFrame()
    const card =
      window.location.pathname === '/' ? document.querySelector<HTMLElement>(selector) : null
    if (!card) continue
    cardSeenAt ||= performance.now()

    const rect = card.getBoundingClientRect()
    // Scroll reveal (ScrollChoreographer) slides each article up 24px when it enters
    const article = card.closest('article')
    const revealOffset = article ? Number(gsap.getProperty(article, 'y')) || 0 : 0
    const pageTop = rect.top + window.scrollY - revealOffset
    const wantedTop =
      cardViewportTop.get(slug) ?? Math.max(MIN_CARD_TOP, (window.innerHeight - rect.height) / 2)
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    const scrollTarget = Math.round(Math.min(maxScroll, Math.max(0, pageTop - wantedTop)))
    if (Math.abs(window.scrollY - scrollTarget) > 1) {
      window.scrollTo({ top: scrollTarget, behavior: 'instant' })
    }

    const final = new DOMRect(rect.left, pageTop - window.scrollY, rect.width, rect.height)
    // The particle engine builds its formations on mount (a burst of main-thread work): wait for
    // its first frame so it can't stall the glide, and so the right 3D model is already showing
    const particlesSettled =
      experienceController.state.particlesReady ||
      performance.now() - cardSeenAt > PARTICLES_WAIT_MS
    // Wait for a few identical frames: sections, fonts and smooth scroll settle after mounting
    if (last && sameRect(final, last) && Math.abs(window.scrollY - scrollTarget) <= 1) {
      if (++settled >= 3 && particlesSettled) return final
    } else {
      settled = 0
    }
    last = final
  }
  return last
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

function runSharedVisualTransition({
  slug,
  href,
  source,
  navigate,
  resolveTarget,
  targetBorderColor,
}: {
  slug: string
  href: string
  source: HTMLElement
  navigate: (href: string) => void
  /** Resolves with the destination box (viewport coordinates) once the new page is ready */
  resolveTarget: () => Promise<DOMRect | null>
  /** The destination visual's resting border colour */
  targetBorderColor: () => string | null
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
  // No scrolling until the picture has landed (safety release well after the target timeout)
  experienceController.lockScroll(SCROLL_LOCK_HOLDER, TARGET_TIMEOUT_MS + 3000)

  const cleanup = () => {
    document.documentElement.removeAttribute(ACTIVE_ATTR)
    overlay.remove()
    backdrop.remove()
    experienceController.unlockScroll(SCROLL_LOCK_HOLDER)
    running = false
  }

  const covered = gsap.to(backdrop, { opacity: 1, duration: COVER_DURATION, ease: 'power2.out' })
  if (zoomed.length)
    gsap.to(zoomed, { scale: 1, duration: COVER_DURATION + GLIDE_DURATION, ease: 'power3.out' })

  navigate(href)

  void Promise.all([resolveTarget(), covered.then()]).then(([to]) => {
    if (!to) {
      // The destination never showed its visual (slow network, missing visual): dissolve the copy
      gsap.to([overlay, backdrop], {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: cleanup,
      })
      return
    }
    // Border fades to the destination's resting colour. Done by the browser: Tailwind 4 colours
    // compute to oklab(), which GSAP's colour interpolation can't parse
    const border = targetBorderColor()
    if (border) {
      copy.style.transition = `border-color ${GLIDE_DURATION}s ease`
      copy.style.borderColor = border
    }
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

/** Card (home page) → case-study page hero */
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
  cardViewportTop.set(slug, source.getBoundingClientRect().top)
  runSharedVisualTransition({
    slug,
    href,
    source,
    navigate,
    resolveTarget: () => resolveHero(slug),
    targetBorderColor: () => {
      const hero = document.querySelector<HTMLElement>(`[data-project-hero="${CSS.escape(slug)}"]`)
      return hero ? getComputedStyle(hero).borderColor : null
    },
  })
}

/** Case-study page hero → its card in the home page's Selected Works */
export function runProjectReturnTransition({
  slug,
  source,
  navigate,
}: {
  slug: string
  source: HTMLElement
  navigate: (href: string) => void
}): void {
  runSharedVisualTransition({
    slug,
    href: '/',
    source,
    navigate,
    resolveTarget: () => resolveCard(slug),
    targetBorderColor: () => {
      const card = document.querySelector<HTMLElement>(
        `#projects [data-project-visual="${CSS.escape(slug)}"]`,
      )
      return card ? getComputedStyle(card).borderColor : null
    },
  })
}
