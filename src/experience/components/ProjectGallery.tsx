'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'
import type { ProjectGalleryItem } from '@/lib/portfolio/types'
import { cn } from '@/utilities/ui'

type Slide = { id: string; image: MediaType; caption?: string | null }
type Direction = 'next' | 'prev' | 'none'

/** Grid cells: half of the 1024px content column from `sm` up, the full width below */
const GRID_SIZES = '(min-width: 1120px) 500px, (min-width: 640px) 50vw, 100vw'
const SWIPE_THRESHOLD = 50
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Project screenshots as a grid of light, resized images. Clicking one opens a full-screen slider
 * (native modal <dialog>: focus trap, Escape, focus returned to the clicked image) on that image,
 * with arrows, ← / → keys, swiping and a thumbnail strip. Only the slider loads the large files.
 */
export const ProjectGallery: React.FC<{ items: ProjectGalleryItem[]; title: string }> = ({
  items,
  title,
}) => {
  const slides: Slide[] = items.flatMap((item, i) =>
    item.image && typeof item.image === 'object'
      ? [{ id: item.id || `${item.image.id}-${i}`, image: item.image, caption: item.caption }]
      : [],
  )
  const count = slides.length

  const dialogRef = useRef<HTMLDialogElement>(null)
  const slideRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const touchRef = useRef<{ x: number; y: number; dx: number; horizontal: boolean | null } | null>(
    null,
  )
  const [isOpen, setIsOpen] = useState(false)
  const [current, setCurrent] = useState({ index: 0, dir: 'none' as Direction })

  const go = useCallback(
    (step: 1 | -1) => {
      if (count < 2) return
      setCurrent(({ index }) => ({
        index: (index + step + count) % count,
        dir: step === 1 ? 'next' : 'prev',
      }))
    },
    [count],
  )

  const jumpTo = (index: number) =>
    setCurrent((prev) =>
      index === prev.index ? prev : { index, dir: index > prev.index ? 'next' : 'prev' },
    )

  const open = (index: number) => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    setCurrent({ index, dir: 'none' })
    setIsOpen(true)
    if (!dialog.open) dialog.showModal()
    // Next frame, so the closed state is painted first and the reveal transitions from it
    requestAnimationFrame(() => requestAnimationFrame(() => (dialog.dataset.state = 'open')))
  }

  const close = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog?.open || dialog.dataset.state === 'closing') return
    dialog.dataset.state = 'closing'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    closeTimerRef.current = setTimeout(
      () => {
        dialog.close()
        delete dialog.dataset.state
        setIsOpen(false)
      },
      reduced ? 180 : 320,
    )
  }, [])

  // Escape plays the closing animation instead of the instant native close
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onCancel = (event: Event) => {
      event.preventDefault()
      close()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [close])

  // The slider's content mounts on open: keyboard and screen-reader users start on the close button
  useEffect(() => {
    if (isOpen) {
      dialogRef.current
        ?.querySelector<HTMLButtonElement>('[data-lightbox-close]')
        ?.focus({ preventScroll: true })
    }
  }, [isOpen])

  // Keep the current thumbnail in view in the strip
  useEffect(() => {
    if (!isOpen) return
    const strip = stripRef.current
    const thumb = strip?.children[current.index] as HTMLElement | undefined
    if (!strip || !thumb) return
    const target = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' })
  }, [current.index, isOpen])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(-1)
    }
  }

  // Clicks on the dark area around the picture close the slider
  const onStageClick = (e: React.MouseEvent) => {
    if (!(e.target as Element).closest('img, button')) close()
  }

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return
    touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, horizontal: null }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    const touch = touchRef.current
    if (!touch || e.touches.length !== 1) return
    const dx = e.touches[0].clientX - touch.x
    const dy = e.touches[0].clientY - touch.y
    if (touch.horizontal === null && Math.hypot(dx, dy) > 8) touch.horizontal = Math.abs(dx) > Math.abs(dy)
    if (!touch.horizontal || count < 2) return
    touch.dx = dx
    if (slideRef.current) {
      slideRef.current.style.transition = 'none'
      slideRef.current.style.transform = `translate3d(${dx}px, 0, 0)`
    }
  }

  const onTouchEnd = () => {
    const touch = touchRef.current
    touchRef.current = null
    if (!touch?.horizontal) return
    if (Math.abs(touch.dx) > SWIPE_THRESHOLD) {
      // The next slide is a new element, so the dragged one simply goes away
      go(touch.dx < 0 ? 1 : -1)
    } else if (slideRef.current) {
      slideRef.current.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
      slideRef.current.style.transform = ''
    }
  }

  if (count === 0) return null

  const slide = slides[current.index]
  const neighbours =
    count > 1
      ? [...new Set([(current.index + 1) % count, (current.index - 1 + count) % count])].filter(
          (i) => i !== current.index,
        )
      : []

  return (
    <>
      <section aria-label="Project gallery" className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {slides.map((s, i) => (
          <figure
            key={s.id}
            className="overflow-hidden rounded-sm border border-white/10 bg-[#06060a] transition-colors duration-500 hover:border-[#B8A6FF]/45"
          >
            <button
              type="button"
              onClick={() => open(i)}
              aria-label={`Open image ${i + 1} of ${count}${s.caption ? `: ${s.caption}` : ''}`}
              className="group relative block w-full cursor-zoom-in overflow-hidden"
            >
              <Media
                resource={s.image}
                size={GRID_SIZES}
                imgClassName="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#030303]/70 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </button>
            {s.caption && (
              <figcaption className="px-4 py-3 font-mono text-xs text-[#858585]">{s.caption}</figcaption>
            )}
          </figure>
        ))}
      </section>

      <dialog
        ref={dialogRef}
        data-lenis-prevent
        aria-label={`${title} gallery`}
        aria-roledescription="carousel"
        onKeyDown={onKeyDown}
        className="dm-lightbox"
      >
        {isOpen && (
          <div className="dm-lightbox-panel flex h-full flex-col">
            {/* Top bar: counter and close */}
            <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:h-20 sm:px-8">
              <p className="font-mono text-xs tracking-[0.24em] text-[#858585]">
                <span className="text-white">{pad(current.index + 1)}</span> / {pad(count)}
              </p>
              <button
                type="button"
                data-lightbox-close
                onClick={close}
                aria-label="Close gallery"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.03] text-[#F5F5F5] transition-colors hover:border-[#B8A6FF]/60"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {/* Stage */}
            <div
              className="dm-lightbox-stage relative min-h-0 flex-1 touch-pan-y"
              onClick={onStageClick}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onTouchCancel={onTouchEnd}
            >
              <div
                key={slide.id}
                ref={slideRef}
                data-dir={current.dir}
                className="dm-lightbox-slide absolute inset-0 px-2 sm:px-20"
              >
                <Media
                  resource={slide.image}
                  htmlElement={null}
                  size="100vw"
                  loading="eager"
                  pictureClassName="flex h-full w-full items-center justify-center"
                  imgClassName="h-auto max-h-full w-auto max-w-full rounded-sm object-contain shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)]"
                />
              </div>

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.14] bg-[#030303]/70 text-white backdrop-blur-sm transition-colors hover:border-[#B8A6FF]/60 sm:inline-flex"
                  >
                    <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.14] bg-[#030303]/70 text-white backdrop-blur-sm transition-colors hover:border-[#B8A6FF]/60 sm:inline-flex"
                  >
                    <ChevronRight aria-hidden="true" className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Loads the images either side ahead of time, so moving to them is instant */}
              <div aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
                {neighbours.map((i) => (
                  <Media
                    key={slides[i].id}
                    resource={slides[i].image}
                    htmlElement={null}
                    size="100vw"
                    loading="eager"
                  />
                ))}
              </div>
            </div>

            {/* Caption (announced on change) and thumbnail strip */}
            <div className="shrink-0 px-4 pt-4 pb-5 sm:px-8 sm:pb-7">
              <p aria-live="polite" className="min-h-5 text-center font-mono text-xs text-[#B0B0BE]">
                <span className="sr-only">
                  Image {current.index + 1} of {count}
                  {slide.caption ? ': ' : ''}
                </span>
                {slide.caption}
              </p>
              {count > 1 && (
                <div
                  ref={stripRef}
                  className="dm-lightbox-strip mx-auto mt-4 flex max-w-full gap-2 overflow-x-auto px-1 py-1 sm:justify-center"
                >
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => jumpTo(i)}
                      aria-label={`Show image ${i + 1}`}
                      aria-current={i === current.index ? 'true' : undefined}
                      className={cn(
                        'relative h-11 w-16 shrink-0 overflow-hidden rounded-sm border transition-all duration-300 sm:h-12 sm:w-[4.5rem]',
                        i === current.index
                          ? 'border-[#B8A6FF] opacity-100 shadow-[0_0_14px_rgba(184,166,255,0.45)]'
                          : 'border-white/10 opacity-45 hover:opacity-80',
                      )}
                    >
                      <Media
                        resource={s.image}
                        htmlElement={null}
                        fill
                        size="80px"
                        imgClassName="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
