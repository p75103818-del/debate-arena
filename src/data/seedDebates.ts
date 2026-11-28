import type { DebateResult } from '../types'
import { CATEGORIES, PERSONALITIES, SUPPORTED_LANGUAGES } from './constants'

const EN = SUPPORTED_LANGUAGES[0] // en-IN default for seed data

export const SEED_DEBATES: DebateResult[] = [
  {
    id: 'seed-1',
    timestamp: Date.now() - 86400000 * 3,
    won: true,
    grade: 'A',
    setup: {
      category: CATEGORIES[0],
      topic: 'Social media is damaging teenage mental health',
      personality: PERSONALITIES[1],
      devilsAdvocate: false,
      userThesis: 'Social media platforms are psychologically engineered to maximize engagement at the cost of teen wellbeing, creating measurable increases in anxiety, depression, and social comparison.',
      language: EN,
    },
    turns: [
      {
        id: 't1',
        speaker: 'user',
        text: 'Social media is damaging teenage mental health. The correlation between Instagram usage and teen depression rates is well-documented, and platforms deliberately engineer addictive feedback loops.',
        timestamp: Date.now() - 86400000 * 3,
        scores: { reasoning: 72, evidence: 68, clarity: 80, rebuttal: 65 },
        analysis: {
          fallacies: [{ id: 'f1', name: 'Correlation ≠ Causation', quote: 'correlation between Instagram usage and teen depression', explanation: 'Correlation does not establish causation. Depression may drive social media use, not vice versa.' }],
          weakAssumptions: ['Assumes uniform impact across all users'],
          coachingTip: 'Lead with the strongest causal evidence — the leaked Facebook internal research showing Instagram worsens body image in 32% of teen girls.',
        },
      },
      {
        id: 't2',
        speaker: 'ai',
        text: 'The correlation you cite is real, but causation requires more than correlation. Teens who already struggle with depression may seek social media as a coping mechanism — that would reverse the causal arrow entirely. What\'s your strongest evidence that social media *causes* depression rather than the other way around?',
        timestamp: Date.now() - 86400000 * 3,
      },
      {
        id: 't3',
        speaker: 'user',
        text: 'The Jonathan Haidt research using passive vs active usage shows that passive scrolling specifically increases depressive symptoms in experimental conditions. Additionally, the internal Facebook documents from the 2021 Frances Haugen leak show the company knew Instagram worsened body image in teens and suppressed the findings.',
        timestamp: Date.now() - 86400000 * 3,
        scores: { reasoning: 85, evidence: 90, clarity: 82, rebuttal: 88 },
        analysis: {
          fallacies: [],
          weakAssumptions: ['Generalizing from specific demographics'],
          coachingTip: 'Excellent use of internal documents. Now propose the mechanism: variable-ratio reinforcement schedules (slot machine psychology) that make the platform clinically addictive.',
        },
      },
    ],
    momentum: [
      { turn: 1, userScore: 71, aiScore: 78 },
      { turn: 2, userScore: 86, aiScore: 70 },
      { turn: 3, userScore: 91, aiScore: 60 },
    ],
    finalScores: { reasoning: 82, evidence: 85, clarity: 80, rebuttal: 78 },
    strongestMoment: 'Your citation of the Frances Haugen leaks was devastatingly precise — using the opponent\'s own internal evidence against them is a masterclass in argumentation.',
    grandmasterRebuttal: 'The most compelling framing isn\'t "does social media harm teens?" but rather: "Would any rational regulator approve a product that its own research shows worsens eating disorders in 32% of users, and that company executives actively suppressed?" The question answers itself. This reframes the debate from correlation to corporate culpability — an unassailable position.',
  },
  {
    id: 'seed-2',
    timestamp: Date.now() - 86400000 * 7,
    won: false,
    grade: 'C',
    setup: {
      category: CATEGORIES[1],
      topic: 'Morality is objective, not subjective',
      personality: PERSONALITIES[0],
      devilsAdvocate: true,
      userThesis: 'Moral truths exist independently of human opinion, grounded in rationality and the nature of sentient suffering.',
      language: EN,
    },
    turns: [
      {
        id: 't1',
        speaker: 'user',
        text: 'Morality is objective. The wrongness of unnecessary suffering is not a matter of opinion — it is a logical consequence of what it means for suffering to exist.',
        timestamp: Date.now() - 86400000 * 7,
        scores: { reasoning: 65, evidence: 55, clarity: 70, rebuttal: 60 },
        analysis: {
          fallacies: [
            { id: 'f1', name: 'Naturalistic Fallacy', quote: 'logical consequence of what it means for suffering to exist', explanation: 'You\'re deriving an "ought" from an "is." The existence of suffering doesn\'t by itself create a moral obligation — that requires an additional normative premise.' },
            { id: 'f2', name: 'Circular Reasoning', quote: 'wrongness of unnecessary suffering', explanation: '"Unnecessary" already smuggles in a moral judgment. This is circular — you\'re assuming a moral framework to prove a moral framework.' },
          ],
          weakAssumptions: ['Assumes sentience is the relevant moral category', 'Assumes suffering is intrinsically bad'],
          coachingTip: 'Start from a defensible axiom: "If anything matters, suffering matters." Then build upward. Don\'t try to derive morality from pure logic — ground it in what any rational agent must accept.',
        },
      },
      {
        id: 't2',
        speaker: 'ai',
        text: 'You\'ve committed the naturalistic fallacy before the debate even began. "Suffering exists" is a descriptive fact. "Suffering is wrong" is a normative claim. You need a bridge — and no purely logical bridge exists. Hume proved this 300 years ago. How do you cross the is-ought gap without presupposing the very moral framework you\'re trying to prove?',
        timestamp: Date.now() - 86400000 * 7,
      },
    ],
    momentum: [
      { turn: 1, userScore: 62, aiScore: 85 },
      { turn: 2, userScore: 58, aiScore: 88 },
    ],
    finalScores: { reasoning: 60, evidence: 52, clarity: 68, rebuttal: 55 },
    strongestMoment: 'Your opening had a compelling intuitive appeal, but was quickly dismantled by the is-ought gap objection.',
    grandmasterRebuttal: 'The strongest defense of moral objectivism isn\'t through pure logic but through transcendental argument: "If moral relativism were true, the statement \'the Holocaust was wrong\' would only mean \'I disapprove of the Holocaust\' — which is so obviously false that it constitutes a reductio ad absurdum of relativism itself." Then pivot to constructive rationalism: moral facts are like mathematical facts — mind-independent but knowable through reason.',
  },
]
