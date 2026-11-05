import { describe, it, expect } from 'vitest'
import {
  DEFAULT_DOSSIER_SUB,
  DOSSIER_GROUPS,
  DOSSIER_TABS,
  PRIMARY_DOSSIER_TABS,
  dossierTabsByGroup,
  findDossierTab,
  resolveDossierGroup,
  resolveDossierTab,
} from './dossier-tabs.js'

const LEGACY_IDS = [
  'workout_builder',
  'body_analysis',
  'milestone_roadmap',
  'muscle_analytics',
  'vision_analytics',
  'nutrition_rx',
  'feedback_chat',
  'gym_membership',
  'body_progress',
  'weekly_checkins',
  'billing_hub',
  'notes_logs',
]

describe('dossier-tabs', () => {
  it('keeps every legacy section id', () => {
    const ids = DOSSIER_TABS.map(tab => tab.id)
    for (const id of LEGACY_IDS) expect(ids).toContain(id)
  })

  it('adds the summary and health-recovery sections', () => {
    expect(findDossierTab('summary').label).toBe('خلاصه')
    expect(findDossierTab('health_recovery').label).toBe('سلامت و ریکاوری')
  })

  it('gives every tab a label, icon and a known group', () => {
    const groupIds = DOSSIER_GROUPS.map(group => group.id)
    for (const tab of DOSSIER_TABS) {
      expect(tab.label).toBeTruthy()
      expect(tab.fullLabel).toBeTruthy()
      expect(tab.icon).toBeTruthy()
      expect(groupIds).toContain(tab.group)
    }
  })

  it('marks exactly five tabs as primary and all of them resolvable', () => {
    expect(PRIMARY_DOSSIER_TABS).toHaveLength(5)
    expect(PRIMARY_DOSSIER_TABS.map(tab => tab.id)).toEqual([
      'summary',
      'weekly_checkins',
      'feedback_chat',
      'workout_builder',
      'nutrition_rx',
    ])
  })

  it('covers every tab inside a group', () => {
    const grouped = DOSSIER_GROUPS.flatMap(group => dossierTabsByGroup(group.id))
    expect(grouped.map(tab => tab.id).sort()).toEqual(DOSSIER_TABS.map(tab => tab.id).sort())
  })

  it('defaults to the summary pane', () => {
    expect(DEFAULT_DOSSIER_SUB).toBe('summary')
    expect(resolveDossierTab('')).toBe(findDossierTab('summary'))
    expect(resolveDossierTab('not_a_section')).toBe(findDossierTab('summary'))
  })

  it('resolves groups and falls back to the first group', () => {
    expect(resolveDossierGroup('billing_hub')).toBe('club')
    expect(resolveDossierGroup('health_recovery')).toBe('progress')
    expect(resolveDossierGroup('nope')).toBe('today')
  })

  it('returns null for an unknown id from findDossierTab', () => {
    expect(findDossierTab('nope')).toBeNull()
  })
})
