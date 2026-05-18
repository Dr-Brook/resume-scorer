import { scoreColor } from './ScoreDashboard'

interface Props {
  label: string
  score: number
  suggestions: string[]
}

export default function CategoryScore({ label, score, suggestions }: Props) {
  const color = scoreColor(score)

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-[var(--text-primary)]">{label}</h3>
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-[var(--bg-tertiary)] rounded-full overflow-hidden mb-4">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
            Suggestions
          </p>
          <ul className="space-y-1.5">
            {suggestions.map((tip, i) => (
              <li key={i} className="text-sm text-[var(--text-secondary)] flex gap-2">
                <span className="text-[var(--accent)] shrink-0">→</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}