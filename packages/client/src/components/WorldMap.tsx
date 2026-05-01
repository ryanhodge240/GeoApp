import { useState, useCallback } from 'react'
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
  Marker,
  Annotation,
} from 'react-simple-maps'
import { geoCentroid } from 'd3-geo'
import type { Feature } from 'geojson'
import { useCountries } from '../context/CountriesContext'
import type { Country } from '../types'
import { Tooltip } from './Tooltip'

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'

export type MapMode =
  | 'countries-practice'
  | 'capitals-practice'
  | 'countries-quiz'
  | 'capitals-quiz'

const REGION_COLORS: Record<string, string> = {
  Africa: '#92400e',
  Americas: '#14532d',
  Asia: '#7f1d1d',
  Europe: '#1e3a8a',
  Oceania: '#4c1d95',
}

function regionColor(region: string): string {
  return REGION_COLORS[region] ?? '#374151'
}

function lighten(hex: string): string {
  const n = hex.startsWith('#') ? hex.slice(1) : hex
  const r = Math.min(255, parseInt(n.slice(0, 2), 16) + 50)
  const g = Math.min(255, parseInt(n.slice(2, 4), 16) + 50)
  const b = Math.min(255, parseInt(n.slice(4, 6), 16) + 50)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

interface WorldMapProps {
  mode: MapMode
  onCountryClick?: (country: Country | null) => void
  onCapitalClick?: (country: Country) => void
  colorOverrides?: Map<string, string>
}

export function WorldMap({ mode, onCountryClick, onCapitalClick, colorOverrides }: WorldMapProps) {
  const { countryByNumericId, countries } = useCountries()

  const [position, setPosition] = useState<{
    coordinates: [number, number]
    zoom: number
  }>({ coordinates: [0, 20], zoom: 1 })

  const [tooltip, setTooltip] = useState<{ country: Country; x: number; y: number } | null>(null)

  const isQuiz = mode === 'countries-quiz' || mode === 'capitals-quiz'
  const showLabels = mode === 'countries-practice'
  const showCapitals = mode === 'capitals-practice' || mode === 'capitals-quiz'

  const getFill = useCallback(
    (numId: string): string => {
      if (colorOverrides?.has(numId)) return colorOverrides.get(numId)!
      const country = countryByNumericId.get(numId)
      if (isQuiz) return '#1e293b'
      return country ? regionColor(country.region) : '#374151'
    },
    [colorOverrides, countryByNumericId, isQuiz],
  )

  const getHoverFill = useCallback(
    (numId: string): string => {
      if (isQuiz) return '#334155'
      return lighten(getFill(numId))
    },
    [isQuiz, getFill],
  )

  const handleGeoEnter = useCallback(
    (geo: Feature, evt: React.MouseEvent) => {
      if (isQuiz) return
      const country = countryByNumericId.get(String(geo.id))
      if (country) setTooltip({ country, x: evt.clientX, y: evt.clientY })
    },
    [isQuiz, countryByNumericId],
  )

  const handleGeoMove = useCallback((evt: React.MouseEvent) => {
    setTooltip(t => (t ? { ...t, x: evt.clientX, y: evt.clientY } : null))
  }, [])

  const labelFontSize = 6 / position.zoom
  const capitalDotR = 3 / position.zoom

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Zoom controls */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {[
          { label: '+', action: () => setPosition(p => ({ ...p, zoom: Math.min(p.zoom * 2, 16) })) },
          { label: '−', action: () => setPosition(p => ({ ...p, zoom: Math.max(p.zoom / 2, 1) })) },
          { label: '⌂', action: () => setPosition({ coordinates: [0, 20], zoom: 1 }) },
        ].map(btn => (
          <button
            key={btn.label}
            onClick={btn.action}
            style={{
              width: 32,
              height: 32,
              background: 'rgba(30,41,59,0.92)',
              border: '1px solid #334155',
              borderRadius: 6,
              color: '#f1f5f9',
              fontSize: 16,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <ComposableMap
        width={800}
        height={450}
        style={{ width: '100%', height: '100%', background: '#0d2137' }}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates}
          onMoveEnd={(pos: { coordinates: [number, number]; zoom: number }) =>
            setPosition({ coordinates: pos.coordinates, zoom: pos.zoom })
          }
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }: { geographies: any[] }) => (
              <>
                {/* Country polygons */}
                {geographies.map((geo: any) => {
                  const numId = String(geo.id)
                  const fill = getFill(numId)
                  const hoverFill = getHoverFill(numId)
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={fill}
                      stroke="#0f172a"
                      strokeWidth={0.3 / position.zoom}
                      style={{
                        default: { outline: 'none' },
                        hover: {
                          fill: hoverFill,
                          outline: 'none',
                          cursor: mode === 'countries-quiz' && onCountryClick ? 'pointer' : 'default',
                        },
                        pressed: { outline: 'none' },
                      }}
                      onMouseEnter={(evt: React.MouseEvent) => handleGeoEnter(geo as unknown as Feature, evt)}
                      onMouseMove={handleGeoMove}
                      onMouseLeave={() => setTooltip(null)}
                      onClick={() => {
                        if (mode === 'countries-quiz' && onCountryClick) {
                          onCountryClick(countryByNumericId.get(String(geo.id)) ?? null)
                        }
                      }}
                    />
                  )
                })}

                {/* Country name labels — practice mode only */}
                {showLabels &&
                  geographies.map((geo: any) => {
                    const country = countryByNumericId.get(String(geo.id))
                    if (!country) return null
                    const centroid = geoCentroid(geo as unknown as Feature)
                    return (
                      <Annotation
                        key={`lbl-${geo.id}`}
                        subject={centroid}
                        dx={0}
                        dy={0}
                        connectorProps={{ stroke: 'none' }}
                      >
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{
                            fontSize: `${labelFontSize}px`,
                            fill: 'rgba(226,232,240,0.8)',
                            pointerEvents: 'none',
                            userSelect: 'none',
                          }}
                        >
                          {country.name.common}
                        </text>
                      </Annotation>
                    )
                  })}
              </>
            )}
          </Geographies>

          {/* Capital markers */}
          {showCapitals &&
            countries.map(country => {
              if (!country.capitalInfo.latlng || !country.capital[0]) return null
              // REST Countries gives [lat, lon]; react-simple-maps wants [lon, lat]
              const [lat, lon] = country.capitalInfo.latlng
              return (
                <Marker
                  key={country.cca2}
                  coordinates={[lon, lat]}
                  onMouseEnter={(evt: React.MouseEvent) => {
                    if (!isQuiz) setTooltip({ country, x: evt.clientX, y: evt.clientY })
                  }}
                  onMouseMove={(evt: React.MouseEvent) => {
                    if (!isQuiz) setTooltip(t => (t ? { ...t, x: evt.clientX, y: evt.clientY } : null))
                  }}
                  onMouseLeave={() => setTooltip(null)}
                  onClick={() => onCapitalClick?.(country)}
                >
                  <circle
                    r={capitalDotR}
                    fill="#f59e0b"
                    stroke="#0f172a"
                    strokeWidth={0.5 / position.zoom}
                    style={{ cursor: onCapitalClick ? 'pointer' : 'default' }}
                  />
                  {mode === 'capitals-practice' && (
                    <text
                      x={capitalDotR + 1}
                      y={0}
                      dominantBaseline="central"
                      style={{
                        fontSize: `${labelFontSize * 0.85}px`,
                        fill: 'rgba(253,230,138,0.85)',
                        pointerEvents: 'none',
                        userSelect: 'none',
                      }}
                    >
                      {country.capital[0]}
                    </text>
                  )}
                </Marker>
              )
            })}
        </ZoomableGroup>
      </ComposableMap>

      {tooltip && !isQuiz && (
        <Tooltip country={tooltip.country} x={tooltip.x} y={tooltip.y} />
      )}
    </div>
  )
}
