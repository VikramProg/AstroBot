import tzLookup from 'tz-lookup'

export function getTimeZoneForCoords(lat: number, lon: number): string {
  return tzLookup(lat, lon)
}

/**
 * Offset (in minutes, UTC -> local) that `timeZone` observes at the given
 * absolute instant. Uses Intl's bundled IANA tz database, so historical
 * DST/standard-time rules are resolved automatically.
 */
function getOffsetMinutesAtInstant(utcMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = dtf.formatToParts(new Date(utcMs))
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)

  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  )

  return (asUtc - utcMs) / 60000
}

/**
 * Converts a wall-clock date/time as observed in `timeZone` into the
 * equivalent absolute UTC instant. Resolves the DST boundary by
 * re-checking the offset once the initial UTC guess is known.
 */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const guessUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0)
  const offset1 = getOffsetMinutesAtInstant(guessUtcMs, timeZone)
  const refinedUtcMs = guessUtcMs - offset1 * 60000
  const offset2 = getOffsetMinutesAtInstant(refinedUtcMs, timeZone)

  return offset2 === offset1
    ? new Date(refinedUtcMs)
    : new Date(guessUtcMs - offset2 * 60000)
}

export function getUtcOffsetMinutes(utcDate: Date, timeZone: string): number {
  return getOffsetMinutesAtInstant(utcDate.getTime(), timeZone)
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const abs = Math.abs(offsetMinutes)
  const hh = String(Math.floor(abs / 60)).padStart(2, '0')
  const mm = String(abs % 60).padStart(2, '0')
  return `UTC${sign}${hh}:${mm}`
}
