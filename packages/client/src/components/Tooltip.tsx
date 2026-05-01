import type { Country } from '../types'

interface TooltipProps {
  country: Country
  x: number
  y: number
}

export function Tooltip({ country, x, y }: TooltipProps) {
  const viewportW = window.innerWidth
  const viewportH = window.innerHeight
  const OFFSET = 14
  const W = 260

  const left = x + OFFSET + W > viewportW ? x - W - OFFSET : x + OFFSET
  const top = y + OFFSET + 220 > viewportH ? y - 220 : y + OFFSET

  const wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(country.name.common)}`

  return (
    <div
      style={{
        position: 'fixed',
        top,
        left,
        width: W,
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: 10,
        padding: '14px 16px',
        zIndex: 1000,
        pointerEvents: 'none',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <img
          src={country.flags.svg}
          alt={`${country.name.common} flag`}
          style={{ width: 36, height: 24, objectFit: 'cover', borderRadius: 3, border: '1px solid #334155' }}
        />
        <span style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9' }}>{country.name.common}</span>
      </div>
      <Row label="Capital" value={country.capital[0] ?? '—'} />
      <Row label="Population" value={formatPop(country.population)} />
      <Row label="Region" value={country.subregion || country.region} />
      {country.leader && <Row label="Leader" value={country.leader} />}
      <a
        href={wikiUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-block',
          marginTop: 10,
          fontSize: 12,
          color: '#3b82f6',
          pointerEvents: 'auto',
        }}
      >
        Learn more on Wikipedia ↗
      </a>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
      <span style={{ color: '#64748b' }}>{label}</span>
      <span style={{ color: '#cbd5e1', textAlign: 'right', maxWidth: 160 }}>{value}</span>
    </div>
  )
}

function formatPop(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}
