// Neon synthwave palette — matches the web design tokens in src/index.css
export const colors = {
  bg: '#1a1033',
  bg2: '#22143f',
  panel: 'rgba(38,22,72,0.85)',
  panel2: 'rgba(255,255,255,0.06)',
  edge: 'rgba(255,255,255,0.16)',
  ink: '#ffffff',
  muted: '#c6b8e6',
  pink: '#ff3fb4',
  pinkSoft: '#ff8ad4',
  purple: '#9b3cff',
  teal: '#20d6d0',
  gold: '#ffb52e',
  green: '#2fd17a',
  greenSoft: '#5dffa8',
  red: '#ff6b86',
  rock: '#ff5a6e',
  paper: '#ffd166',
  scissors: '#20d6d0',
  lizard: '#8ef04a',
  spock: '#b48bff',
}

export const font = {
  hd: 'Exo2_700Bold',
  hdItalic: 'Exo2_800ExtraBold_Italic',
  hdBlack: 'Exo2_900Black_Italic',
  hdSemi: 'Exo2_600SemiBold',
  tx: 'Barlow_400Regular',
  txSemi: 'Barlow_600SemiBold',
  script: 'Yellowtail_400Regular',
}

/** Coloured glow. Works on iOS; Android 9+ tints the elevation shadow. */
export function glow(color, radius = 14, elevation = 10) {
  return {
    shadowColor: color,
    shadowOpacity: 0.85,
    shadowRadius: radius,
    shadowOffset: { width: 0, height: 0 },
    elevation,
  }
}
