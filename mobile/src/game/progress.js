import {
  recordRound, recordMatch, getSnapshot, recordUnlocks,
  getDailyDoneDate, markDailyDone,
} from '../storage.js'
import { ACHIEVEMENTS, evaluate } from './achievements.js'
import { getTodaysChallenge } from './dailyChallenges.js'

/** Records a round for stats ('cpu' | 'friend'). */
export function scoreRound(mode, outcome, choice) {
  recordRound(mode, outcome, { choice })
}

/**
 * Records a finished match. Returns { daily } where `daily` is the
 * challenge object if this match completed today's daily challenge.
 */
export function scoreMatch(mode, outcome, ctx) {
  recordMatch(mode, outcome, { variantId: ctx.variantId, flawless: outcome === 'win' && ctx.opponentScore === 0 })
  let daily = null
  if (outcome === 'win') {
    const challenge = getTodaysChallenge()
    if (getDailyDoneDate() !== challenge.date && challenge.check({ outcome, mode, ...ctx })) {
      markDailyDone(challenge.date)
      daily = challenge
    }
  }
  return { daily }
}

/** Returns achievement objects unlocked since the last check. */
export function newAchievements() {
  const ids = recordUnlocks(evaluate(getSnapshot()))
  return ids.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean)
}
