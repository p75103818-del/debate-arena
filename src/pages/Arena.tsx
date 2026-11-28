import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import type { DebateSetup, DebateTurn, TurnScores, MomentumPoint } from '../types'
import { generateAITurn, generateVerdict, hasLiveAIKey } from '../lib/aiService'
import { useSpeechRecognition, speak, stopSpeaking, unlockTTS } from '../lib/speech'
import ChatBubble from '../components/ChatBubble'
import CoachPanel from '../components/CoachPanel'
import { Send, Mic, MicOff, Volume2, VolumeX, Flag, ChevronLeft, PanelRight, Languages, Sparkles, AlertCircle } from 'lucide-react'

export default function Arena() {
  const navigate = useNavigate()
  const [setup, setSetup] = useState<DebateSetup | null>(null)
  const [turns, setTurns] = useState<DebateTurn[]>([])
  const [inputText, setInputText] = useState('')
  const [interimText, setInterimText] = useState('')
  const [isAIThinking, setIsAIThinking] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [lastScores, setLastScores] = useState<TurnScores | null>(null)
  const [lastTip, setLastTip] = useState<string | null>(null)
  const [momentum, setMomentum] = useState<MomentumPoint[]>([])
  const [ttsEnabled, setTtsEnabled] = useState(true)
  const [autoSendVoice, setAutoSendVoice] = useState(true)
  const [showCoach, setShowCoach] = useState(false)
  const [isEnding, setIsEnding] = useState(false)
  const [speechError, setSpeechError] = useState<string | null>(null)
  const [aiStatus, setAiStatus] = useState<'gemini' | 'mock'>(() => (hasLiveAIKey() ? 'gemini' : 'mock'))
  const chatEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const turnsRef = useRef<DebateTurn[]>([])
  const inputTextRef = useRef('')
  turnsRef.current = turns
  inputTextRef.current = inputText

  useEffect(() => {
    const raw = sessionStorage.getItem('debate_setup')
    if (!raw) { navigate('/'); return }
    const s = JSON.parse(raw) as DebateSetup
    setSetup(s)
    const timer = setTimeout(() => sendOpeningAITurn(s), 250)
    return () => {
      clearTimeout(timer)
      stopSpeaking()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [turns, streamText])

  async function sendOpeningAITurn(s: DebateSetup) {
    setIsAIThinking(true)
    setStreamText('')
    let streamed = ''
    try {
      const result = await generateAITurn(
        s,
        s.userThesis,
        0,
        (chunk) => {
          streamed += chunk
          setStreamText(streamed)
        },
        []
      )
      setAiStatus(result.source)
      if (result.warning) setSpeechError(`Using offline fallback (${result.warning})`)
      const aiTurn: DebateTurn = {
        id: `turn-${Date.now()}-ai`,
        speaker: 'ai',
        text: result.ai_reply,
        timestamp: Date.now(),
      }
      setTurns([aiTurn])
      setStreamText('')
      if (ttsEnabled) speak(result.ai_reply, s.language?.code ?? 'en-IN')
    } finally {
      setIsAIThinking(false)
    }
  }

  const submitUserArgument = useCallback(async (rawText: string) => {
    const clean = rawText.trim()
    if (!clean || isAIThinking || !setup) return

    const currentTurns = turnsRef.current
    const userTurn: DebateTurn = {
      id: `turn-${Date.now()}-user`,
      speaker: 'user',
      text: clean,
      timestamp: Date.now(),
    }

    const updatedTurns = [...currentTurns, userTurn]
    setTurns(updatedTurns)
    setInputText('')
    setInterimText('')
    setSpeechError(null)
    setIsAIThinking(true)
    setStreamText('')

    let streamed = ''
    try {
      const userTurnNumber = updatedTurns.filter(t => t.speaker === 'user').length
      const result = await generateAITurn(
        setup,
        clean,
        userTurnNumber,
        (chunk) => {
          streamed += chunk
          setStreamText(streamed)
        },
        currentTurns
      )

      setAiStatus(result.source)
      if (result.warning) setSpeechError(`Using offline fallback (${result.warning})`)

      const enrichedUserTurn: DebateTurn = {
        ...userTurn,
        analysis: result.analysis,
        scores: result.turn_scores,
      }

      const aiTurn: DebateTurn = {
        id: `turn-${Date.now()}-ai`,
        speaker: 'ai',
        text: result.ai_reply,
        timestamp: Date.now(),
      }

      setTurns([...currentTurns, enrichedUserTurn, aiTurn])
      setStreamText('')
      setLastScores(result.turn_scores)
      setLastTip(result.analysis.coachingTip)

      const avg = (s: TurnScores) => (s.reasoning + s.evidence + s.clarity + s.rebuttal) / 4
      const latestUserScore = result.turn_scores ? avg(result.turn_scores) : 70
      setMomentum(prev => [...prev, {
        turn: prev.length + 1,
        userScore: Math.round(latestUserScore),
        aiScore: Math.round(70 + Math.random() * 18),
      }])

      if (ttsEnabled) speak(result.ai_reply, setup.language?.code ?? 'en-IN')
    } finally {
      setIsAIThinking(false)
    }
  }, [isAIThinking, setup, ttsEnabled])

  const handleSend = useCallback(() => {
    submitUserArgument(inputText)
  }, [inputText, submitUserArgument])

  const { isListening, stop: stopMic, toggle: toggleMic } = useSpeechRecognition({
    onResult: (finalText) => {
      const next = inputTextRef.current ? `${inputTextRef.current} ${finalText}` : finalText
      inputTextRef.current = next
      setInputText(next)
    },
    onInterim: (interim) => setInterimText(interim),
    onEnd: (finalText) => {
      setInterimText('')
      const combined = inputTextRef.current.trim()
      if (autoSendVoice && finalText.trim() && combined) {
        inputTextRef.current = ''
        setInputText('')
        submitUserArgument(combined)
      }
    },
    onError: (err) => setSpeechError(err),
    lang: setup?.language?.code ?? 'en-IN',
  })

  const handleMicTap = () => {
    if (isAIThinking) return
    setSpeechError(null)
    stopSpeaking()
    unlockTTS()
    toggleMic()
  }

  const handleEndDebate = async () => {
    if (!setup || isEnding) return
    stopMic()
    stopSpeaking()
    setIsEnding(true)
    const verdict = await generateVerdict(setup, turns, momentum)
    const result = {
      id: `debate-${Date.now()}`,
      setup,
      turns,
      momentum,
      finalScores: lastScores || { reasoning: 70, evidence: 70, clarity: 70, rebuttal: 70 },
      grade: verdict.grade,
      strongestMoment: verdict.strongestMoment,
      grandmasterRebuttal: verdict.grandmasterRebuttal,
      timestamp: Date.now(),
      won: verdict.won,
    }
    sessionStorage.setItem('debate_result', JSON.stringify(result))
    navigate('/verdict')
  }

  if (!setup) return (
    <div className="flex items-center justify-center h-64 text-arena-muted">Loading arena…</div>
  )

  const userTurnCount = turns.filter(t => t.speaker === 'user').length
  const displayedInput = interimText
    ? `${inputText}${inputText ? ' ' : ''}${interimText}`
    : inputText

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-[calc(100vh-56px)] flex flex-col"
    >
      {/* Top bar */}
      <div className="border-b border-arena-border bg-arena-card/60 px-3 sm:px-4 py-2 flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <button onClick={() => { stopSpeaking(); stopMic(); navigate('/') }} className="text-arena-muted hover:text-arena-text">
          <ChevronLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-arena-muted truncate">{setup.category.emoji} {setup.category.name}</p>
          <p className="text-xs sm:text-sm font-semibold truncate">"{setup.topic}"</p>
        </div>
        <div className="flex items-center gap-1.5 text-sm flex-shrink-0">
          <span className="text-xl sm:text-2xl">{setup.personality.emoji}</span>
          <span className="hidden md:block font-medium" style={{ color: setup.personality.color }}>
            {setup.personality.name}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {/* AI mode indicator */}
          <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono border ${
            aiStatus === 'gemini'
              ? 'bg-arena-success/10 border-arena-success/30 text-arena-success'
              : 'bg-arena-amber/10 border-arena-amber/30 text-arena-amber'
          }`}>
            <Sparkles size={10} />
            {aiStatus === 'gemini' ? 'Gemini' : 'Mock'}
          </span>

          {/* Language indicator with mic-active feedback */}
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-mono border transition-all ${
              isListening
                ? 'bg-arena-danger/20 border-arena-danger/60 text-arena-danger animate-pulse'
                : 'bg-arena-card border-arena-border text-arena-muted'
            }`}
            title={`Mic listening in: ${setup.language?.name ?? 'English'} (${setup.language?.code ?? 'en-IN'})`}
          >
            <Languages size={11} />
            <span className="hidden xs:inline">{setup.language?.flag ?? '🇮🇳'}</span>
            <span>{setup.language?.code ?? 'en-IN'}</span>
          </div>

          <button
            onClick={() => {
              const next = !ttsEnabled
              setTtsEnabled(next)
              if (next) unlockTTS()
              else stopSpeaking()
            }}
            className={`p-1.5 rounded-lg transition-colors ${ttsEnabled ? 'text-arena-indigo-light bg-arena-indigo/10' : 'text-arena-muted'}`}
            title={ttsEnabled ? 'AI voice ON (tap to mute)' : 'AI voice OFF (tap to enable)'}
          >
            {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            onClick={() => setShowCoach(!showCoach)}
            className={`p-1.5 rounded-lg transition-colors ${showCoach ? 'text-arena-indigo-light bg-arena-indigo/10' : 'text-arena-muted'}`}
            title="Toggle coach panel"
          >
            <PanelRight size={16} />
          </button>

          <button
            onClick={handleEndDebate}
            disabled={userTurnCount < 1 || isEnding}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-arena-danger/20 hover:bg-arena-danger/30 text-arena-danger border border-arena-danger/30 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Flag size={13} />
            <span className="hidden sm:inline">{isEnding ? 'Scoring…' : 'End'}</span>
          </button>
        </div>
      </div>

      {/* Speech / AI warning banner */}
      {speechError && (
        <div className="bg-arena-amber/15 border-b border-arena-amber/30 px-4 py-1.5 flex items-center justify-between text-xs text-arena-amber">
          <span className="flex items-center gap-1.5">
            <AlertCircle size={13} />
            {speechError}
          </span>
          <button onClick={() => setSpeechError(null)} className="underline ml-2">Dismiss</button>
        </div>
      )}

      {/* Main 2-column layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat feed */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
            {/* Opening thesis card */}
            <div className="arena-card p-3 border-l-4 border-arena-indigo/60">
              <p className="text-xs text-arena-muted mb-1">Your Opening Thesis</p>
              <p className="text-sm text-arena-text/80 italic">"{setup.userThesis}"</p>
            </div>

            {turns.map((turn) => (
              <ChatBubble
                key={turn.id}
                turn={turn}
                personalityEmoji={setup.personality.emoji}
                onSpeak={(text) => {
                  unlockTTS()
                  speak(text, setup.language?.code ?? 'en-IN')
                }}
              />
            ))}

            {/* AI streaming bubble */}
            {isAIThinking && streamText && (
              <ChatBubble
                turn={{ id: 'streaming', speaker: 'ai', text: '', timestamp: Date.now() }}
                personalityEmoji={setup.personality.emoji}
                isStreaming
                streamText={streamText}
              />
            )}

            {/* Thinking indicator */}
            {isAIThinking && !streamText && (
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg bg-arena-card border border-arena-border">
                  {setup.personality.emoji}
                </div>
                <div className="arena-card px-4 py-3 text-sm text-arena-muted flex items-center gap-2 rounded-tl-sm">
                  <span className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full bg-arena-muted animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </span>
                  {setup.personality.name} is thinking…
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Voice + Text Input Bar */}
          <div className="border-t border-arena-border p-3 flex-shrink-0 bg-arena-bg/90 space-y-2">
            {/* Prominent Tap-to-Speak bar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMicTap}
                disabled={isAIThinking}
                className={`flex-1 py-2.5 px-4 rounded-xl border font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 ${
                  isListening
                    ? 'bg-arena-danger/20 border-arena-danger text-arena-danger animate-pulse'
                    : 'bg-arena-indigo/15 border-arena-indigo/40 text-arena-indigo-light hover:bg-arena-indigo/25'
                }`}
              >
                {isListening ? <Mic size={16} /> : <MicOff size={16} />}
                {isListening
                  ? `Listening in ${setup.language?.nativeName ?? 'English'}… Speak now (tap to stop)`
                  : `Tap to Speak (${setup.language?.nativeName ?? 'English'})`}
              </button>

              <button
                type="button"
                onClick={() => setAutoSendVoice(!autoSendVoice)}
                className={`px-2.5 py-2.5 rounded-xl border text-[11px] font-mono transition-colors ${
                  autoSendVoice
                    ? 'bg-arena-success/15 border-arena-success/40 text-arena-success'
                    : 'bg-arena-card border-arena-border text-arena-muted'
                }`}
                title="Automatically send as soon as you finish speaking"
              >
                Auto {autoSendVoice ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex gap-2 items-end">
              <textarea
                ref={textareaRef}
                value={displayedInput}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
                }}
                placeholder={`Speak above or type in ${setup.language?.name ?? 'English'}…`}
                disabled={isAIThinking}
                className="flex-1 bg-arena-card border border-arena-border rounded-xl px-3.5 py-2.5 text-sm text-arena-text placeholder-arena-muted resize-none focus:outline-none focus:border-arena-indigo/60 max-h-28 leading-relaxed disabled:opacity-50"
                rows={2}
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || isAIThinking}
                className="p-3 rounded-xl bg-arena-indigo hover:bg-arena-indigo-light text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                title="Send argument"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Coach panel */}
        <AnimatePresence>
          {showCoach && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-l border-arena-border overflow-hidden flex-shrink-0"
            >
              <div className="w-[260px] h-full overflow-y-auto p-3">
                <CoachPanel
                  scores={lastScores}
                  coachingTip={lastTip}
                  turnCount={userTurnCount}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
