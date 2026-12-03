/**
 * One particle formation per scene, in scroll order:
 * Hero (3D "ZM" monogram) → About (halftone dot portrait) → Expertise (DNA helix) → Projects (horizon) → Contact (portal)
 */
export const FORMATION_ORDER = ['monogram', 'portrait', 'helix', 'horizon', 'portal'] as const
export type FormationId = (typeof FORMATION_ORDER)[number]

/** Scroll range [startY, endY] (px) over which the particles morph from scene `index` to `index + 1` */
export interface SceneTransitionWindow {
  startY: number
  endY: number
}

/**
 * How far the particle engine's start-up has got (drives the hero loader's counter):
 * `waiting` for its code → `loaded`, building the scene → `built`, about to render its first frame
 * (`particlesReady` follows).
 */
export type EngineStage = 'waiting' | 'loaded' | 'built'

export interface ExperienceMutableState {
  /** Normalized global scroll progress [0..1] */
  scrollProgress: number
  /** Scroll velocity [-1..1] (from Lenis) */
  scrollVelocity: number
  /** Active discrete scene index [0..4] */
  activeScene: number
  /** Measured scroll windows (px) where each scene-to-scene morph happens, length = scenes - 1 */
  transitionWindows: SceneTransitionWindow[]
  /** Normalized pointer coordinates [-1..1] */
  pointerX: number
  pointerY: number
  pointerActive: number
  /** Hovered skill category index [-1 for none, 0..3 for categories] */
  hoveredCluster: number
  /** Active project index [0..N] in Scene 04 */
  activeProjectIndex: number
  /** Smooth section-specific particle opacity multiplier [0..1] */
  sectionOpacityScale: number
  /** User-controlled pause or OS prefers-reduced-motion */
  motionPaused: boolean
  reducedMotion: boolean
  /** The particle engine has built its formations and rendered a frame (false while unmounted) */
  particlesReady: boolean
  engineStage: EngineStage
}

type Listener = () => void

/** Scroll-lock holder names (see `lockScroll`) */
export const PARTICLES_SCROLL_LOCK = 'particles'
export const HERO_INTRO_SCROLL_LOCK = 'hero-intro'
type ScrollToHandler = (target: string, offset?: number) => boolean

/** Keys that scroll the page natively (blocked while the scroll lock is held) */
const SCROLL_KEYS = new Set([
  ' ',
  'Spacebar',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'ArrowUp',
  'ArrowDown',
])

class ExperienceController {
  private scrollHandler: ScrollToHandler | null = null
  /** Scroll-lock holders (name → safety timer) and the active input blockers */
  private scrollLocks = new Map<string, ReturnType<typeof setTimeout> | null>()
  private releaseScrollBlockers: (() => void) | null = null
  public state: ExperienceMutableState = {
    scrollProgress: 0,
    scrollVelocity: 0,
    activeScene: 0,
    transitionWindows: [],
    pointerX: 0,
    pointerY: 0,
    pointerActive: 0,
    hoveredCluster: -1,
    activeProjectIndex: 0,
    sectionOpacityScale: 1,
    motionPaused: false,
    reducedMotion: false,
    particlesReady: false,
    engineStage: 'waiting',
  }

  private listeners = new Set<Listener>()

  /** Subscribe only for low-frequency UI updates (active scene nav, motion pause button) */
  public subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  public notifyUI(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }

  public setActiveScene(sceneIndex: number): void {
    if (this.state.activeScene !== sceneIndex) {
      this.state.activeScene = sceneIndex
      this.notifyUI()
    }
  }

  public setMotionPaused(paused: boolean): void {
    if (this.state.motionPaused !== paused) {
      this.state.motionPaused = paused
      this.notifyUI()
    }
  }

  /** Engine readiness also drives UI (hero loader), so changes notify subscribers */
  public setParticlesReady(ready: boolean): void {
    if (this.state.particlesReady !== ready) {
      this.state.particlesReady = ready
      this.notifyUI()
    }
  }

  /** Read every frame by the hero loader while it shows, so changes don't notify subscribers */
  public setEngineStage(stage: EngineStage): void {
    this.state.engineStage = stage
  }

  public setReducedMotion(reduced: boolean): void {
    if (this.state.reducedMotion !== reduced) {
      this.state.reducedMotion = reduced
      this.notifyUI()
    }
  }

  public setHoveredCluster(clusterId: number): void {
    this.state.hoveredCluster = clusterId
  }

  public setActiveProjectIndex(index: number): void {
    this.state.activeProjectIndex = index
  }

  public setPointer(x: number, y: number, active: number): void {
    this.state.pointerX = x
    this.state.pointerY = y
    this.state.pointerActive = active
  }

  public setScrollVelocity(velocity: number): void {
    this.state.scrollVelocity = velocity
  }

  public registerScrollHandler(handler: ScrollToHandler | null): void {
    this.scrollHandler = handler
  }

  /**
   * Blocks the visitor's scrolling (wheel, touch, scroll keys) until every holder has released it,
   * e.g. while the particle engine loads or a page transition runs. Programmatic scrolling still
   * works. `maxMs` auto-releases this holder as a safety net so the page can never stay stuck.
   * The scrollbar is left in place, so locking never shifts the layout.
   */
  public lockScroll(holder: string, maxMs?: number): void {
    if (typeof window === 'undefined') return
    const previous = this.scrollLocks.get(holder)
    if (previous) clearTimeout(previous)
    this.scrollLocks.set(holder, maxMs ? setTimeout(() => this.unlockScroll(holder), maxMs) : null)
    this.syncScrollBlockers()
  }

  public unlockScroll(holder: string): void {
    if (!this.scrollLocks.has(holder)) return
    const timer = this.scrollLocks.get(holder)
    if (timer) clearTimeout(timer)
    this.scrollLocks.delete(holder)
    this.syncScrollBlockers()
  }

  public get isScrollLocked(): boolean {
    return this.scrollLocks.size > 0
  }

  private syncScrollBlockers(): void {
    const locked = this.scrollLocks.size > 0
    if (locked && !this.releaseScrollBlockers) {
      // Capture phase on window runs before Lenis's own listeners, so smooth scroll is held too
      const block = (event: Event) => {
        if (event.cancelable) event.preventDefault()
        event.stopImmediatePropagation()
      }
      const blockKeys = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement | null
        if (
          target &&
          (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
        )
          return
        if (SCROLL_KEYS.has(event.key)) block(event)
      }
      const options = { capture: true, passive: false } as const
      window.addEventListener('wheel', block, options)
      window.addEventListener('touchmove', block, options)
      window.addEventListener('keydown', blockKeys, options)
      document.documentElement.setAttribute('data-scroll-locked', '')
      this.notifyUI()
      this.releaseScrollBlockers = () => {
        window.removeEventListener('wheel', block, options)
        window.removeEventListener('touchmove', block, options)
        window.removeEventListener('keydown', blockKeys, options)
        document.documentElement.removeAttribute('data-scroll-locked')
      }
    } else if (!locked && this.releaseScrollBlockers) {
      this.releaseScrollBlockers()
      this.releaseScrollBlockers = null
      this.notifyUI()
    }
  }

  /**
   * Smoothly scrolls to a target selector using Lenis when active,
   * falling back to native scrollIntoView under reduced motion or when Lenis is inactive.
   */
  public scrollTo(href: string, offset = -64): boolean {
    if (typeof window === 'undefined' || !href.startsWith('#')) return false
    if (this.scrollHandler && !this.state.reducedMotion && !this.state.motionPaused) {
      const handled = this.scrollHandler(href, offset)
      if (handled) return true
    }
    const target = document.querySelector(href)
    if (target) {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({
        behavior: prefersReduced || this.state.motionPaused ? 'auto' : 'smooth',
        block: 'start',
      })
      return true
    }
    return false
  }

  /**
   * Smoothly scrolls back to the top of the page. The Lenis handler treats `#hero` as the page top,
   * so this works on pages without a hero too; without Lenis it falls back to native scrolling.
   */
  public scrollToTop(): void {
    if (typeof window === 'undefined') return
    if (this.scrollHandler && !this.state.reducedMotion && !this.state.motionPaused) {
      if (this.scrollHandler('#hero')) return
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: prefersReduced || this.state.motionPaused ? 'auto' : 'smooth',
    })
  }
}

export const experienceController = new ExperienceController()
