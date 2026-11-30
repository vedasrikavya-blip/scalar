import { useCallback, useEffect, useState } from 'react'
import { Sun, Moon, Mic, ArrowRight, Sparkles, ShieldCheck, FileSpreadsheet, TrendingUp } from 'lucide-react'
import { useAuthStore } from './stores/authStore'
import { useThemeStore } from './stores/themeStore'
import { AuthModal } from './components/AuthModal'
import { Dashboard } from './features/Dashboard'

const VOICE_DEMO_SCENARIOS = [
  {
    transcript: '"₹350 on groceries"',
    category: 'Food',
    emoji: '🍽️',
    amount: '₹350.00',
    type: 'Expense',
    accent: 'text-accent-green',
    pillBg: 'bg-accent-green/10 text-accent-green',
  },
  {
    transcript: '"₹1,450 electricity bill"',
    category: 'Utilities',
    emoji: '💡',
    amount: '₹1,450.00',
    type: 'Expense',
    accent: 'text-accent-red',
    pillBg: 'bg-accent-red/10 text-accent-red',
  },
  {
    transcript: '"Received ₹45,000 salary"',
    category: 'Salary',
    emoji: '💼',
    amount: '+₹45,000.00',
    type: 'Income',
    accent: 'text-accent-green',
    pillBg: 'bg-accent-green/10 text-accent-green',
  },
] as const

function App() {
  const { user, isLoading, isGuest, initialize, setGuestMode } = useAuthStore()
  const { isDarkMode, toggleDarkMode } = useThemeStore()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [isRecovery, setIsRecovery] = useState(false)
  const [waveformPhase, setWaveformPhase] = useState(0)
  const [demoIndex, setDemoIndex] = useState(0)

  // Detect password-reset recovery token in URL hash on mount
  useEffect(() => {
    const hash = window.location.hash
    if (hash && hash.includes('type=recovery')) {
      setIsRecovery(true)
      setShowAuthModal(true)
    }
  }, [])

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  useEffect(() => {
    const cleanup = initialize()
    return () => {
      cleanup?.then(fn => fn?.())
    }
  }, [initialize])

  // Animate waveform & cycle voice demo scenarios on the landing page
  useEffect(() => {
    if (isLoading || user || isGuest) return
    const interval = setInterval(() => {
      setWaveformPhase(p => (p + 1) % 20)
    }, 120)
    const scenarioTimer = setInterval(() => {
      setDemoIndex(i => (i + 1) % VOICE_DEMO_SCENARIOS.length)
    }, 3600)
    return () => {
      clearInterval(interval)
      clearInterval(scenarioTimer)
    }
  }, [isLoading, user, isGuest])

  const handleAuthSuccess = useCallback(() => {
    setShowAuthModal(false)
  }, [])

  const handleAuthClose = useCallback(() => {
    setShowAuthModal(false)
    setIsRecovery(false)
  }, [])

  const handleGuestContinue = useCallback(() => {
    setGuestMode(true)
    setShowAuthModal(false)
  }, [setGuestMode])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-[#0F1410]" role="status" aria-label="Checking authentication">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-primary/10 border-t-accent-green animate-spin" aria-hidden="true" />
          <p className="text-secondary text-sm font-medium">Loading Budget Pulse...</p>
        </div>
      </div>
    )
  }

  if (!user && !isGuest) {
    const activeScenario = VOICE_DEMO_SCENARIOS[demoIndex]

    return (
      <>
        <div className="min-h-screen bg-background dark:bg-[#0F1410] bg-organic-mesh relative overflow-hidden transition-colors duration-300 flex flex-col">
          {/* Subtle ₹ watermark & grain overlay */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] max-w-[460px] opacity-[0.025] dark:opacity-[0.04]" viewBox="0 0 200 200" preserveAspectRatio="none">
              <text x="100" y="130" fontFamily="Fraunces, Georgia, serif" fontSize="180" fontWeight="700" textAnchor="middle" dominantBaseline="central" fill="currentColor">₹</text>
            </svg>
          </div>

          {/* Top Navigation */}
          <header className="glass-nav sticky top-0 z-30">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="overflow-hidden rounded-xl border border-[#E1E7DB]/70 dark:border-white/10 shadow-sm flex-shrink-0 bg-white dark:bg-[#1B2A1E]">
                  <img src="/logo.png" alt="Budget Pulse" className="w-9 h-9 object-contain" />
                </div>
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <span className="text-lg sm:text-xl font-black text-primary dark:text-[#E8ECE4] font-display tracking-tight">
                    Budget Pulse
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-accent-green/10 text-accent-green border border-accent-green/20">
                    by Kavya
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={toggleDarkMode}
                  className="p-2.5 rounded-xl text-secondary hover:text-primary dark:hover:text-[#E8ECE4] hover:bg-[#EEF1EB] dark:hover:bg-white/5 transition-all active:scale-95"
                  aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {isDarkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="btn-secondary px-3.5 sm:px-4 py-2 text-xs sm:text-sm"
                >
                  Sign In
                </button>
                <button
                  onClick={handleGuestContinue}
                  className="btn-primary px-3.5 sm:px-5 py-2 text-xs sm:text-sm flex items-center gap-1.5 shadow-md"
                >
                  <span>Live Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

          {/* Main Hero & Feature Showcase */}
          <main className="relative flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-14 gap-14">
            <div className="w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
              {/* Left Panel - Hero Content */}
              <div className="relative flex-1 lg:max-w-[54%] flex flex-col items-center lg:items-start text-center lg:text-left animate-slide-up stagger-1">
                {/* Ownership & Product Pill */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-[#1B2A1E]/80 border border-accent-green/20 shadow-sm mb-6 backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-accent-green" aria-hidden="true" />
                  <span className="text-xs font-bold tracking-wide text-primary dark:text-[#E8ECE4]">
                    Kavya&apos;s Personal Finance Workspace
                  </span>
                </div>

                {/* Bespoke ₹ Emblem */}
                <div className="mb-6 flex items-center gap-4" aria-hidden="true">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-accent-green to-[#1B4332] text-white flex items-center justify-center shadow-lg shadow-accent-green/25 ring-4 ring-accent-green/10">
                    <span className="font-display font-bold text-3xl sm:text-4xl">₹</span>
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-secondary/70 dark:text-secondary">
                      Instant Ledger
                    </span>
                    <span className="text-sm font-semibold text-primary dark:text-[#E8ECE4]">
                      Voice + Manual + Insights
                    </span>
                  </div>
                </div>

                <h1 className="text-hero font-display font-medium tracking-tight text-primary dark:text-[#E8ECE4] mb-6 max-w-xl">
                  Log an expense.<br />See your balance.<br /><span className="text-accent-green">In under 5 seconds.</span>
                </h1>

                <p className="text-base sm:text-lg text-secondary dark:text-secondary/80 max-w-md mb-8 leading-relaxed text-balance">
                  No clutter. No steep learning curve. Just speak or tap to log spending, watch your monthly budget pulse, and export clean reports anytime.
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
                  <button
                    onClick={handleGuestContinue}
                    className="btn-primary px-7 py-4 text-base shadow-lg active:scale-[0.97] transition-all flex items-center justify-center gap-2.5 group relative overflow-hidden"
                    aria-label="Open interactive live demo"
                  >
                    <Mic className="w-5 h-5 transition-transform group-hover:scale-110" aria-hidden="true" />
                    <span>Explore Live Demo</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>

                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="btn-secondary px-6 py-4 text-base flex items-center justify-center gap-2"
                    aria-label="Sign in or create account"
                  >
                    <span>Sign In / Cloud Sync</span>
                  </button>
                </div>

                <p className="mt-6 text-xs text-secondary/70 dark:text-secondary/60 font-medium text-center lg:text-left">
                  Instant demo mode • Voice NLP ready • Built &amp; curated by <strong className="text-primary dark:text-[#E8ECE4]">Kavya</strong>
                </p>
              </div>

              {/* Right Panel - Interactive Voice & Ledger Preview */}
              <div className="relative flex-1 lg:max-w-[46%] flex items-center justify-center w-full animate-slide-up stagger-2">
                <div className="relative w-full max-w-md">
                  {/* Ambient glow behind mockup */}
                  <div className="absolute -inset-4 bg-gradient-to-tr from-accent-green/20 via-accent-gold/10 to-transparent rounded-[44px] blur-2xl pointer-events-none" aria-hidden="true" />

                  {/* Phone frame mockup */}
                  <div className="relative bg-white/50 dark:bg-black/30 backdrop-blur-xl rounded-[36px] p-2 border border-white/60 dark:border-white/10 shadow-[0_24px_70px_rgba(27,42,30,0.14)]">
                    <div className="bg-background dark:bg-[#0F1410] rounded-[30px] overflow-hidden flex flex-col">
                      {/* Status bar */}
                      <div className="flex items-center justify-between px-5 py-3 text-xs font-semibold text-secondary/70 dark:text-secondary/50 border-b border-border-subtle/70 dark:border-white/5">
                        <span>Budget Pulse · Kavya</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-accent-green font-bold">
                          <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
                          Live Preview
                        </span>
                      </div>

                      {/* Voice Entry Demo */}
                      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-5">
                        {/* Animated Waveform */}
                        <div className="relative flex items-center justify-center gap-1.5 h-16" role="img" aria-label="Voice waveform animation">
                          {Array.from({ length: 14 }).map((_, i) => (
                            <div
                              key={i}
                              className="w-1.5 rounded-full bg-accent-green/75 transition-all duration-150 ease-in-out"
                              style={{
                                height: `${18 + Math.abs(Math.sin((waveformPhase + i * 0.5) * 0.35) * 42)}px`,
                              }}
                              aria-hidden="true"
                            />
                          ))}
                        </div>

                        <div className="text-center min-h-[56px]">
                          <p className="text-xs font-bold uppercase tracking-widest text-secondary/60 dark:text-secondary/50 mb-1.5">
                            Voice Recognition
                          </p>
                          <p className="text-lg font-display font-medium text-primary dark:text-[#E8ECE4] transition-all duration-300">
                            {activeScenario.transcript}
                          </p>
                        </div>

                        {/* Prefilled Form Preview */}
                        <div className="w-full space-y-3">
                          <div className="bg-white/80 dark:bg-[#1B2A1E]/80 backdrop-blur-sm rounded-2xl p-4 border border-[#E1E7DB] dark:border-white/10 shadow-card">
                            <div className="flex items-center justify-between gap-3 mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-accent-green/10 flex items-center justify-center">
                                  <span className="text-lg" role="img" aria-label={activeScenario.category}>{activeScenario.emoji}</span>
                                </div>
                                <div>
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-secondary/60 dark:text-secondary/40">Detected Category</p>
                                  <p className="font-semibold text-primary dark:text-[#E8ECE4]">{activeScenario.category}</p>
                                </div>
                              </div>
                              <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${activeScenario.pillBg}`}>
                                {activeScenario.type}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-border-subtle dark:border-white/5">
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-secondary/60 dark:text-secondary/40">Parsed Amount</p>
                                <p className={`text-3xl font-display font-bold tabular-nums ${activeScenario.accent}`}>
                                  {activeScenario.amount}
                                </p>
                              </div>
                              <div className="w-11 h-11 rounded-2xl bg-accent-green/10 flex items-center justify-center">
                                <Mic className="w-5 h-5 text-accent-green" aria-hidden="true" />
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleGuestContinue}
                            className="btn-primary w-full py-3.5 text-sm sm:text-base shadow-md active:scale-[0.97] transition-transform flex items-center justify-center gap-2"
                          >
                            <span>Try Interactive Dashboard</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Highlights Strip */}
            <section aria-label="Key features" className="grid sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="card p-5 flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-accent-green/10 text-accent-green flex-shrink-0">
                  <Mic className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-primary dark:text-[#E8ECE4] text-base mb-1">
                    Voice-First Logging
                  </h2>
                  <p className="text-xs sm:text-sm text-secondary dark:text-secondary/80 leading-relaxed">
                    Speak naturally in plain English — amounts and categories are matched automatically.
                  </p>
                </div>
              </div>

              <div className="card p-5 flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-accent-gold/15 text-accent-gold flex-shrink-0">
                  <TrendingUp className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-primary dark:text-[#E8ECE4] text-base mb-1">
                    Live Budget Pulse
                  </h2>
                  <p className="text-xs sm:text-sm text-secondary dark:text-secondary/80 leading-relaxed">
                    Track monthly income, savings rate, and top spending categories in real time.
                  </p>
                </div>
              </div>

              <div className="card p-5 flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-accent-green/10 text-accent-green flex-shrink-0">
                  <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-primary dark:text-[#E8ECE4] text-base mb-1">
                    Export &amp; Privacy Ready
                  </h2>
                  <p className="text-xs sm:text-sm text-secondary dark:text-secondary/80 leading-relaxed">
                    Download formula-safe CSV or Excel reports anytime, with full offline guest support.
                  </p>
                </div>
              </div>
            </section>
          </main>

          {/* Footer */}
          <footer className="relative z-10 border-t border-border-subtle/80 dark:border-white/5 py-4 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-secondary dark:text-secondary/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent-green" aria-hidden="true" />
                <span>
                  <strong className="text-primary dark:text-[#E8ECE4]">Budget Pulse</strong> — Crafted by <strong className="text-accent-green">Kavya</strong>
                </span>
              </div>
              <span>Minimalist Personal Finance · Light &amp; Dark Modes</span>
            </div>
          </footer>
        </div>

        <AuthModal
          isOpen={showAuthModal}
          onClose={handleAuthClose}
          onSuccess={handleAuthSuccess}
          onGuestContinue={handleGuestContinue}
          isRecovery={isRecovery}
        />
      </>
    )
  }

  return <Dashboard />
}

export default App