import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Providers } from '@/providers'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import './globals.css'
import { getServerSideURL } from '@/utilities/getURL'
import { PRE_HYDRATION_SCROLL_LOCK } from '@/experience/scroll/preHydrationScrollLock'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable)}
      data-theme="dark"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
        {/* Home page: no scrolling until the 3D particle model is showing */}
        <script dangerouslySetInnerHTML={{ __html: PRE_HYDRATION_SCROLL_LOCK }} />
      </head>
      <body className="bg-[#030303] text-[#F5F5F5] antialiased selection:bg-[#8066FF]/35 selection:text-white">
        <a
          href="#main-content"
          className="visually-hidden fixed left-4 top-4 z-[100] rounded-full border border-[#B8A6FF]/60 bg-[#030303] px-5 py-2.5 text-xs font-medium tracking-wider uppercase text-white shadow-lg"
        >
          Skip to main content
        </a>
        <Providers>
          {isEnabled && (
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />
          )}
          {children}
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: {
    default: 'Mohamed Zoraa — Full Stack Developer | DIGITAL MATTER',
    template: '%s | Mohamed Zoraa',
  },
  description:
    'Interactive portfolio of Mohamed Zoraa — Full Stack Developer crafting modern web architectures and immersive digital experiences.',
  openGraph: mergeOpenGraph({
    title: 'Mohamed Zoraa — Full Stack Developer | DIGITAL MATTER',
    description:
      'Interactive portfolio of Mohamed Zoraa — Full Stack Developer crafting modern web architectures and immersive digital experiences.',
  }),
  twitter: {
    card: 'summary_large_image',
  },
}
