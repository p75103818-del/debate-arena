import { useState } from 'react'
import type { FallacyTag } from '../types'
import { X, AlertTriangle } from 'lucide-react'

interface FallacyPillProps {
  fallacy: FallacyTag
}

export default function FallacyPill({ fallacy }: FallacyPillProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="inline-block">
      <button
        className="fallacy-pill"
        onClick={() => setExpanded(!expanded)}
      >
        <AlertTriangle size={10} />
        {fallacy.name}
      </button>
      {expanded && (
        <div className="mt-2 p-3 rounded-lg bg-arena-amber/10 border border-arena-amber/30 text-xs text-left max-w-xs animate-fade-in">
          <div className="flex justify-between items-start mb-1">
            <span className="font-bold text-arena-amber">{fallacy.name}</span>
            <button onClick={() => setExpanded(false)} className="text-arena-muted hover:text-arena-text ml-2">
              <X size={12} />
            </button>
          </div>
          {fallacy.quote && (
            <p className="text-arena-muted italic mb-1 font-mono">"{fallacy.quote}"</p>
          )}
          <p className="text-arena-text/80">{fallacy.explanation}</p>
        </div>
      )}
    </div>
  )
}
