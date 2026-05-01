import { useCountries } from '../context/CountriesContext'
import { WorldMap } from './WorldMap'

interface ScoreSummaryProps {
  score: number
  total: number
  missedCcn3: Set<string>
  quizMode: 'countries' | 'capitals'
  onMenu: () => void
  onRetry: () => void
}

export function ScoreSummary({ score, total, missedCcn3, quizMode, onMenu, onRetry }: ScoreSummaryProps) {
  const { countryByNumericId } = useCountries()

  const missedCountries = [...missedCcn3]
    .map(id => countryByNumericId.get(id))
    .filter(Boolean)
    .sort((a, b) => a!.name.common.localeCompare(b!.name.common))

  const correct = total - missedCcn3.size
  const pct = Math.round((correct / total) * 100)

  // Highlight missed countries red on the summary map
  const colorOverrides = new Map<string, string>()
  missedCcn3.forEach(id => colorOverrides.set(id, '#7f1d1d'))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0f172a' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#1e293b',
          borderBottom: '1px solid #334155',
          padding: '16px 24px',
          flexShrink: 0,
        }}
      >
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f1f5f9' }}>Quiz Complete!</h1>
          <p style={{ fontSize: 14, color: '#94a3b8', marginTop: 2 }}>
            {correct} / {total} correct · {pct}% · Score: {score > 0 ? `+${score}` : score}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={onMenu}
            style={{
              background: 'none',
              border: '1px solid #334155',
              color: '#94a3b8',
              borderRadius: 8,
              padding: '8px 20px',
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            Menu
          </button>
          <button
            onClick={onRetry}
            style={{
              background: '#3b82f6',
              border: 'none',
              color: '#fff',
              borderRadius: 8,
              padding: '8px 20px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      </div>

      {/* Map */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <WorldMap
          mode={quizMode === 'countries' ? 'countries-quiz' : 'capitals-quiz'}
          colorOverrides={colorOverrides}
        />
      </div>

      {/* Missed list */}
      {missedCountries.length > 0 && (
        <div
          style={{
            background: '#1e293b',
            borderTop: '1px solid #334155',
            padding: '16px 24px',
            flexShrink: 0,
            maxHeight: 160,
            overflowY: 'auto',
          }}
        >
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>
            Missed ({missedCountries.length}):
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
            {missedCountries.map(c => (
              <span key={c!.ccn3} style={{ fontSize: 13, color: '#fca5a5' }}>
                {quizMode === 'capitals' ? c!.capital[0] : c!.name.common}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
