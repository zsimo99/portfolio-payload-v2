import React, { useId } from 'react'
import { cn } from '@/utilities/ui'

interface MonogramLogoProps {
  className?: string
  decorative?: boolean
}

/**
 * "ZM" ligature monogram: a double-line Z whose diagonal carries the M's double V and right legs.
 * Outlines are generated from the same geometry as the 3D hero mark
 * (`particles/formations/monogram.ts` → `getMonogramOutlines()`), so the two always match.
 */
const STROKE_PATHS = [
  'M0 39.6L325.6 39.6L74 360.1L366 360.1L366 330.1L135.7 330.1L387.3 9.6L0 9.6Z',
  'M0 89.6L221.8 89.6L0 372.2L0 410.1L366 410.1L366 380.1L31.9 380.1L283.5 59.6L0 59.6Z',
  'M272.2 188L349.3 260.7L561.5 67.8L561.5 410.1L591.5 410.1L591.5 0L349.7 219.9L290.8 164.3Z',
  'M241.8 226.6L349.4 328.1L510.5 181.7L510.5 410.1L540.5 410.1L540.5 113.9L349.8 287.3L260.4 202.9Z',
]

export const MonogramLogo: React.FC<MonogramLogoProps> = ({ className, decorative = true }) => {
  const gradientId = `dm-zm-metal-${useId().replace(/:/g, '')}`

  return (
    <svg
      viewBox="-3 -3 597.5 416.1"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-7 w-auto transition-transform duration-300', className)}
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': 'Mohamed Zoraa Monogram' })}
    >
      <defs>
        {/* Polished silver with a faint lavender sheen, as in the brand artwork */}
        <linearGradient id={gradientId} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.45" stopColor="#E9E5F7" />
          <stop offset="0.62" stopColor="#CFC6F2" />
          <stop offset="1" stopColor="#F7F5FF" />
        </linearGradient>
      </defs>
      {STROKE_PATHS.map((d) => (
        <path
          key={d}
          d={d}
          fill={`url(#${gradientId})`}
          stroke="#8A84A3"
          strokeWidth="6"
          strokeLinejoin="miter"
          strokeMiterlimit="10"
        />
      ))}
    </svg>
  )
}
