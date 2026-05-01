const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// Cache leaders for 24 hours to avoid hammering Wikidata
let leadersCache = null
let leadersCacheTime = 0
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Returns { ISO_alpha2: 'Leader Name', ... } for all countries with a head of government
app.get('/api/leaders', async (_req, res) => {
  try {
    if (leadersCache && Date.now() - leadersCacheTime < CACHE_TTL_MS) {
      return res.json(leadersCache)
    }

    // P6 = head of government, P297 = ISO 3166-1 alpha-2 country code
    const query = `
      SELECT ?countryCode ?headLabel WHERE {
        ?country wdt:P31 wd:Q6256 ;
                 wdt:P297 ?countryCode ;
                 wdt:P6 ?head .
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en" . }
      }
    `
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`
    const response = await fetch(url, {
      headers: { 'User-Agent': 'GeoWorld/1.0 (educational geography app)' },
      signal: AbortSignal.timeout(20000),
    })

    if (!response.ok) {
      throw new Error(`Wikidata returned ${response.status}`)
    }

    const data = await response.json()
    const leaders = {}
    data.results.bindings.forEach(b => {
      if (b.countryCode?.value && b.headLabel?.value) {
        leaders[b.countryCode.value] = b.headLabel.value
      }
    })

    leadersCache = leaders
    leadersCacheTime = Date.now()
    res.json(leaders)
  } catch (err) {
    console.error('Leaders fetch failed:', err.message)
    // Return stale cache on failure rather than an error
    res.json(leadersCache ?? {})
  }
})

app.listen(PORT, () => {
  console.log(`GeoWorld server running on port ${PORT}`)
})
