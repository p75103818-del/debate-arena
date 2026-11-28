import { motion } from 'framer-motion'
import type { DebateTurn } from '../types'
import FallacyPill from './FallacyPill'
import ScoreMeter from './ScoreMeter'
import { Lightbulb, ChevronDown, ChevronUp, Volume2 } from 'lucide-react'
import { useState } from 'react'

interface ChatBubbleProps {
  turn: DebateTurn
  personalityEmoji?: string
  isStreaming?: boolean
  streamText?: string
  onSpeak?: (text: string) => void
}

export default function ChatBubble({ turn, personalityEmoji, isStreaming, streamText, onSpeak }: ChatBubbleProps) {
  const isUser = turn.speaker === 'user'
  const [showCoach, setShowCoach] = useState(false)

  const displayText = isStreaming ? streamText || '' : turn.text

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
        isUser ? 'bg-arena-indigo/20 border border-arena-indigo/40' : 'bg-arena-card border border-arena-border'
      }`}>
        {isUser ? '🧑' : (personalityEmoji || '🤖')}
      </div>

      {/* Bubble content */}
      <div className={`max-w-[78%] space-y-2 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? 'bg-arena-indigo/20 border border-arena-indigo/30 text-arena-text rounded-tr-sm'
            : 'bg-arena-card border border-arena-border text-arena-text rounded-tl-sm'
        }`}>
          {displayText}
          {isStreaming && (
            <span className="inline-block w-1.5 h-4 bg-arena-indigo-light ml-0.5 animate-pulse align-middle" />
          )}
        </div>

        {/* AI speak button */}
        {!isUser && !isStreaming && onSpeak && turn.text && (
          <button
            onClick={() => onSpeak(turn.text)}
            className="inline-flex items-center gap-1 text-[11px] text-arena-muted hover:text-arena-indigo-light transition-colors px-1"
            title="Play voice"
          >
            <Volume2 size={12} />
            <span>Listen</span>
          </button>
        )}

        {/* Fallacy pills */}
        {isUser && turn.analysis && turn.analysis.fallacies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 justify-end">
            {turn.analysis.fallacies.map(f => (
              <FallacyPill key={f.id} fallacy={f} />
            ))}
          </div>
        )}

        {/* Turn scores (user only) */}
        {isUser && turn.scores && (
          <div className="w-full space-y-1.5 bg-arena-card/60 rounded-xl p-3 border border-arena-border">
            <div className="grid grid-cols-2 gap-2">
              <ScoreMeter label="Reasoning" value={turn.scores.reasoning} />
              <ScoreMeter label="Evidence" value={turn.scores.evidence} />
              <ScoreMeter label="Clarity" value={turn.scores.clarity} />
              <ScoreMeter label="Rebuttal" value={turn.scores.rebuttal} />
            </div>

            {/* Coaching tip toggle */}
            {turn.analysis?.coachingTip && (
              <div>
                <button
                  onClick={() => setShowCoach(!showCoach)}
                  className="flex items-center gap-1 text-xs text-arena-indigo-light hover:text-arena-text transition-colors mt-1"
                >
                  <Lightbulb size={12} />
                  <span>Coach tip</span>
                  {showCoach ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
                {showCoach && (
                  <p className="text-xs text-arena-muted mt-1 leading-relaxed bg-arena-indigo/10 rounded-lg p-2 border border-arena-indigo/20">
                    {turn.analysis.coachingTip}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
