// Each achievement has a `progress(snapshot)` that returns [current, target].
export const ACHIEVEMENTS = [
  { id: 'firstWin', emoji: '🏆', name: 'First Win', desc: 'Win your first match', progress: (s) => [s.totalMatchWins, 1] },
  { id: 'streak3', emoji: '🔥', name: '3 in a Row', desc: 'Win 3 rounds in a row', progress: (s) => [s.bestStreak, 3] },
  { id: 'flawless', emoji: '💀', name: 'Flawless Victory', desc: 'Win a match without losing a round', progress: (s) => [s.flawlessWins, 1] },
  { id: 'rockLord', emoji: '👑', name: 'Rock Lord', desc: 'Win 25 rounds with Rock', progress: (s) => [s.winsByChoice.rock || 0, 25] },
  { id: 'spockMaster', emoji: '🖖', name: 'Spock Master', desc: 'Win 10 matches in Lizard · Spock', progress: (s) => [s.variantMatchWins.lizardSpock || 0, 10] },
  { id: 'bestFriend', emoji: '🤝', name: 'Best Friend', desc: 'Play 10 friend matches', progress: (s) => [s.friendMatches, 10] },
  { id: 'veteran', emoji: '⚔️', name: 'Veteran', desc: 'Play 50 matches total', progress: (s) => [s.totalMatches, 50] },
]

export function evaluate(snapshot) {
  return ACHIEVEMENTS.filter((a) => {
    const [cur, target] = a.progress(snapshot)
    return cur >= target
  }).map((a) => a.id)
}
