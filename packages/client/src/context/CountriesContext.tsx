import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Country } from '../types'

interface CountriesContextValue {
  countries: Country[]
  countryByNumericId: Map<string, Country>
  countryByCca2: Map<string, Country>
  loading: boolean
  error: string | null
}

const CountriesContext = createContext<CountriesContextValue | null>(null)

const REST_COUNTRIES_URL =
  'https://restcountries.com/v3.1/all?fields=name,cca2,cca3,ccn3,capital,capitalInfo,population,flags,region,subregion'

export function CountriesProvider({ children }: { children: ReactNode }) {
  const [countries, setCountries] = useState<Country[]>([])
  const [countryByNumericId, setCountryByNumericId] = useState(new Map<string, Country>())
  const [countryByCca2, setCountryByCca2] = useState(new Map<string, Country>())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const [countriesResult, leadersResult] = await Promise.allSettled([
          fetch(REST_COUNTRIES_URL),
          fetch('/api/leaders'),
        ])

        if (countriesResult.status !== 'fulfilled' || !countriesResult.value.ok) {
          throw new Error('Failed to load country data from REST Countries API')
        }

        const rawCountries: Country[] = await countriesResult.value.json()

        let leaders: Record<string, string> = {}
        if (leadersResult.status === 'fulfilled' && leadersResult.value.ok) {
          leaders = await leadersResult.value.json()
        }

        const enriched = rawCountries
          .filter(c => c.ccn3)
          .map(c => ({ ...c, leader: leaders[c.cca2] }))

        const byNumericId = new Map<string, Country>()
        const byCca2 = new Map<string, Country>()
        enriched.forEach(c => {
          byNumericId.set(c.ccn3, c)
          byCca2.set(c.cca2, c)
        })

        setCountries(enriched)
        setCountryByNumericId(byNumericId)
        setCountryByCca2(byCca2)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return (
    <CountriesContext.Provider value={{ countries, countryByNumericId, countryByCca2, loading, error }}>
      {children}
    </CountriesContext.Provider>
  )
}

export function useCountries() {
  const ctx = useContext(CountriesContext)
  if (!ctx) throw new Error('useCountries must be used within CountriesProvider')
  return ctx
}
