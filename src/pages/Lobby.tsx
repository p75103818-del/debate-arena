import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CATEGORIES, PERSONALITIES, SUPPORTED_LANGUAGES } from '../data/constants'
import type { DebateCategory, AIPersonality, DebateSetup, DebateLanguage } from '../types'
import { useSpeechRecognition, unlockTTS } from '../lib/speech'
import { Shuffle, ChevronRight, Zap, Languages, Mic, MicOff } from 'lucide-react'

const STEPS = ['language', 'category', 'topic', 'personality', 'thesis'] as const
type Step = typeof STEPS[number]

const QUICK_THESES: Record<string, string> = {
  'en-IN': 'AI will transform work more by augmenting human judgment than replacing it, provided education adapts quickly.',
  'hi-IN': 'कृत्रिम बुद्धिमत्ता मानव निर्णय को पूरी तरह बदलने के बजाय उसे और सशक्त बनाएगी, बशर्ते शिक्षा प्रणाली समय के साथ बदले।',
  'ml-IN': 'വിദ്യാഭ്യാസം കാലാനുസൃതമായി മാറുകയാണെങ്കിൽ, AI മനുഷ്യന്റെ ബുദ്ധിയെ പകരം വെക്കുന്നതിനേക്കാൾ ശക്തിപ്പെടുത്തുകയാണ് ചെയ്യുക.',
}

export default function Lobby() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('language')
  const [selectedLanguage, setSelectedLanguage] = useState<DebateLanguage>(SUPPORTED_LANGUAGES[0])
  const [selectedCategory, setSelectedCategory] = useState<DebateCategory | null>(null)
  const [selectedTopic, setSelectedTopic] = useState<string>('')
  const [selectedPersonality, setSelectedPersonality] = useState<AIPersonality | null>(null)
  const [devilsAdvocate, setDevilsAdvocate] = useState(false)
  const [userThesis, setUserThesis] = useState('')
  const [interimThesis, setInterimThesis] = useState('')

  const { isListening, toggle: toggleThesisMic } = useSpeechRecognition({
    onResult: (text) => setUserThesis(prev => prev ? `${prev} ${text}` : text),
    onInterim: (text) => setInterimThesis(text),
    onEnd: () => setInterimThesis(''),
    lang: selectedLanguage.code,
  })

  function pickRandom<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }

  const stepIndex = STEPS.indexOf(step)

  const handleStart = () => {
    if (!selectedCategory || !selectedTopic || !selectedPersonality || !userThesis.trim()) return
    unlockTTS()
    const setup: DebateSetup = {
      category: selectedCategory,
      topic: selectedTopic,
      personality: selectedPersonality,
      devilsAdvocate,
      userThesis: userThesis.trim(),
      language: selectedLanguage,
    }
    sessionStorage.setItem('debate_setup', JSON.stringify(setup))
    navigate('/arena')
  }

  const handleQuickVoiceStart = (lang: DebateLanguage) => {
    unlockTTS()
    const cat = CATEGORIES[2] // Science
    const setup: DebateSetup = {
      category: cat,
      topic: cat.topics[0],
      personality: PERSONALITIES[0], // The Philosopher
      devilsAdvocate: true,
      userThesis: QUICK_THESES[lang.code] || QUICK_THESES['en-IN'],
      language: lang,
    }
    sessionStorage.setItem('debate_setup', JSON.stringify(setup))
    navigate('/arena')
  }

  const goBack = () => setStep(STEPS[Math.max(0, stepIndex - 1)])

  const thesisPlaceholder: Record<string, string> = {
    'en-IN': 'e.g., Social media platforms are psychologically engineered to maximize engagement at the cost of teen wellbeing…',
    'hi-IN': 'उदा., सोशल मीडिया प्लेटफॉर्म किशोरों की भलाई की कीमत पर जुड़ाव अधिकतम करने के लिए मनोवैज्ञानिक रूप से इंजीनियर किए गए हैं…',
    'ml-IN': 'ഉദാ., Social media platforms teenagers-ന്റെ ക്ഷേമം ബലിദാനം ചെയ്ത് engagement maximise ചെയ്യാൻ psychologically engineer ചെയ്തതാണ്…',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto px-4 py-8 space-y-8"
    >
      {/* Hero */}
      <div className="text-center space-y-3">
        <div className="text-5xl mb-2">⚔️</div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          <span className="text-arena-indigo-light">DEBATE</span>{' '}
          <span className="text-arena-amber">ARENA</span>
        </h1>
        <p className="text-arena-muted text-sm sm:text-base max-w-xl mx-auto">
          Speak and debate live in English, Hindi, or Malayalam against AI opponents.
        </p>
        <div className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full bg-arena-indigo/10 border border-arena-indigo/30 text-arena-indigo-light">
          <Languages size={12} />
          {selectedLanguage.flag} {selectedLanguage.name} · {selectedLanguage.code}
        </div>
      </div>

      {/* Step indicators */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
              step === s ? 'bg-arena-indigo border-arena-indigo text-white' :
              stepIndex > i ? 'bg-arena-success/20 border-arena-success text-arena-success' :
              'bg-arena-card border-arena-border text-arena-muted'
            }`}>{i + 1}</div>
            {i < STEPS.length - 1 && <div className="w-6 h-px bg-arena-border" />}
          </div>
        ))}
      </div>

      {/* ── Step 0: Language ── */}
      {step === 'language' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Languages size={20} className="text-arena-indigo-light" />
              1. Choose Debate Language
            </h2>
            <p className="text-arena-muted text-sm">
              Tap a language to customize your debate, or launch Voice Arena immediately.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SUPPORTED_LANGUAGES.map(lang => (
              <div
                key={lang.code}
                className={`arena-card p-5 flex flex-col justify-between gap-4 transition-all ${
                  selectedLanguage.code === lang.code ? 'border-arena-indigo/70 bg-arena-indigo/10' : ''
                }`}
              >
                <button
                  onClick={() => { setSelectedLanguage(lang); setStep('category') }}
                  className="text-left group"
                >
                  <div className="text-4xl mb-2">{lang.flag}</div>
                  <div className="font-bold text-base group-hover:text-arena-indigo-light transition-colors">{lang.name}</div>
                  <div className="text-arena-muted text-sm mt-0.5 font-mono">{lang.nativeName}</div>
                  <div className="text-xs text-arena-muted mt-1 font-mono opacity-60">{lang.code}</div>
                </button>
                <div className="flex gap-2 pt-2 border-t border-arena-border/60">
                  <button
                    onClick={() => { setSelectedLanguage(lang); setStep('category') }}
                    className="flex-1 text-xs py-2 px-2.5 rounded-lg bg-arena-card border border-arena-border hover:border-arena-indigo/50 text-arena-text font-medium transition-colors"
                  >
                    Setup Topic →
                  </button>
                  <button
                    onClick={() => handleQuickVoiceStart(lang)}
                    className="flex-1 text-xs py-2 px-2.5 rounded-lg bg-arena-indigo hover:bg-arena-indigo-light text-white font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Mic size={12} />
                    Talk Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Step 1: Category ── */}
      {step === 'category' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={goBack} className="text-arena-muted hover:text-arena-text text-sm">← Back</button>
            <h2 className="text-xl font-semibold">Choose a Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => { setSelectedCategory(cat); setStep('topic') }}
                className={`arena-card p-4 text-left hover:border-arena-indigo/50 transition-all ${
                  selectedCategory?.id === cat.id ? 'border-arena-indigo/70 bg-arena-indigo/10' : ''
                }`}
              >
                <div className="text-3xl mb-2">{cat.emoji}</div>
                <div className="font-semibold text-sm">{cat.name}</div>
                <div className="text-xs text-arena-muted mt-1 leading-relaxed">{cat.description}</div>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Step 2: Topic ── */}
      {step === 'topic' && selectedCategory && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={goBack} className="text-arena-muted hover:text-arena-text text-sm">← Back</button>
            <h2 className="text-xl font-semibold">{selectedCategory.emoji} {selectedCategory.name} — Choose a Topic</h2>
          </div>
          <div className="space-y-2">
            {selectedCategory.topics.map(topic => (
              <button
                key={topic}
                onClick={() => { setSelectedTopic(topic); setStep('personality') }}
                className={`w-full arena-card p-4 text-left text-sm hover:border-arena-indigo/50 transition-all ${
                  selectedTopic === topic ? 'border-arena-indigo/70 bg-arena-indigo/10' : ''
                }`}
              >
                "{topic}"
              </button>
            ))}
            <button
              onClick={() => { setSelectedTopic(pickRandom(selectedCategory.topics)); setStep('personality') }}
              className="w-full arena-card p-4 text-left text-sm text-arena-amber border-arena-amber/20 hover:border-arena-amber/50 flex items-center gap-2 transition-all"
            >
              <Shuffle size={15} />
              Surprise me — random topic
            </button>
          </div>
        </motion.div>
      )}

      {/* ── Step 3: Personality ── */}
      {step === 'personality' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={goBack} className="text-arena-muted hover:text-arena-text text-sm">← Back</button>
            <h2 className="text-xl font-semibold">Choose Your Opponent</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {PERSONALITIES.map(p => (
              <button
                key={p.id}
                onClick={() => { setSelectedPersonality(p); setStep('thesis') }}
                className={`arena-card p-4 text-left hover:border-opacity-70 transition-all`}
                style={selectedPersonality?.id === p.id ? { borderColor: p.color, boxShadow: `0 0 20px ${p.color}30` } : {}}
              >
                <div className="text-3xl mb-2">{p.emoji}</div>
                <div className="font-bold text-sm" style={{ color: p.color }}>{p.name}</div>
                <div className="text-xs text-arena-muted mt-0.5 font-mono">{p.title}</div>
                <div className="text-xs text-arena-text/70 mt-2 leading-relaxed">{p.description}</div>
              </button>
            ))}
          </div>

          <div className="arena-card p-4 flex items-center justify-between">
            <div>
              <div className="font-semibold text-sm flex items-center gap-2">
                <Zap size={15} className="text-arena-amber" />
                Devil's Advocate Mode
              </div>
              <div className="text-xs text-arena-muted mt-0.5">
                AI takes the exact opposite of your thesis and attacks aggressively
              </div>
            </div>
            <button
              onClick={() => setDevilsAdvocate(!devilsAdvocate)}
              className={`w-12 h-6 rounded-full transition-all duration-300 relative ${devilsAdvocate ? 'bg-arena-amber' : 'bg-arena-border'}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-300 ${devilsAdvocate ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>
        </motion.div>
      )}

      {/* ── Step 4: Thesis ── */}
      {step === 'thesis' && selectedPersonality && selectedTopic && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={goBack} className="text-arena-muted hover:text-arena-text text-sm">← Back</button>
            <h2 className="text-xl font-semibold">State Your Opening Thesis</h2>
          </div>

          <div className="arena-card p-4 space-y-1">
            <p className="text-sm text-arena-muted">Topic:</p>
            <p className="font-semibold">"{selectedTopic}"</p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <div className="arena-card p-3 flex items-center gap-3 flex-1 min-w-[200px]" style={{ borderColor: `${selectedPersonality.color}40` }}>
              <span className="text-2xl">{selectedPersonality.emoji}</span>
              <div>
                <p className="font-bold text-sm" style={{ color: selectedPersonality.color }}>{selectedPersonality.name}</p>
                <p className="text-xs text-arena-muted">Your opponent</p>
              </div>
              {devilsAdvocate && (
                <span className="ml-auto text-xs bg-arena-amber/20 text-arena-amber border border-arena-amber/30 px-2 py-1 rounded-full font-mono">⚡ DA</span>
              )}
            </div>

            <div className="arena-card p-3 flex items-center gap-2 border-arena-indigo/30">
              <Languages size={16} className="text-arena-indigo-light" />
              <div>
                <p className="text-xs font-bold text-arena-indigo-light">{selectedLanguage.flag} {selectedLanguage.nativeName}</p>
                <button
                  onClick={() => setStep('language')}
                  className="text-xs text-arena-muted hover:text-arena-text underline"
                >
                  Change
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm text-arena-muted">
                Your opening thesis ({selectedLanguage.name}):
              </label>
              <button
                type="button"
                onClick={() => { unlockTTS(); toggleThesisMic() }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  isListening
                    ? 'bg-arena-danger/20 border-arena-danger text-arena-danger animate-pulse'
                    : 'bg-arena-card border-arena-border text-arena-indigo-light hover:border-arena-indigo/60'
                }`}
              >
                {isListening ? <Mic size={13} /> : <MicOff size={13} />}
                {isListening ? 'Listening… Tap to stop' : 'Speak Thesis'}
              </button>
            </div>
            <textarea
              value={interimThesis ? `${userThesis}${userThesis ? ' ' : ''}${interimThesis}` : userThesis}
              onChange={e => setUserThesis(e.target.value)}
              placeholder={thesisPlaceholder[selectedLanguage.code] || thesisPlaceholder['en-IN']}
              className="w-full bg-arena-card border border-arena-border rounded-xl p-4 text-sm text-arena-text placeholder-arena-muted resize-none focus:outline-none focus:border-arena-indigo/60 h-28 leading-relaxed"
            />
          </div>

          <button
            onClick={handleStart}
            disabled={!userThesis.trim()}
            className="w-full arena-btn-primary py-3 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Enter the Arena
            <ChevronRight size={18} />
          </button>
        </motion.div>
      )}
    </motion.div>
  )
}
