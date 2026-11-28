import type { DebateSetup, DebateTurn, TurnScores, TurnAnalysis, FallacyTag, MomentumPoint } from '../types'

const STORAGE_KEY_API = 'debate_arena_gemini_key'
const GEMINI_MODELS = ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite']

export function getGeminiApiKey(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_API)
    if (stored !== null && stored.trim()) return stored.trim()
  } catch {}
  return (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim() ?? ''
}

export function setGeminiApiKey(key: string): void {
  try {
    if (key.trim()) localStorage.setItem(STORAGE_KEY_API, key.trim())
    else localStorage.removeItem(STORAGE_KEY_API)
  } catch {}
}

export function hasLiveAIKey(): boolean {
  return getGeminiApiKey().length > 0
}

export interface AITurnResponse {
  ai_reply: string
  analysis: TurnAnalysis
  turn_scores: TurnScores
  source: 'gemini' | 'mock'
  warning?: string
}

export interface FinalVerdictResponse {
  grade: 'S' | 'A' | 'B' | 'C' | 'D'
  strongestMoment: string
  grandmasterRebuttal: string
  won: boolean
}

// ── Fallback mocked pools (used only if no API key or network failure) ───────

type LangKey = 'en-IN' | 'hi-IN' | 'ml-IN'

const FALLACY_POOL: Record<LangKey, Omit<FallacyTag, 'id'>[]> = {
  'en-IN': [
    { name: 'Ad Hominem', quote: '', explanation: 'Attacking the person rather than their argument.' },
    { name: 'Straw Man', quote: '', explanation: 'Misrepresenting an argument to make it easier to attack.' },
    { name: 'Correlation ≠ Causation', quote: '', explanation: 'Assuming two correlated things have a causal relationship.' },
    { name: 'Hasty Generalization', quote: '', explanation: 'Drawing broad conclusions from insufficient examples.' },
    { name: 'False Dichotomy', quote: '', explanation: 'Presenting only two options when more exist.' },
  ],
  'hi-IN': [
    { name: 'व्यक्ति-आक्रमण', quote: '', explanation: 'तर्क की जगह व्यक्ति पर हमला करना।' },
    { name: 'पुआल आदमी', quote: '', explanation: 'विरोधी के तर्क को गलत तरीके से प्रस्तुत करना।' },
    { name: 'सहसंबंध ≠ कार्य-कारण', quote: '', explanation: 'दो सहसंबद्ध चीज़ों के बीच कारणात्मक संबंध मान लेना।' },
    { name: 'जल्दबाज़ी में सामान्यीकरण', quote: '', explanation: 'अपर्याप्त उदाहरणों से व्यापक निष्कर्ष निकालना।' },
  ],
  'ml-IN': [
    { name: 'വ്യക്തി ആക്രമണം', quote: '', explanation: 'വാദത്തിനു പകരം വ്യക്തിയെ ആക്രമിക്കുക.' },
    { name: 'വൈക്കോൽ മനുഷ്യൻ', quote: '', explanation: 'എതിർ വാദം തെറ്റായി അവതരിപ്പിക്കുക.' },
    { name: 'സഹബന്ധം ≠ കാര്യകാരണം', quote: '', explanation: 'ബന്ധപ്പെട്ട രണ്ടു കാര്യങ്ങൾ കാരണ-ഫല ബന്ധത്തിൽ ഉള്ളതായി കരുതുക.' },
    { name: 'തെറ്റായ ദ്വന്ദ്വം', quote: '', explanation: 'രണ്ടു ഓപ്ഷൻ മാത്രം ഉള്ളതായി കാട്ടുക.' },
  ],
}

const COACHING_TIPS: Record<LangKey, string[]> = {
  'en-IN': [
    "Steel-man your opponent's position before attacking it — this demonstrates intellectual honesty.",
    'Ground your next point in a specific, verifiable example rather than a general principle.',
    'Anticipate the strongest counterargument and address it preemptively.',
  ],
  'hi-IN': [
    'पहले अपने विरोधी के तर्क को सबसे मज़बूत रूप में रखें, फिर उसे चुनौती दें।',
    'अपनी बात को एक विशेष, सत्यापन योग्य उदाहरण से समर्थित करें।',
    'सबसे मज़बूत प्रति-तर्क का पहले ही खंडन करें।',
  ],
  'ml-IN': [
    'ആദ്യം എതിരാളിയുടെ വാദം ഏറ്റവും ശക്തമായ രൂപത്തിൽ അവതരിപ്പിക്കൂ, പിന്നെ ആക്രമിക്കൂ.',
    'നിങ്ങളുടെ അടുത്ത പോയിന്റ് ഒരു നിർദ്ദിഷ്ട ഉദാഹരണം ഉപയോഗിച്ച് ഉറപ്പിക്കൂ.',
    'ഏറ്റവും ശക്തമായ പ്രതി-വാദം മുൻകൂട്ടി അഭിസംബോധന ചെയ്യൂ.',
  ],
}

const MOCK_REPLIES: Record<LangKey, Record<string, string[]>> = {
  'en-IN': {
    philosopher: [
      'Before we continue, what do you mean precisely by "{topic}"? You have assumed a definition that itself requires justification.',
      'Consider the contrapositive: if your thesis were true, what uncomfortable implications would follow?',
    ],
    scientist: [
      'The claim is interesting, but where is the causal evidence? Correlation alone cannot prove "{topic}".',
      'What falsifiable prediction does your thesis make, and what meta-analysis supports it?',
    ],
    psychologist: [
      'Notice how strongly that relies on intuition. Could motivated reasoning or confirmation bias be shaping your view?',
      'Are you applying the same epistemic standard to counter-evidence as you apply to your own thesis?',
    ],
    strategist: [
      'Follow the incentives: who benefits if your thesis holds, and what are the second-order consequences?',
      'You are overlooking the coordination problem and unintended effects at scale.',
    ],
    skeptic: [
      'That sounds conventional, yet edge cases break your rule immediately. How do you defend the counterexample?',
      'Let me steel-man your view, then ask: why should consensus here be trusted over historical counterexamples?',
    ],
  },
  'hi-IN': {
    philosopher: [
      'आगे बढ़ने से पहले, "{topic}" से आपका सटीक क्या तात्पर्य है? आपने एक परिभाषा मान ली है जिसे सिद्ध करना बाकी है।',
      'यदि आपकी बात सच है, तो इसके क्या असहज परिणाम होंगे? इस पर विचार करें।',
    ],
    scientist: [
      'यह दावा रोचक है, लेकिन "{topic}" को साबित करने के लिए ठोस कारणात्मक प्रमाण कहाँ है?',
      'आपका तर्क सहसंबंध पर टिका है; इसे सिद्ध करने के लिए नियंत्रित अध्ययन क्या कहता है?',
    ],
    psychologist: [
      'ध्यान दें कि यह तर्क सहज विश्वास पर निर्भर है। क्या यहाँ पुष्टिकरण पूर्वाग्रह काम कर रहा है?',
      'क्या आप विरोधी प्रमाणों पर भी वही मानक लागू कर रहे हैं जो अपने तर्क पर करते हैं?',
    ],
    strategist: [
      'प्रोत्साहन संरचना देखें: आपकी स्थिति से किसे लाभ होता है और इसके दूसरे क्रम के परिणाम क्या हैं?',
      'आप बड़े पैमाने पर होने वाले अनपेक्षित परिणामों को अनदेखा कर रहे हैं।',
    ],
    skeptic: [
      'यह पारंपरिक राय लगती है, लेकिन एक अपवाद ही आपके पूरे नियम को तोड़ देता है। इसका जवाब क्या है?',
      'मैं आपके तर्क को सबसे मज़बूत रूप में भी मान लूँ, तो भी क्या ऐतिहासिक उदाहरण इसे गलत नहीं ठहराते?',
    ],
  },
  'ml-IN': {
    philosopher: [
      'മുന്നോട്ട് പോകുന്നതിന് മുമ്പ്, "{topic}" എന്നതുകൊണ്ട് നിങ്ങൾ കൃത്യമായി എന്താണ് ഉദ്ദേശിക്കുന്നത്?',
      'നിങ്ങളുടെ വാദം ശരിയാണെങ്കിൽ, അതിന്റെ അസ്വസ്ഥജനകമായ പ്രത്യാഘാതങ്ങൾ എന്തായിരിക്കും?',
    ],
    scientist: [
      'ഈ വാദം രസകരമാണ്, പക്ഷേ "{topic}" തെളിയിക്കാൻ കൃത്യമായ കാര്യകാരണ തെളിവ് എവിടെ?',
      'കേവലം ബന്ധം മാത്രം പോരാ — ഏത് ശാസ്ത്രീയ പഠനമാണ് നിങ്ങളുടെ വാദത്തെ പിന്തുണയ്ക്കുന്നത്?',
    ],
    psychologist: [
      'നിങ്ങളുടെ വാദം സഹജബോധത്തെ ആശ്രയിക്കുന്നു. ഇവിടെ confirmation bias പ്രവർത്തിക്കുന്നുണ്ടോ?',
      'എതിർ തെളിവുകൾക്കും നിങ്ങളുടെ വാദത്തിനും ഒരേ മാനദണ്ഡമാണോ നിങ്ങൾ ഉപയോഗിക്കുന്നത്?',
    ],
    strategist: [
      'പ്രോത്സാഹനങ്ങൾ നോക്കൂ: ഇതിൽ നിന്ന് ആർക്കാണ് ലാഭം, രണ്ടാം ഘട്ട ഫലങ്ങൾ എന്താകും?',
      'വലിയ തോതിൽ നടപ്പാക്കുമ്പോഴുള്ള അപ്രതീക്ഷിത പ്രത്യാഘാതങ്ങൾ നിങ്ങൾ അവഗണിക്കുന്നു.',
    ],
    skeptic: [
      'ഇതൊരു സാധാരണ അഭിപ്രായമാണ്, പക്ഷേ ഒരു എതിർ ഉദാഹരണം തന്നെ ഈ വാദത്തെ തകർക്കുന്നു.',
      'നിങ്ങളുടെ വാദത്തിന്റെ ഏറ്റവും ശക്തമായ രൂപം എടുത്താലും, അപവാദങ്ങളെ എങ്ങനെ നേരിടും?',
    ],
  },
}

function getLangKey(langCode: string): LangKey {
  if (langCode === 'hi-IN') return 'hi-IN'
  if (langCode === 'ml-IN') return 'ml-IN'
  return 'en-IN'
}

export function buildSystemPrompt(setup: DebateSetup): string {
  const langName = setup.language?.name ?? 'English'
  const langCode = setup.language?.code ?? 'en-IN'
  return [
    setup.personality.style,
    `Debate Topic: "${setup.topic}"`,
    `User's Opening Thesis: "${setup.userThesis}"`,
    setup.devilsAdvocate
      ? `DEVIL'S ADVOCATE MODE: Take the exact opposite stance to the user's thesis and challenge every weakness sharply.`
      : `Challenge the user's argument constructively and sharply in character.`,
    ``,
    `LANGUAGE DIRECTIVE (MANDATORY):`,
    `You MUST write every single field of your JSON response — "ai_reply", fallacy names, fallacy explanations, "weakAssumptions", and "coachingTip" — strictly in ${langName} (${langCode}).`,
    `If ${langName} is Hindi, write natural conversational Hindi in Devanagari script.`,
    `If ${langName} is Malayalam, write natural conversational Malayalam in Malayalam script.`,
    `Keep "ai_reply" concise (2 to 4 crisp, spoken-style sentences) so it sounds natural when read aloud by text-to-speech, and end with a sharp follow-up question or challenge.`,
  ].join('\n')
}

// ── Gemini API caller ────────────────────────────────────────────────────────

async function callGeminiJSON<T>(
  systemPrompt: string,
  userPrompt: string,
  responseSchema: Record<string, unknown>
): Promise<T> {
  const apiKey = getGeminiApiKey()
  if (!apiKey) throw new Error('Missing Gemini API key')

  let lastError: unknown = null
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema,
              temperature: 0.7,
            },
          }),
        }
      )

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`)
      }

      const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) throw new Error('Empty response from Gemini')
      return JSON.parse(text) as T
    } catch (err) {
      lastError = err
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Gemini request failed')
}

function sleep(ms: number) { return new Promise(res => setTimeout(res, ms)) }
function randomBetween(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min }
function pickRandom<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }
function extractQuote(text: string): string {
  const words = text.split(' ').filter(Boolean)
  if (!words.length) return ''
  const start = randomBetween(0, Math.max(0, words.length - 4))
  return words.slice(start, start + Math.min(5, words.length)).join(' ')
}

function clampScore(n: unknown, fallback = 70): number {
  const num = Number(n)
  if (!Number.isFinite(num)) return fallback
  return Math.max(0, Math.min(100, Math.round(num)))
}

async function streamTextChunks(text: string, onStream?: (chunk: string) => void) {
  if (!onStream) return
  const words = text.split(' ')
  for (const word of words) {
    onStream(word + ' ')
    await sleep(22)
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function generateAITurn(
  setup: DebateSetup,
  userText: string,
  turnIndex: number,
  onStream?: (chunk: string) => void,
  history: DebateTurn[] = []
): Promise<AITurnResponse> {
  const systemPrompt = buildSystemPrompt(setup)

  if (hasLiveAIKey()) {
    try {
      const transcript = history
        .map(t => `${t.speaker === 'user' ? 'User' : setup.personality.name}: ${t.text}`)
        .join('\n')

      const prompt = turnIndex === 0
        ? `This is the opening turn of the debate. The user's opening thesis is: "${setup.userThesis}".\nDeliver your sharp opening challenge/counterargument in ${setup.language?.name ?? 'English'} and evaluate their opening thesis.`
        : `Debate transcript so far:\n${transcript}\n\nLatest User Argument (Turn ${turnIndex}): "${userText}"\n\nRespond directly to what the user just argued. Detect any logical fallacies (with exact short quote from their latest argument), list weak assumptions (0-2), give 1 actionable coaching tip, and score this turn 0-100 on reasoning, evidence, clarity, and rebuttal.`

      const raw = await callGeminiJSON<{
        ai_reply: string
        analysis: {
          fallacies: { name: string; quote: string; explanation: string }[]
          weakAssumptions: string[]
          coachingTip: string
        }
        turn_scores: { reasoning: number; evidence: number; clarity: number; rebuttal: number }
      }>(systemPrompt, prompt, {
        type: 'OBJECT',
        properties: {
          ai_reply: { type: 'STRING' },
          analysis: {
            type: 'OBJECT',
            properties: {
              fallacies: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    name: { type: 'STRING' },
                    quote: { type: 'STRING' },
                    explanation: { type: 'STRING' },
                  },
                  required: ['name', 'quote', 'explanation'],
                },
              },
              weakAssumptions: { type: 'ARRAY', items: { type: 'STRING' } },
              coachingTip: { type: 'STRING' },
            },
            required: ['fallacies', 'weakAssumptions', 'coachingTip'],
          },
          turn_scores: {
            type: 'OBJECT',
            properties: {
              reasoning: { type: 'INTEGER' },
              evidence: { type: 'INTEGER' },
              clarity: { type: 'INTEGER' },
              rebuttal: { type: 'INTEGER' },
            },
            required: ['reasoning', 'evidence', 'clarity', 'rebuttal'],
          },
        },
        required: ['ai_reply', 'analysis', 'turn_scores'],
      })

      await streamTextChunks(raw.ai_reply, onStream)

      return {
        ai_reply: raw.ai_reply,
        analysis: {
          fallacies: (raw.analysis?.fallacies ?? []).slice(0, 3).map((f, i) => ({
            id: `f-${Date.now()}-${i}`,
            name: f.name,
            quote: f.quote,
            explanation: f.explanation,
          })),
          weakAssumptions: raw.analysis?.weakAssumptions ?? [],
          coachingTip: raw.analysis?.coachingTip ?? '',
        },
        turn_scores: {
          reasoning: clampScore(raw.turn_scores?.reasoning),
          evidence: clampScore(raw.turn_scores?.evidence),
          clarity: clampScore(raw.turn_scores?.clarity),
          rebuttal: turnIndex === 0 ? 0 : clampScore(raw.turn_scores?.rebuttal),
        },
        source: 'gemini',
      }
    } catch (err) {
      console.warn('Gemini turn failed, falling back to local mock:', err)
      return generateMockTurn(setup, userText, turnIndex, onStream, err instanceof Error ? err.message : 'Gemini unavailable')
    }
  }

  return generateMockTurn(setup, userText, turnIndex, onStream)
}

async function generateMockTurn(
  setup: DebateSetup,
  userText: string,
  turnIndex: number,
  onStream?: (chunk: string) => void,
  warning?: string
): Promise<AITurnResponse> {
  await sleep(600)
  const lk = getLangKey(setup.language?.code ?? 'en-IN')
  const langReplies = MOCK_REPLIES[lk]
  const replies = langReplies[setup.personality.id] || langReplies['skeptic']
  const baseReply = pickRandom(replies).replace('{topic}', setup.topic)

  await streamTextChunks(baseReply, onStream)

  const fallacyCount = turnIndex <= 1 ? 1 : randomBetween(0, 1)
  const selectedFallacies = [...FALLACY_POOL[lk]]
    .sort(() => Math.random() - 0.5)
    .slice(0, fallacyCount)
    .map((f, i) => ({
      ...f,
      id: `f-${Date.now()}-${i}`,
      quote: extractQuote(userText),
    }))

  return {
    ai_reply: baseReply,
    analysis: {
      fallacies: selectedFallacies,
      weakAssumptions: [],
      coachingTip: pickRandom(COACHING_TIPS[lk]),
    },
    turn_scores: {
      reasoning: randomBetween(62, 88),
      evidence: randomBetween(55, 86),
      clarity: randomBetween(66, 92),
      rebuttal: turnIndex === 0 ? 0 : randomBetween(58, 88),
    },
    source: 'mock',
    warning,
  }
}

export async function generateVerdict(
  setup: DebateSetup,
  turns: DebateTurn[],
  _momentum: MomentumPoint[]
): Promise<FinalVerdictResponse> {
  const userTurns = turns.filter(t => t.speaker === 'user')
  const avgScore = userTurns.reduce((acc, t) => {
    if (!t.scores) return acc
    return acc + (t.scores.reasoning + t.scores.evidence + t.scores.clarity + t.scores.rebuttal) / 4
  }, 0) / Math.max(userTurns.length, 1)

  const fallbackGrade: 'S' | 'A' | 'B' | 'C' | 'D' =
    avgScore >= 88 ? 'S' :
    avgScore >= 78 ? 'A' :
    avgScore >= 65 ? 'B' :
    avgScore >= 50 ? 'C' : 'D'

  if (hasLiveAIKey()) {
    try {
      const transcript = turns
        .map(t => `${t.speaker === 'user' ? 'User' : setup.personality.name}: ${t.text}`)
        .join('\n')
      const langName = setup.language?.name ?? 'English'

      const raw = await callGeminiJSON<FinalVerdictResponse>(
        `You are an impartial grandmaster debate judge. Write "strongestMoment" and "grandmasterRebuttal" strictly in ${langName}.`,
        `Topic: "${setup.topic}"\nUser's Opening Thesis: "${setup.userThesis}"\nAverage turn score: ${Math.round(avgScore)}\n\nTranscript:\n${transcript}\n\nReturn the final grade (S/A/B/C/D), whether the user won (boolean), their strongest moment, and a rewritten Grandmaster Rebuttal in ${langName}.`,
        {
          type: 'OBJECT',
          properties: {
            grade: { type: 'STRING', enum: ['S', 'A', 'B', 'C', 'D'] },
            won: { type: 'BOOLEAN' },
            strongestMoment: { type: 'STRING' },
            grandmasterRebuttal: { type: 'STRING' },
          },
          required: ['grade', 'won', 'strongestMoment', 'grandmasterRebuttal'],
        }
      )
      return raw
    } catch (err) {
      console.warn('Gemini verdict failed, using fallback:', err)
    }
  }

  await sleep(700)
  const lk = getLangKey(setup.language?.code ?? 'en-IN')
  return {
    grade: fallbackGrade,
    won: avgScore >= 72,
    strongestMoment:
      lk === 'hi-IN'
        ? 'आपने विषय पर स्पष्ट पक्ष रखा और मुख्य बिंदु को मजबूती से प्रस्तुत किया।'
        : lk === 'ml-IN'
        ? 'നിങ്ങൾ വിഷയത്തിൽ വ്യക്തമായ നിലപാട് സ്വീകരിക്കുകയും പ്രധാന വാദം ശക്തമായി അവതരിപ്പിക്കുകയും ചെയ്തു.'
        : 'You held a clear, consistent thesis and engaged directly with counterarguments.',
    grandmasterRebuttal:
      lk === 'hi-IN'
        ? 'सबसे प्रभावशाली उत्तर पहले विरोधी के सबसे मज़बूत तर्क को स्वीकार करता है, फिर प्रमाण और द्वितीय-क्रम परिणामों के आधार पर बहस की शर्तें बदल देता है।'
        : lk === 'ml-IN'
        ? 'ഏറ്റവും ശക്തമായ മറുപടി ആദ്യം എതിരാളിയുടെ മികച്ച വാദം അംഗീകരിച്ച്, തുടർന്ന് തെളിവുകളുടെയും ദീർഘകാല ഫലങ്ങളുടെയും അടിസ്ഥാനത്തിൽ ചർച്ചയുടെ ദിശ മാറ്റുന്നു.'
        : 'A grandmaster rebuttal first steel-mans the opponent’s strongest point, then reframes the debate around verifiable causal mechanisms and second-order consequences.',
  }
}
