export interface DebateCategory {
  id: string
  name: string
  emoji: string
  description: string
  topics: string[]
}

export interface AIPersonality {
  id: string
  name: string
  title: string
  emoji: string
  color: string
  description: string
  style: string
}

export interface DebateLanguage {
  code: string        // BCP-47 tag e.g. 'en-IN'
  name: string        // display name
  nativeName: string  // name in that language
  flag: string        // emoji flag
  ttsVoiceHint: string // partial voice name hint for Web Speech
}

export interface DebateSetup {
  category: DebateCategory
  topic: string
  personality: AIPersonality
  devilsAdvocate: boolean
  userThesis: string
  language: DebateLanguage
}

export interface FallacyTag {
  id: string
  name: string
  quote: string
  explanation: string
}

export interface TurnScores {
  reasoning: number
  evidence: number
  clarity: number
  rebuttal: number
}

export interface TurnAnalysis {
  fallacies: FallacyTag[]
  weakAssumptions: string[]
  coachingTip: string
}

export interface DebateTurn {
  id: string
  speaker: 'user' | 'ai'
  text: string
  timestamp: number
  analysis?: TurnAnalysis
  scores?: TurnScores
}

export interface MomentumPoint {
  turn: number
  userScore: number
  aiScore: number
}

export interface DebateResult {
  id: string
  setup: DebateSetup
  turns: DebateTurn[]
  momentum: MomentumPoint[]
  finalScores: TurnScores
  grade: 'S' | 'A' | 'B' | 'C' | 'D'
  strongestMoment: string
  grandmasterRebuttal: string
  timestamp: number
  won: boolean
}

export interface LifetimeStats {
  totalDebates: number
  wins: number
  avgScores: TurnScores
  topFallacies: { name: string; count: number }[]
  debates: DebateResult[]
}

export type AppView = 'lobby' | 'arena' | 'verdict' | 'dashboard'
