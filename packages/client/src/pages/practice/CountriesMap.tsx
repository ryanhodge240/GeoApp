import { useNavigate } from 'react-router-dom'
import { WorldMap } from '../../components/WorldMap'
import { useCountries } from '../../context/CountriesContext'

export function CountriesMap() {
  const navigate = useNavigate()
  const { loading, error } = useCountries()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          background: '#1e293b',
          borderBottom: '1px solid #334155',
          padding: '12px 20px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => navigate('/practice')}
          style={{
            background: 'none',
            border: '1px solid #334155',
            color: '#94a3b8',
            borderRadius: 8,
            padding: '6px 14px',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          ← Back
        </button>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: '#f1f5f9' }}>Countries</h1>
        <span style={{ fontSize: 13, color: '#64748b' }}>Hover over any country to learn more</span>
        {loading && <span style={{ fontSize: 13, color: '#f59e0b', marginLeft: 'auto' }}>Loading data…</span>}
        {error && <span style={{ fontSize: 13, color: '#dc2626', marginLeft: 'auto' }}>{error}</span>}
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <WorldMap mode="countries-practice" />
      </div>
    </div>
  )
}
