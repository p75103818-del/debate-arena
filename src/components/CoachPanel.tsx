import ScoreMeter from './ScoreMeter'
import type { TurnScores } from '../types'
import { Lightbulb, TrendingUp } from 'lucide-react'

interface CoachPanelProps {
  scores: TurnScores | null
  coachingTip: string | null
  turnCount: number
}

export default function CoachPanel({ scores, coachingTip, turnCount }: CoachPanelProps) {
  return (
    <div className="arena-card p-4 space-y-4 h-full">
      <div className="flex items-center gap-2 pb-2 border-b border-arena-border">
        <TrendingUp size={16} className="text-arena-indigo-light" />
        <span className="text-sm font-semibold text-arena-text">Live Coach</span>
        <span className="ml-auto font-mono text-xs text-arena-muted">Turn {turnCount}</span>
      </div>

      {scores ? (
        <div className="space-y-3">
          <p className="text-xs text-arena-muted uppercase tracking-wider font-semibold">Last Turn Scores</p>
          <ScoreMeter label="Reasoning" value={scores.reasoning} />
          <ScoreMeter label="Evidence" value={scores.evidence} />
          <ScoreMeter label="Clarity" value={scores.clarity} />
          <ScoreMeter label="Rebuttal" value={scores.rebuttal} />
        </div>
      ) : (
        <div className="text-center py-6 text-arena-muted text-sm">
          <div className="text-3xl mb-2">🎯</div>
          <p>Scores appear after your first turn</p>
        </div>
      )}

      {coachingTip && (
        <div className="bg-arena-indigo/10 border border-arena-indigo/20 rounded-xl p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-arena-indigo-light">
            <Lightbulb size={12} />
            Coach Tip
          </div>
          <p className="text-xs text-arena-muted leading-relaxed">{coachingTip}</p>
        </div>
      )}

      <div className="pt-2 border-t border-arena-border">
        <p className="text-xs text-arena-muted">
          <span className="text-arena-amber font-mono">PRO TIP:</span>{' '}
          Click glowing{' '}
          <span className="text-arena-amber">🔶 pills</span>{' '}
          on your messages to understand logical fallacies.
        </p>
      </div>
    </div>
  )
}
