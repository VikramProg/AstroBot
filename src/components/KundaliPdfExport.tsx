import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import type { ChartData } from '../services/astrologyEngine'
import { calculatePanchang } from '../services/panchang'
import { LANGUAGES, translate, type LangCode } from '../services/translations'
import { formatUtcOffset } from '../utils/timezone'
import type { BirthDetails } from '../types'
import NorthIndianChart from './kundali/NorthIndianChart'

interface Props {
  chart: ChartData
  birthDetails: BirthDetails
}

const PAGE_WIDTH = 794
const PAGE_HEIGHT = 1123

export default function KundaliPdfExport({ chart, birthDetails }: Props) {
  const [lang, setLang] = useState<LangCode>('en')
  const [isExporting, setIsExporting] = useState(false)
  const page1Ref = useRef<HTMLDivElement>(null)
  const page2Ref = useRef<HTMLDivElement>(null)
  const t = (term: string) => translate(term, lang)

  const p = calculatePanchang(chart)
  const detailRows: { label: string; value: string }[] = [
    { label: `${t('Rashi')} (${t('Moon Sign')})`, value: t(p.rashi) },
    { label: t('Rashi Lord'), value: t(p.rashiLord) },
    { label: t('Nakshatra'), value: t(p.nakshatra) },
    { label: t('Nakshatra Pada'), value: String(p.nakshatraPada) },
    { label: t('Nakshatra Lord'), value: t(p.nakshatraLord) },
    { label: `${t('Naam Rashi')} (${t('Birth Syllable')})`, value: p.naamRashiSyllable },
    { label: t('Gan'), value: t(p.gan) },
    { label: t('Nadi'), value: t(p.nadi) },
    { label: t('Varna'), value: t(p.varna) },
    { label: t('Yoni'), value: t(p.yoni) },
    { label: t('Vashya'), value: t(p.vashya) },
    { label: t('Tithi'), value: `${t(p.tithi)} (${t(p.tithiPaksha)} ${t('Paksha')})` },
    { label: t('Yoga'), value: t(p.yoga) },
  ]

  async function handleExport() {
    setIsExporting(true)
    try {
      await new Promise((r) => requestAnimationFrame(r))

      const pdf = new jsPDF({ unit: 'px', format: 'a4' })

      const canvas1 = await html2canvas(page1Ref.current!, { scale: 2 })
      pdf.addImage(canvas1.toDataURL('image/png'), 'PNG', 0, 0, PAGE_WIDTH, PAGE_HEIGHT)

      pdf.addPage()
      const canvas2 = await html2canvas(page2Ref.current!, { scale: 2 })
      pdf.addImage(canvas2.toDataURL('image/png'), 'PNG', 0, 0, PAGE_WIDTH, PAGE_HEIGHT)

      pdf.save(`kundali-${birthDetails.dateStr}.pdf`)
    } finally {
      setIsExporting(false)
    }
  }

  const header = (
    <div style={{ marginBottom: 24, borderBottom: '2px solid #d4af37', paddingBottom: 16 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>
        {t('Kundali Chart & Details')}
      </h1>
      <div
        style={{
          marginTop: 10,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          fontSize: 12,
          color: '#333',
        }}
      >
        <span>
          <strong>{t('Birth Date')}:</strong> {birthDetails.dateStr}
        </span>
        <span>
          <strong>{t('Birth Time')}:</strong> {birthDetails.timeStr}
        </span>
        <span style={{ gridColumn: '1 / -1' }}>
          <strong>{t('Birth Place')}:</strong> {birthDetails.displayName}
        </span>
        <span style={{ gridColumn: '1 / -1' }}>
          <strong>{t('Time Zone')}:</strong> {birthDetails.timeZone} ·{' '}
          {formatUtcOffset(birthDetails.utcOffsetMinutes)}
        </span>
      </div>
    </div>
  )

  const pageStyle: React.CSSProperties = {
    position: 'fixed',
    left: -9999,
    top: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    background: '#ffffff',
    color: '#1a1a2e',
    padding: 40,
    boxSizing: 'border-box',
    fontFamily: 'sans-serif',
  }

  return (
    <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-medium tracking-wide text-mystic-300 uppercase">
          {t('Export PDF')}
        </h3>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-mystic-400/70">
            {t('Language')}
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              className="rounded-md border border-cosmic-600 bg-cosmic-800 px-2 py-1 text-xs text-mystic-200 focus:outline-none"
            >
              {LANGUAGES.map(({ code, label }) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <span className="text-xs text-mystic-400/60 italic">{t('Coming soon')}</span>
          <button
            type="button"
            onClick={handleExport}
            disabled
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-mystic-500 to-gold-500 px-4 py-2 text-sm font-medium text-cosmic-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isExporting ? t('Exporting...') : t('Export PDF')}
          </button>
        </div>
      </div>

      <div ref={page1Ref} style={pageStyle} aria-hidden="true">
        {header}
        <div style={{ width: '100%', maxWidth: 620, margin: '0 auto' }}>
          <NorthIndianChart chart={chart} />
        </div>
      </div>

      <div ref={page2Ref} style={pageStyle} aria-hidden="true">
        {header}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
          }}
        >
          {detailRows.map((row, i) => (
            <div
              key={i}
              style={{
                border: '1px solid #ddd',
                borderRadius: 8,
                padding: '10px 14px',
              }}
            >
              <div style={{ fontSize: 10, textTransform: 'uppercase', color: '#666' }}>
                {row.label}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#8a6d00', marginTop: 2 }}>
                {row.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
