import Header from './components/Header'
import Footer from './components/Footer'

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-10">
        <div className="rounded-2xl border border-cosmic-700/60 bg-cosmic-900/50 p-8 shadow-xl shadow-mystic-900/20">
          <h2 className="text-xl font-medium text-mystic-300">
            Birth Chart Details
          </h2>
          <p className="mt-1 text-sm text-mystic-400/70">
            Enter your birth date, time, and place to generate your Kundali.
          </p>

          <div className="mt-6 rounded-xl border border-dashed border-cosmic-600/60 p-10 text-center text-sm text-mystic-400/50">
            Birth details form coming in the next checkpoint
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default App
