import React from 'react'
import { CoachShopConsole } from '@domains/shop/index.js'

export default function CoachShopPage({ ct }) {
  const { user, ghostCoach } = ct
  const coachId = ghostCoach?.id || user?.coachId || ''

  return <CoachShopConsole coachId={coachId} />
}