const ROCK = { id: 'rock', label: 'Rock', emoji: '✊', hotkey: 'r', color: 'var(--rock)' }
const PAPER = { id: 'paper', label: 'Paper', emoji: '✋', hotkey: 'p', color: 'var(--paper)' }
const SCISSORS = { id: 'scissors', label: 'Scissors', emoji: '✌️', hotkey: 's', color: 'var(--scissors)' }
const LIZARD = { id: 'lizard', label: 'Lizard', emoji: '🦎', hotkey: 'l', color: 'var(--lizard)' }
const SPOCK = { id: 'spock', label: 'Spock', emoji: '🖖', hotkey: 'k', color: 'var(--spock)' }

export const VARIANTS = {
  classic: {
    id: 'classic',
    name: 'Classic',
    icons: '✊✋✌️',
    choices: [ROCK, PAPER, SCISSORS],
    beats: {
      rock: ['scissors'],
      paper: ['rock'],
      scissors: ['paper'],
    },
  },
  lizardSpock: {
    id: 'lizardSpock',
    name: 'Lizard · Spock',
    icons: '🦎🖖',
    choices: [ROCK, PAPER, SCISSORS, LIZARD, SPOCK],
    beats: {
      rock: ['scissors', 'lizard'],
      paper: ['rock', 'spock'],
      scissors: ['paper', 'lizard'],
      lizard: ['paper', 'spock'],
      spock: ['scissors', 'rock'],
    },
  },
}

export const MOVES = { rock: ROCK, paper: PAPER, scissors: SCISSORS, lizard: LIZARD, spock: SPOCK }

const VERBS = {
  rock: { scissors: 'crushes', lizard: 'crushes' },
  paper: { rock: 'covers', spock: 'disproves' },
  scissors: { paper: 'cuts', lizard: 'decapitates' },
  lizard: { spock: 'poisons', paper: 'eats' },
  spock: { scissors: 'smashes', rock: 'vaporizes' },
}

/** "Rock crushes scissors" */
export function describeWin(winner, loser) {
  return `${MOVES[winner].label} ${VERBS[winner]?.[loser] || 'beats'} ${MOVES[loser].label.toLowerCase()}`
}

export function getVariant(id) {
  return VARIANTS[id] || VARIANTS.classic
}

export function getChoiceMap(variant) {
  return Object.fromEntries(variant.choices.map((c) => [c.id, c]))
}

export function decide(variant, a, b) {
  if (a === b) return 'draw'
  return variant.beats[a]?.includes(b) ? 'win' : 'lose'
}

export const REACTIONS = ['😂', '😱', '😤', '🔥', '💀', '🤝']
