import { Clock, Globe2, MapPin } from 'lucide-react'
import { formatUtcOffset } from '../utils/timezone'
import type { BirthDetails } from '../types'

interface Props {
  details: BirthDetails
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3 border-b border-cosmic-700/50 py-3 last:border-0">
      <div className="mt-0.5 text-gold-400/80">{icon}</div>
      <div>
        <p className="text-xs text-mystic-400/60">{label}</p>
        <p className="text-sm text-mystic-200">{value}</p>
      </div>
    </div>
  )
}

export default function BirthResultPanel({ details }: Props) {
  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <h3 className="mb-2 text-sm font-medium tracking-wide text-mystic-300 uppercase">
        Resolved Birth Data
      </h3>

      <Row
        icon={<MapPin className="h-4 w-4" />}
        label="Location"
        value={`${details.displayName} (${details.lat.toFixed(4)}, ${details.lon.toFixed(4)})`}
      />
      <Row
        icon={<Globe2 className="h-4 w-4" />}
        label="Time Zone"
        value={`${details.timeZone} · ${formatUtcOffset(details.utcOffsetMinutes)}`}
      />
      <Row
        icon={<Clock className="h-4 w-4" />}
        label="Local Birth Time"
        value={`${details.dateStr} ${details.timeStr}`}
      />
      <Row
        icon={<Clock className="h-4 w-4" />}
        label="Calculated UTC Instant"
        value={details.utcDate.toISOString()}
      />
    </div>
  )
}
