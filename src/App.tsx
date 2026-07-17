import { useMemo, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import CookieConsent from './components/CookieConsent'
import TrackedSection from './components/TrackedSection'
import BirthDetailsForm from './components/BirthDetailsForm'
import MatchKundliCTA from './components/MatchKundliCTA'
import BirthResultPanel from './components/BirthResultPanel'
import ChartDebugPanel from './components/ChartDebugPanel'
import KundaliChart from './components/kundali/KundaliChart'
import KundaliReading from './components/KundaliReading'
import KundaliPdfExport from './components/KundaliPdfExport'
import Interpretations from './components/Interpretations'
import PredictiveQA from './components/PredictiveQA'
import { calculateChart } from './services/astrologyEngine'
import { useScrollDepthTracking } from './hooks/useScrollDepthTracking'
import type { BirthDetails } from './types'

function App() {
  const [birthDetails, setBirthDetails] = useState<BirthDetails | null>(null)

  useScrollDepthTracking()

  const chart = useMemo(
    () => (birthDetails ? calculateChart(birthDetails) : null),
    [birthDetails],
  )

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-10">
        <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-8 shadow-xl shadow-mystic-900/20">
          <h2 className="text-xl font-medium text-mystic-300">
            Birth Chart Details
          </h2>
          <p className="mt-1 text-sm text-mystic-400/70">
            Enter your birth date, time, and place to generate your Kundali.
          </p>

          <div className="mt-6">
            <BirthDetailsForm onSubmit={setBirthDetails} />
          </div>
        </div>

        <TrackedSection name="match_kundli_cta">
          <MatchKundliCTA />
        </TrackedSection>

        {birthDetails && (
          <TrackedSection name="birth_result">
            <BirthResultPanel details={birthDetails} />
          </TrackedSection>
        )}
        {chart && (
          <TrackedSection name="kundali_chart">
            <KundaliChart chart={chart} />
          </TrackedSection>
        )}
        {chart && (
          <TrackedSection name="kundali_reading">
            <KundaliReading chart={chart} />
          </TrackedSection>
        )}
        {chart && birthDetails && (
          <TrackedSection name="pdf_export">
            <KundaliPdfExport chart={chart} birthDetails={birthDetails} />
          </TrackedSection>
        )}
        {chart && birthDetails && (
          <TrackedSection name="interpretations">
            <Interpretations chart={chart} birthUtcDate={birthDetails.utcDate} />
          </TrackedSection>
        )}
        {chart && birthDetails && (
          <TrackedSection name="predictive_qa">
            <PredictiveQA chart={chart} birthUtcDate={birthDetails.utcDate} />
          </TrackedSection>
        )}
        {chart && <ChartDebugPanel chart={chart} />}
      </main>

      <Footer />
      <CookieConsent />
    </div>
  )
}

export default App
