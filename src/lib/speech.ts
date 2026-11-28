import { useRef, useCallback, useState, useEffect } from 'react'
import { SpeechRecognition } from '@capacitor-community/speech-recognition'

interface SpeechOptions {
  onResult: (finalText: string) => void
  onInterim?: (interimText: string) => void
  onEnd?: (finalText: string) => void
  onError?: (err: string) => void
  lang?: string // BCP-47 e.g. 'en-IN', 'hi-IN', 'ml-IN'
}

/**
 * Native Capacitor speech recognition hook powered by @capacitor-community/speech-recognition.
 * Passes the selected regional language code ('en-IN', 'hi-IN', 'ml-IN') to the Android engine.
 */
export function useSpeechRecognition({
  onResult,
  onInterim,
  onEnd,
  onError,
  lang = 'en-IN',
}: SpeechOptions) {
  const [isListening, setIsListening] = useState(false)
  const latestMatchRef = useRef('')
  const hasFinalizedRef = useRef(false)
  const isListeningRef = useRef(false)

  const callbacksRef = useRef({ onResult, onInterim, onEnd, onError })
  callbacksRef.current = { onResult, onInterim, onEnd, onError }

  const finalize = useCallback(() => {
    if (hasFinalizedRef.current) return
    hasFinalizedRef.current = true
    isListeningRef.current = false
    setIsListening(false)
    callbacksRef.current.onInterim?.('')

    const finalText = latestMatchRef.current.trim()
    if (finalText) {
      callbacksRef.current.onResult(finalText)
    }
    callbacksRef.current.onEnd?.(finalText)
    SpeechRecognition.removeAllListeners().catch(() => {})
  }, [])

  useEffect(() => {
    return () => {
      if (isListeningRef.current) {
        SpeechRecognition.stop().catch(() => {})
      }
      SpeechRecognition.removeAllListeners().catch(() => {})
    }
  }, [])

  const start = useCallback(async () => {
    try {
      const { available } = await SpeechRecognition.available()
      if (!available) {
        callbacksRef.current.onError?.('Native speech recognition is not available on this device.')
        return
      }

      let perms = await SpeechRecognition.checkPermissions()
      if (perms.speechRecognition !== 'granted') {
        perms = await SpeechRecognition.requestPermissions()
      }
      if (perms.speechRecognition !== 'granted') {
        callbacksRef.current.onError?.('Microphone permission denied. Please allow audio recording in Android Settings.')
        return
      }

      await SpeechRecognition.removeAllListeners()
      latestMatchRef.current = ''
      hasFinalizedRef.current = false

      await SpeechRecognition.addListener('partialResults', (data: { matches: string[] }) => {
        const text = data.matches?.[0]?.trim() ?? ''
        if (text) {
          latestMatchRef.current = text
          callbacksRef.current.onInterim?.(text)
        }
      })

      await SpeechRecognition.addListener('listeningState', (data: { status: 'started' | 'stopped' }) => {
        if (data.status === 'started') {
          isListeningRef.current = true
          setIsListening(true)
        } else if (data.status === 'stopped') {
          finalize()
        }
      })

      isListeningRef.current = true
      setIsListening(true)

      const res = await SpeechRecognition.start({
        language: lang,
        maxResults: 3,
        prompt: 'Speak your argument',
        partialResults: true,
        popup: false,
      })

      if (res?.matches?.[0]) {
        latestMatchRef.current = res.matches[0].trim()
        finalize()
      }
    } catch (err) {
      isListeningRef.current = false
      hasFinalizedRef.current = true
      setIsListening(false)
      callbacksRef.current.onInterim?.('')
      SpeechRecognition.removeAllListeners().catch(() => {})
      const message = err instanceof Error ? err.message : String(err)
      callbacksRef.current.onError?.(message || 'Failed to start native speech recognition.')
    }
  }, [lang, finalize])

  const stop = useCallback(async () => {
    try {
      await SpeechRecognition.stop()
    } catch {}
    finalize()
  }, [finalize])

  const toggle = useCallback(() => {
    if (isListeningRef.current) {
      void stop()
    } else {
      void start()
    }
  }, [start, stop])

  return { isListening, start, stop, toggle }
}

/**
 * Call inside a direct user click/tap handler to unlock WebView TTS playback.
 */
export function unlockTTS() {
  if (!window.speechSynthesis) return
  try {
    const utter = new SpeechSynthesisUtterance('')
    utter.volume = 0
    window.speechSynthesis.speak(utter)
  } catch {}
}

/**
 * Speak text using the best available voice for the given language tag.
 */
export function speak(
  text: string,
  lang = 'en-IN',
  options?: { rate?: number; pitch?: number; onEnd?: () => void }
) {
  if (!window.speechSynthesis || !text.trim()) {
    options?.onEnd?.()
    return
  }
  window.speechSynthesis.cancel()

  const utter = new SpeechSynthesisUtterance(text)
  utter.rate = options?.rate ?? 1
  utter.pitch = options?.pitch ?? 1
  utter.lang = lang
  utter.onend = () => options?.onEnd?.()
  utter.onerror = () => options?.onEnd?.()

  const trySpeak = (attemptsLeft: number) => {
    const voices = window.speechSynthesis.getVoices()
    if (voices.length === 0 && attemptsLeft > 0) {
      setTimeout(() => trySpeak(attemptsLeft - 1), 250)
      return
    }
    const exact = voices.find(v => v.lang.toLowerCase() === lang.toLowerCase())
    const prefix = voices.find(v => v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()))
    utter.voice = exact ?? prefix ?? null
    window.speechSynthesis.speak(utter)
  }

  if (window.speechSynthesis.getVoices().length > 0) {
    trySpeak(0)
  } else {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.onvoiceschanged = null
      trySpeak(0)
    }
    setTimeout(() => trySpeak(4), 300)
  }
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel()
}
