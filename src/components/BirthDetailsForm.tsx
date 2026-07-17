import { useEffect, useState } from 'react'
import { Loader2, MapPin, Search } from 'lucide-react'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { geocodeCity, type GeocodeResult } from '../utils/geocoding'
import { getTimeZoneForCoords, getUtcOffsetMinutes, zonedTimeToUtc } from '../utils/timezone'
import { trackEvent } from '../utils/analytics'
import type { BirthDetails } from '../types'

interface Props {
  onSubmit: (details: BirthDetails) => void
}

export default function BirthDetailsForm({ onSubmit }: Props) {
  const [dateStr, setDateStr] = useState('')
  const [timeStr, setTimeStr] = useState('')
  const [cityQuery, setCityQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState<GeocodeResult | null>(null)
  const [suggestions, setSuggestions] = useState<GeocodeResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const debouncedQuery = useDebouncedValue(cityQuery, 400)

  useEffect(() => {
    const shouldSkip =
      debouncedQuery.trim().length < 3 ||
      (selectedLocation !== null && debouncedQuery === selectedLocation.displayName)

    if (shouldSkip) {
      setSuggestions([])
      return
    }

    const controller = new AbortController()
    setIsSearching(true)
    setSearchError(null)

    geocodeCity(debouncedQuery, controller.signal)
      .then((results) => setSuggestions(results))
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return
        setSearchError('Could not search for that location. Please try again.')
        setSuggestions([])
      })
      .finally(() => setIsSearching(false))

    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery])

  function handleCityChange(value: string) {
    setCityQuery(value)
    if (selectedLocation && value !== selectedLocation.displayName) {
      setSelectedLocation(null)
    }
  }

  function selectSuggestion(result: GeocodeResult) {
    setSelectedLocation(result)
    setCityQuery(result.displayName)
    setSuggestions([])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    trackEvent('generate_kundali_click')

    if (!dateStr) {
      setFormError('Please enter a birth date.')
      return
    }
    if (!timeStr) {
      setFormError('Please enter a birth time.')
      return
    }
    if (!selectedLocation) {
      setFormError('Please select a birth city from the suggestions list.')
      return
    }

    const [year, month, day] = dateStr.split('-').map(Number)
    const [hour, minute] = timeStr.split(':').map(Number)

    const timeZone = getTimeZoneForCoords(selectedLocation.lat, selectedLocation.lon)
    const utcDate = zonedTimeToUtc(year, month, day, hour, minute, timeZone)
    const utcOffsetMinutes = getUtcOffsetMinutes(utcDate, timeZone)

    const details: BirthDetails = {
      dateStr,
      timeStr,
      displayName: selectedLocation.displayName,
      lat: selectedLocation.lat,
      lon: selectedLocation.lon,
      timeZone,
      utcDate,
      utcOffsetMinutes,
    }

    trackEvent('generate_kundali_success')
    setIsGenerating(true)
    setTimeout(() => {
      onSubmit(details)
      setIsGenerating(false)
    }, 5000)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="birth-date" className="mb-1.5 block text-sm text-mystic-400/80">
            Birth Date
          </label>
          <input
            id="birth-date"
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full rounded-lg border border-cosmic-600 bg-cosmic-800 px-3 py-2 text-mystic-200 outline-none focus:border-mystic-500"
          />
        </div>

        <div>
          <label htmlFor="birth-time" className="mb-1.5 block text-sm text-mystic-400/80">
            Birth Time
          </label>
          <input
            id="birth-time"
            type="time"
            value={timeStr}
            onChange={(e) => setTimeStr(e.target.value)}
            className="w-full rounded-lg border border-cosmic-600 bg-cosmic-800 px-3 py-2 text-mystic-200 outline-none focus:border-mystic-500"
          />
        </div>
      </div>

      <div className="relative">
        <label htmlFor="birth-city" className="mb-1.5 block text-sm text-mystic-400/80">
          Birth City
        </label>
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-mystic-400/50" />
          <input
            id="birth-city"
            type="text"
            value={cityQuery}
            onChange={(e) => handleCityChange(e.target.value)}
            placeholder="e.g. Mumbai, India"
            autoComplete="off"
            className="w-full rounded-lg border border-cosmic-600 bg-cosmic-800 px-3 py-2 pl-9 text-mystic-200 outline-none focus:border-mystic-500"
          />
          {isSearching && (
            <Loader2 className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-mystic-400/60" />
          )}
        </div>

        {suggestions.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-cosmic-600 bg-cosmic-800 shadow-lg">
            {suggestions.map((result, i) => (
              <li key={i}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    selectSuggestion(result)
                  }}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm text-mystic-300 hover:bg-cosmic-700"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-gold-400/70" />
                  <span>{result.displayName}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {searchError && <p className="mt-1.5 text-xs text-red-400">{searchError}</p>}
        {selectedLocation && (
          <p className="mt-1.5 text-xs text-mystic-400/60">
            {selectedLocation.lat.toFixed(4)}, {selectedLocation.lon.toFixed(4)}
          </p>
        )}
      </div>

      {formError && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isGenerating}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-mystic-500 to-gold-500 px-4 py-2.5 font-medium text-cosmic-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
        {isGenerating ? 'Generating Kundali...' : 'Generate Kundali'}
      </button>
    </form>
  )
}
