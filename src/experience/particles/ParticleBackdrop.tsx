'use client'

import dynamic from 'next/dynamic'
import React from 'react'

const DynamicParticleCanvas = dynamic(
  () => import('./ParticleCanvas').then((mod) => mod.ParticleCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#030303]"
      />
    ),
  },
)

export const ParticleBackdrop: React.FC = () => {
  return <DynamicParticleCanvas />
}

