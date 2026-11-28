import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { LifetimeStats } from '../types'
import { loadStats } from '../lib/storage'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts'
import { Sword, Trophy, AlertTriangle, TrendingUp, Calendar } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState<LifetimeStats | null>(null)

  useEffect(() => {
    setStats(loadStats())
  }, [])

  if (!stats) return <div className="flex items-center justify-center h-64 text-arena-muted">Loading…</div>

  const winRate = stats.totalDebates > 0 ? Math.round((stats.wins / stats.totalDebates) * 100) : 0

  const radarData = [
    { skill: 'Reasoning', value: stats.avgScores.reasoning },
    { skill: 'Evidence', value: stats.avgScores.evidence },
    { skill: 'Clarity', value: stats.avgScores.clarity },
    { skill: 'Rebuttal', value: stats.avgScores.rebuttal },
  ]

  const progressData = stats.debates
    .slice()
    .reverse()
    .slice(0, 10)
    .map((d, i) => ({
      match: `#${i + 1}`,
      score: Math.round(
        (d.finalScores.reasoning + d.finalScores.evidence + d.finalScores.clarity + d.finalScores.rebuttal) / 4
      ),
      grade: d.grade,
    }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto px-4 py-8 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Progress Dashboard</h1>
          <p className="text-arena-muted text-sm mt-0.5">Your lifetime debate analytics</p>
        </div>
        <Link to="/" className="arena-btn-primary flex items-center gap-2 text-sm">
          <Sword size={15} />
          New Debate
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Debates', value: stats.totalDebates, icon: Calendar, color: '#6366F1' },
          { label: 'Win Rate', value: `${winRate}%`, icon: Trophy, color: '#10B981' },
          { label: 'Wins', value: stats.wins, icon: TrendingUp, color: '#F59E0B' },
          { label: 'Avg Score', value: Math.round((stats.avgScores.reasoning + stats.avgScores.evidence + stats.avgScores.clarity + stats.avgScores.rebuttal) / 4), icon: Sword, color: '#8B5CF6' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="arena-card p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Icon size={15} style={{ color }} />
              <span className="text-xs text-arena-muted">{label}</span>
            </div>
            <p className="text-2xl font-bold font-mono" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Radar chart */}
        <div className="arena-card p-5 space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <span className="text-arena-indigo-light">📡</span>
            Skill Radar
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1E293B" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748B', fontSize: 12 }} />
              <Radar name="Skills" dataKey="value" stroke="#6366F1" fill="#6366F1" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {radarData.map(d => (
              <div key={d.skill} className="flex justify-between">
                <span className="text-arena-muted">{d.skill}</span>
                <span className="font-mono font-bold text-arena-indigo-light">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Progress line chart */}
        <div className="arena-card p-5 space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <TrendingUp size={16} className="text-arena-amber" />
            Score Progression
          </h3>
          {progressData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="match" stroke="#64748B" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#64748B" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#131A2A', border: '1px solid #1E293B', borderRadius: 8 }}
                  formatter={(v: number) => [v, 'Avg Score']}
                />
                <Line type="monotone" dataKey="score" stroke="#F59E0B" strokeWidth={2} dot={{ fill: '#F59E0B', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-arena-muted text-sm">
              Complete debates to see your progress
            </div>
          )}
        </div>
      </div>

      {/* Recurring blind spots */}
      <div className="arena-card p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <AlertTriangle size={16} className="text-arena-amber" />
          Recurring Blind Spots
          <span className="text-xs text-arena-muted font-normal ml-1">— Fallacies you commit most often</span>
        </h3>
        {stats.topFallacies.length > 0 ? (
          <div className="space-y-2">
            {stats.topFallacies.map((f, i) => (
              <div key={f.name} className="flex items-center gap-3">
                <span className="font-mono text-xs text-arena-muted w-4">#{i + 1}</span>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-arena-amber">{f.name}</span>
                    <span className="font-mono text-xs text-arena-muted">{f.count}×</span>
                  </div>
                  <div className="h-1.5 bg-arena-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-arena-amber/60 transition-all"
                      style={{ width: `${Math.min(100, (f.count / (stats.topFallacies[0]?.count || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-arena-muted">No fallacies detected yet. Debate more to see your patterns.</p>
        )}
      </div>

      {/* Recent debates */}
      <div className="arena-card p-5 space-y-4">
        <h3 className="font-semibold">Recent Debates</h3>
        {stats.debates.slice(0, 5).map((d) => {
          const avg = Math.round(
            (d.finalScores.reasoning + d.finalScores.evidence + d.finalScores.clarity + d.finalScores.rebuttal) / 4
          )
          const gradeColors: Record<string, string> = { S: '#F59E0B', A: '#10B981', B: '#6366F1', C: '#64748B', D: '#EF4444' }
          const color = gradeColors[d.grade] || '#64748B'
          return (
            <div key={d.id} className="flex items-center gap-3 p-3 rounded-xl bg-arena-bg hover:bg-arena-border/20 transition-colors">
              <span className="text-2xl">{d.setup.personality.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">"{d.setup.topic}"</p>
                <p className="text-xs text-arena-muted">
                  {d.setup.personality.name} · {d.setup.category.name} · {new Date(d.timestamp).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="font-mono text-sm text-arena-muted">{avg}</span>
                <span className="font-bold font-mono text-sm px-2 py-0.5 rounded-lg" style={{ color, background: `${color}20` }}>
                  {d.grade}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${d.won ? 'text-arena-success bg-arena-success/10' : 'text-arena-danger bg-arena-danger/10'}`}>
                  {d.won ? 'W' : 'L'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
