import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>DIGITAL MATTER — Portfolio CMS</h4>
      </Banner>
      Manage Mohamed Zoraa&apos;s interactive portfolio experience:
      <ul className={`${baseClass}__instructions`}>
        <li>
          Update hero copy, navigation, availability, and social links under{' '}
          <strong>General Settings</strong>, <strong>About Section</strong>, and{' '}
          <strong>Contact Section</strong>.
        </li>
        <li>
          Add or reorder case studies in <strong>Projects</strong>, technical stack entries in{' '}
          <strong>Skills</strong>, and career milestones in <strong>Experience</strong> &amp;{' '}
          <strong>Education</strong>. Changes revalidate the live frontend automatically.
        </li>
        <li>
          Need to restore the starter portfolio content? <SeedButton /> and then{' '}
          <a href="/" target="_blank" rel="noopener noreferrer">
            open the live portfolio
          </a>
          .
        </li>
      </ul>
    </div>
  )
}

export default BeforeDashboard
