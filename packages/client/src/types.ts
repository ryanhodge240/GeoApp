export interface Country {
  cca2: string
  cca3: string
  ccn3: string
  name: {
    common: string
    official: string
  }
  capital: string[]
  // REST Countries returns [latitude, longitude] — opposite of GeoJSON convention
  capitalInfo: {
    latlng?: [number, number]
  }
  population: number
  flags: {
    svg: string
    png: string
  }
  region: string
  subregion: string
  leader?: string
}
