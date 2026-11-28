import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Sword, BarChart3, Home, KeyRound, X, Check } from 'lucide-react'
import { getGeminiApiKey, setGeminiApiKey, hasLiveAIKey } from '../lib/aiService'

export default function NavBar() {
  const { pathname } = useLocation()
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [keyInput, setKeyInput] = useState(() => getGeminiApiKey())
  const [liveAI, setLiveAI] = useState(() => hasLiveAIKey())

  const links = [
    { to: '/', label: 'Lobby', icon: Home },
    { to: '/arena', label: 'Arena', icon: Sword },
    { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  ]

  const saveKey = () => {
    setGeminiApiKey(keyInput)
    setLiveAI(hasLiveAIKey())
    setShowKeyModal(false)
  }

  return (
    <>
      <nav className="border-b border-arena-border bg-arena-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl">⚔️</span>
            <span className="font-bold text-base sm:text-lg tracking-tight">
              <span className="text-arena-indigo-light">DEBATE</span>
              <span className="text-arena-amber"> ARENA</span>
            </span>
          </div>
          <div className="flex items-center gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                  pathname === to
                    ? 'bg-arena-indigo/20 text-arena-indigo-light border border-arena-indigo/30'
                    : 'text-arena-muted hover:text-arena-text hover:bg-arena-border/50'
                }`}
              >
                <Icon size={14} />
                <span className="hidden xs:inline sm:inline">{label}</span>
              </Link>
            ))}
            <button
              onClick={() => { setKeyInput(getGeminiApiKey()); setShowKeyModal(true) }}
              className={`ml-1 flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                liveAI
                  ? 'bg-arena-success/10 border-arena-success/30 text-arena-success'
                  : 'bg-arena-amber/10 border-arena-amber/30 text-arena-amber'
              }`}
              title="Configure Gemini API Key"
            >
              <KeyRound size={12} />
              <span className="hidden md:inline">{liveAI ? 'Live AI' : 'Mock'}</span>
            </button>
          </div>
        </div>
      </nav>

      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="arena-card p-5 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <KeyRound size={16} className="text-arena-indigo-light" />
                Gemini API Key
              </h3>
              <button onClick={() => setShowKeyModal(false)} className="text-arena-muted hover:text-arena-text">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-arena-muted leading-relaxed">
              Powers live conversational responses, fallacy detection, and multilingual speech replies (English, Hindi, Malayalam). Stored locally in your browser.
            </p>
            <input
              type="password"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
              placeholder="Paste Gemini API key…"
              className="w-full bg-arena-bg border border-arena-border rounded-lg px-3 py-2 text-xs font-mono text-arena-text focus:outline-none focus:border-arena-indigo"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-arena-muted hover:text-arena-text"
              >
                Cancel
              </button>
              <button
                onClick={saveKey}
                className="arena-btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
              >
                <Check size={13} />
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
