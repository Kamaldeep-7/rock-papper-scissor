// Built-in player avatars: an emoji on a neon gradient badge.
export const AVATARS = [
  { id: 'cool', emoji: '😎', colors: ['#9b3cff', '#ff3fb4'] },
  { id: 'fox', emoji: '🦊', colors: ['#ff8a3d', '#ff3f8f'] },
  { id: 'tiger', emoji: '🐯', colors: ['#ffb52e', '#ff5a6e'] },
  { id: 'panda', emoji: '🐼', colors: ['#20d6d0', '#2a6bd8'] },
  { id: 'lion', emoji: '🦁', colors: ['#ffd166', '#ff8a3d'] },
  { id: 'frog', emoji: '🐸', colors: ['#8ef04a', '#1f7a4a'] },
  { id: 'octopus', emoji: '🐙', colors: ['#ff6fd6', '#6a1a86'] },
  { id: 'unicorn', emoji: '🦄', colors: ['#b48bff', '#ff7ad0'] },
  { id: 'dragon', emoji: '🐲', colors: ['#2fd17a', '#0f5a6e'] },
  { id: 'alien', emoji: '👽', colors: ['#5dffa8', '#9b3cff'] },
  { id: 'robot', emoji: '🤖', colors: ['#4ff3ff', '#3a1260'] },
  { id: 'ghost', emoji: '👻', colors: ['#c6b8e6', '#6a1f8f'] },
  { id: 'ninja', emoji: '🥷', colors: ['#ff3fb4', '#22143f'] },
  { id: 'wizard', emoji: '🧙', colors: ['#9b3cff', '#20d6d0'] },
  { id: 'hero', emoji: '🦸', colors: ['#ff5a6e', '#2a6bd8'] },
  { id: 'monkey', emoji: '🐵', colors: ['#ffb52e', '#86500f'] },
  { id: 'cat', emoji: '😺', colors: ['#ffd166', '#ff3fb4'] },
  { id: 'skull', emoji: '💀', colors: ['#c6b8e6', '#1a1033'] },
  { id: 'fire', emoji: '🔥', colors: ['#ffb52e', '#d81b8c'] },
  { id: 'crown', emoji: '👑', colors: ['#ffe58a', '#c9781c'] },
]

export function getAvatarById(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0]
}
