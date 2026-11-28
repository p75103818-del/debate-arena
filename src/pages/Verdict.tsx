import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { DebateResult, MomentumPoint } from '../types'
import { loadStats, addDebateResult } from '../lib/storage'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Trophy, TrendingUp, Zap, RotateCcw, BarChart3, Quote } from 'lucide-react'
import ScoreMeter from '../components/ScoreMeter'

const GRADE_CONFIG: Record<string, { color: string; label: string; emoji: string }> = {
  S: { color: '#F59E0B', label: 'Grandmaster', emoji: '👑' },
  A: { color: '#10B981', label: 'Expert', emoji: '🏆' },
  B: { color: '#6366F1', label: 'Proficient', emoji: '⚡' },
  C: { color: '#64748B', label: 'Developing', emoji: '📈' },
  D: { color: '#EF4444', label: 'Novice', emoji: '🔰' },
}

export default function Verdict() {
  const navigate = useNavigate()
  const [result, setResult] = useState<DebateResult | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('debate_result')
    if (!raw) { navigate('/'); return }
    const r = JSON.parse(raw) as DebateResult
    setResult(r)
    if (!saved) {
      const stats = loadStats()
      addDebateResult(stats, r)
      setSaved(true)
    }
  }, [navigate, saved])

  if (!result) return <div className="flex items-center justify-center h-64 text-arena-muted">Loading verdict…</div>

  const grade = result.grade
  const gc = GRADE_CONFIG[grade] || GRADE_CONFIG['C']

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto px-4 py-8 space-y-6"
    >
      {/* Grade hero */}
      <div className="arena-card p-8 text-center space-y-4" style={{ borderColor: `${gc.color}50`, boxShadow: `0 0 60px ${gc.color}20` }}>
        <div className="text-5xl">{gc.emoji}</div>
        <div>
          <div
            className="grade-badge mx-auto mb-2"
            style={{ background: `${gc.color}20`, border: `2px solid ${gc.color}`, color: gc.color }}
          >
            {grade}
          </div>
          <h2 className="text-2xl font-bold" style={{ color: gc.color }}>{gc.label}</h2>
          <p className="text-arena-muted mt-1 text-sm">
            {result.won ? '🎉 Victory — Your reasoning carried the day.' : '💡 Defeat — Valuable lessons await.'}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-lg mx-auto">
          <ScoreMeter label="Reasoning" value={result.finalScores.reasoning} />
          <ScoreMeter label="Evidence" value={result.finalScores.evidence} />
          <ScoreMeter label="Clarity" value={result.finalScores.clarity} />
          <ScoreMeter label="Rebuttal" value={result.finalScores.rebuttal} />
        </div>
      </div>

      {/* Momentum chart */}
      {result.momentum.length > 0 && (
        <div className="arena-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-arena-indigo-light" />
            <h3 className="font-semibold">Momentum Chart</h3>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={result.momentum}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="turn" stroke="#64748B" tick={{ fontSize: 11 }} label={{ value: 'Turn', position: 'insideBottom', offset: -2, fill: '#64748B', fontSize: 11 }} />
              <YAxis domain={[0, 100]} stroke="#64748B" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#131A2A', border: '1px solid #1E293B', borderRadius: 8 }} />
              <Line type="monotone" dataKey="userScore" stroke="#6366F1" strokeWidth={2} dot={{ fill: '#6366F1', r: 4 }} name="You" />
              <Line type="monotone" dataKey="aiScore" stroke="#F59E0B" strokeWidth={2} dot={{ fill: '#F59E0B', r: 4 }} name="AI" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 text-xs text-arena-muted">
            <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-arena-indigo inline-block" /> You</span>
            <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-arena-amber inline-block" style={{ background: 'repeating-linear-gradient(90deg, #F59E0B 0, #F59E0B 4px, transparent 4px, transparent 6px)' }} /> {result.setup.personality.name}</span>
          </div>
        </div>
      )}

      {/* Strongest moment */}
      <div className="arena-card p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-arena-amber" />
          <h3 className="font-semibold text-arena-amber">Strongest Moment</h3>
        </div>
        <p className="text-sm text-arena-text/80 leading-relaxed">{result.strongestMoment}</p>
      </div>

      {/* Grandmaster rebuttal */}
      <div className="arena-card p-5 space-y-3 border-arena-indigo/30" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(11,15,25,0) 100%)' }}>
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-arena-indigo-light" />
          <h3 className="font-semibold">AI Grandmaster Rebuttal</h3>
          <span className="text-xs text-arena-muted">— How an expert would have argued this</span>
        </div>
        <div className="flex gap-3">
          <Quote size={20} className="text-arena-indigo/40 flex-shrink-0 mt-1" />
          <p className="text-sm text-arena-text/80 leading-relaxed italic">{result.grandmasterRebuttal}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/" className="flex-1 arena-btn-primary py-3 text-center flex items-center justify-center gap-2">
          <RotateCcw size={16} />
          New Debate
        </Link>
        <Link to="/dashboard" className="flex-1 arena-btn-amber py-3 text-center flex items-center justify-center gap-2">
          <BarChart3 size={16} />
          View Dashboard
        </Link>
      </div>
    </motion.div>
  )
}
