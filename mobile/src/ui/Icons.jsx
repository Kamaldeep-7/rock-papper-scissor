import Svg, { Path, Circle, Rect, G } from 'react-native-svg'

// Same icon set as the web design (24×24 stroke icons).
const ICONS = {
  monitor: <><Rect x="3" y="4" width="18" height="12" rx="2" /><Path d="M8 20h8M12 16v4" /></>,
  users: <><Circle cx="9" cy="8" r="3.2" /><Path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><Circle cx="17" cy="9" r="2.6" /><Path d="M16 13.6c2.9.2 5 2.1 5 4.9" /></>,
  cal: <><Rect x="3.5" y="5" width="17" height="15" rx="2" /><Path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" /></>,
  chev: <Path d="M9 5l7 7-7 7" />,
  home: <Path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  trophy: <Path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5c0 3 1.5 4.5 3.7 4.8M16 6h3.5c0 3-1.5 4.5-3.7 4.8M12 13v4M8 21h8M9 17h6" />,
  user: <><Circle cx="12" cy="8" r="4" /><Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>,
  gear: <><Circle cx="12" cy="12" r="3" /><Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  music: <><Path d="M9 18V5l11-2v13" /><Circle cx="6" cy="18" r="3" /><Circle cx="17" cy="16" r="3" /></>,
  bell: <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 20a1.9 1.9 0 0 0 3.4 0" />,
  pad: <><Path d="M7 7h10a5 5 0 0 1 4.8 6.2l-1 4a2.6 2.6 0 0 1-4.6.9L14.5 16h-5l-1.7 2.1a2.6 2.6 0 0 1-4.6-.9l-1-4A5 5 0 0 1 7 7z" /><Path d="M7 10v4M5 12h4M15.5 11h.01M17.5 13h.01" /></>,
  info: <><Circle cx="12" cy="12" r="9" /><Path d="M12 11v6M12 7.5h.01" /></>,
  target: <><Circle cx="12" cy="12" r="9" /><Circle cx="12" cy="12" r="5" /><Circle cx="12" cy="12" r="1.5" /></>,
  chip: <><Rect x="6" y="6" width="12" height="12" rx="2" /><Rect x="9.5" y="9.5" width="5" height="5" /><Path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></>,
  check: <Path d="M5 12.5l4.5 4.5L19 7.5" />,
  lock: <><Rect x="5" y="11" width="14" height="10" rx="2" /><Path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  back: <Path d="M20 12H5M11 5l-7 7 7 7" />,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
}

const FILLED = {
  play: <Path d="M6 4l15 8-15 8z" />,
  'users-f': <><Circle cx="12" cy="7.6" r="3.6" /><Circle cx="5.2" cy="9.4" r="2.7" /><Circle cx="18.8" cy="9.4" r="2.7" /><Path d="M5.6 20.5c0-3.9 2.8-6.4 6.4-6.4s6.4 2.5 6.4 6.4z" /><Path d="M.5 19.5c0-2.9 2.1-4.9 4.8-4.9 1 0 2 .3 2.7.8-1.3 1.2-2 2.6-2.2 4.1z" /><Path d="M23.5 19.5c0-2.9-2.1-4.9-4.8-4.9-1 0-2 .3-2.7.8 1.3 1.2 2 2.6 2.2 4.1z" /></>,
}

export function Icon({ name, size = 24, color = '#fff', strokeWidth = 2 }) {
  if (FILLED[name]) {
    return <Svg width={size} height={size} viewBox="0 0 24 24"><G fill={color}>{FILLED[name]}</G></Svg>
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name]}
      </G>
    </Svg>
  )
}

/** Palm-tree silhouette used on the neon menu buttons. */
const LEAF = 'M0 0C-9-8-21-9-31-3C-21-5-10-3 0 1.5Z'
function Frond({ x, y, s, angles }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      {angles.map((r) => <Path key={r} d={LEAF} transform={`rotate(${r})`} />)}
    </G>
  )
}
const A = [-35, 5, 45, 90, 135, 175, 215]
const B = [-38, 2, 40, 88, 138, 178, 218]

export function Palms({ color, style }) {
  return (
    <Svg viewBox="0 0 160 90" preserveAspectRatio="xMaxYMax slice" style={style}>
      <G fill={color}>
        <Path d="M0 90V80Q12 70 24 76Q34 66 48 74Q60 64 74 72Q88 64 100 72Q114 64 126 73Q142 66 160 71V90Z" />
        <Path d="M70 90C70 80 71 70 73 60" stroke={color} strokeWidth="1.8" fill="none" />
        <Frond x={73} y={60} s={0.5} angles={A} />
        <Path d="M100 90C99 76 101 60 106 44" stroke={color} strokeWidth="2.4" fill="none" />
        <Frond x={106} y={44} s={0.72} angles={A} />
        <Path d="M134 90C131 68 134 40 141 14" stroke={color} strokeWidth="3.4" fill="none" />
        <Frond x={141} y={14} s={1} angles={B} />
      </G>
    </Svg>
  )
}
