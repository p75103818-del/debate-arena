interface ScoreMeterProps {
  label: string
  value: number
  color?: string
}

function getColor(value: number): string {
  if (value >= 80) return '#10B981'
  if (value >= 60) return '#6366F1'
  if (value >= 40) return '#F59E0B'
  return '#EF4444'
}

export default function ScoreMeter({ label, value, color }: ScoreMeterProps) {
  const fillColor = color || getColor(value)
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-arena-muted font-medium uppercase tracking-wider">{label}</span>
        <span className="font-mono font-bold" style={{ color: fillColor }}>{value}</span>
      </div>
      <div className="score-meter">
        <div
          className="score-fill"
          style={{ width: `${value}%`, backgroundColor: fillColor }}
        />
      </div>
    </div>
  )
}
