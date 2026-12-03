import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import React from 'react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { DigitalMatterExperience } from '@/experience/DigitalMatterExperience'
import { getPortfolioData } from '@/lib/portfolio/queries'
import { firstImage, shareImageFor } from '@/lib/portfolio/shareImage'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export default async function HomePage() {
  const { isEnabled: draft } = await draftMode()
  const portfolioData = await getPortfolioData({ draft })

  return (
    <>
      {draft && <LivePreviewListener />}
      <DigitalMatterExperience data={portfolioData} />
    </>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const portfolioData = await getPortfolioData()
  const title = `${portfolioData.settings.name} — ${portfolioData.settings.professionalTitle}`
  const description = portfolioData.settings.heroDescription

  return {
    title,
    description,
    openGraph: mergeOpenGraph({
      title,
      description,
      siteName: portfolioData.settings.name,
      url: '/',
      images: shareImageFor(
        firstImage(
          portfolioData.settings.shareImage,
          ...portfolioData.projects.flatMap((p) => [p.coverImage, p.gallery[0]?.image]),
        ),
        title,
      ),
    }),
  }
}
