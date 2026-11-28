import type { LifetimeStats } from '../types'
import { SEED_DEBATES } from '../data/seedDebates'

const STORAGE_KEY = 'debate_arena_stats'

export function loadStats(): LifetimeStats {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as LifetimeStats
    }
  } catch {}

  // Build initial stats from seed data
  const initial: LifetimeStats = {
    totalDebates: SEED_DEBATES.length,
    wins: SEED_DEBATES.filter(d => d.won).length,
    avgScores: {
      reasoning: average(SEED_DEBATES.map(d => d.finalScores.reasoning)),
      evidence: average(SEED_DEBATES.map(d => d.finalScores.evidence)),
      clarity: average(SEED_DEBATES.map(d => d.finalScores.clarity)),
      rebuttal: average(SEED_DEBATES.map(d => d.finalScores.rebuttal)),
    },
    topFallacies: [
      { name: 'Correlation ≠ Causation', count: 4 },
      { name: 'Naturalistic Fallacy', count: 3 },
      { name: 'Appeal to Authority', count: 2 },
      { name: 'Straw Man', count: 2 },
      { name: 'Circular Reasoning', count: 1 },
    ],
    debates: SEED_DEBATES,
  }
  saveStats(initial)
  return initial
}

export function saveStats(stats: LifetimeStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch {}
}

export function addDebateResult(stats: LifetimeStats, result: import('../types').DebateResult): LifetimeStats {
  const allDebates = [result, ...stats.debates]
  const allFallacies: string[] = []
  allDebates.forEach(d =>
    d.turns.forEach(t =>
      t.analysis?.fallacies.forEach(f => allFallacies.push(f.name))
    )
  )
  const fallacyMap: Record<string, number> = {}
  allFallacies.forEach(f => { fallacyMap[f] = (fallacyMap[f] || 0) + 1 })
  const topFallacies = Object.entries(fallacyMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  const updated: LifetimeStats = {
    totalDebates: allDebates.length,
    wins: allDebates.filter(d => d.won).length,
    avgScores: {
      reasoning: average(allDebates.map(d => d.finalScores.reasoning)),
      evidence: average(allDebates.map(d => d.finalScores.evidence)),
      clarity: average(allDebates.map(d => d.finalScores.clarity)),
      rebuttal: average(allDebates.map(d => d.finalScores.rebuttal)),
    },
    topFallacies,
    debates: allDebates,
  }
  saveStats(updated)
  return updated
}

function average(nums: number[]): number {
  if (!nums.length) return 0
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length)
}
