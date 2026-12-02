import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Icon, Palms } from './Icons.jsx'
import { colors, font, glow } from '../theme.js'

const pressScale = ({ pressed }) => (pressed ? { transform: [{ scale: 0.97 }] } : null)

/** Pill call-to-action. kind: 'pink' | 'teal' | 'soft' */
export function Cta({ label, kind = 'pink', onPress, disabled, style, small }) {
  const grad = kind === 'teal' ? ['#22c9cf', '#1b6fb8'] : kind === 'soft' ? [colors.panel, colors.panel] : ['#ff4fbf', '#c4138a']
  const border = kind === 'teal' ? '#7ff3ee' : kind === 'soft' ? colors.edge : colors.pinkSoft
  const shadow = kind === 'soft' ? null : glow(kind === 'teal' ? colors.teal : colors.pink, 12, 8)
  return (
    <Pressable onPress={onPress} disabled={disabled} style={(s) => [pressScale(s), { opacity: disabled ? 0.55 : 1 }, style]}>
      <LinearGradient colors={grad} style={[styles.cta, { borderColor: border, borderWidth: kind === 'soft' ? 1.5 : 2 }, small && styles.ctaSmall, shadow]}>
        <Text style={[styles.ctaText, small && { fontSize: 16 }]} numberOfLines={1}>{label}</Text>
      </LinearGradient>
    </Pressable>
  )
}

const NEON = {
  pink: { border: '#ff6fd6', glow: '#ff2fb0', grad: ['#3a1260', '#6a1a86', '#a8248f', '#d63a8a'], icon: '#ff6fd6', palms: '#38094a' },
  teal: { border: '#4ff3ff', glow: '#1fd6e6', grad: ['#0c3550', '#0f5a6e', '#13868f', '#1aa59e'], icon: '#46e6f7', palms: '#05303c' },
  gold: { border: '#ffbe3d', glow: '#ff9d1a', grad: ['#22130b', '#3a200f', '#86500f', '#c9781c'], icon: '#ffc53d' },
  done: { border: '#5dffa8', glow: '#2fd17a', grad: ['#0c2418', '#12402a', '#1f7a4a'], icon: '#5dffa8' },
}

/** Big glowing menu button from the home screen. */
export function NeonButton({ tone, icon, title, subtitle, onPress }) {
  const t = NEON[tone]
  return (
    <Pressable onPress={onPress} style={pressScale}>
      <View style={[styles.nbtnOuter, { borderColor: t.border }, glow(t.glow, 18, 14)]}>
        <LinearGradient colors={t.grad} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.nbtn}>
          {t.palms && <Palms color={t.palms} style={styles.palms} />}
          <View style={styles.nbtnIcon}><Icon name={icon} size={38} color={t.icon} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.nbtnTitle, subtitle && { fontSize: 24 }]}>{title}</Text>
            {!!subtitle && <Text style={styles.nbtnSub}>{subtitle}</Text>}
          </View>
          <Icon name="chev" size={30} color="#fff" strokeWidth={3} />
        </LinearGradient>
      </View>
    </Pressable>
  )
}

/** Header artwork that fades into the background. */
export function Art({ source, children, ratio = 0.8 }) {
  const { width } = useWindowDimensions()
  const w = Math.min(width, 460)
  const h = w * ratio
  return (
    <View style={{ width: w, height: h, alignSelf: 'center', overflow: 'hidden' }}>
      <Image source={source} style={{ position: 'absolute', top: 0, left: 0, width: w, height: h }} resizeMode="cover" />
      <LinearGradient colors={['transparent', colors.bg2]} locations={[0.65, 1]} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  )
}

/** Neon script title for screens without artwork. */
export function ScriptHero({ title, height = 180, children, sun = true }) {
  return (
    <View style={{ height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {sun && (
        <LinearGradient colors={['#160c34', '#3a1a66', '#ff3f8f', '#ff8a3d']} locations={[0, 0.55, 0.9, 1]} style={StyleSheet.absoluteFill} />
      )}
      <Text style={styles.script}>{title}</Text>
      <LinearGradient
        colors={['transparent', colors.pink, '#ff9be0']}
        start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
        style={styles.scriptLine}
      />
      {children}
    </View>
  )
}

export function Card({ children, tone = 'pink', style }) {
  const c = tone === 'teal' ? 'rgba(32,214,208,0.6)' : 'rgba(255,63,180,0.55)'
  return <View style={[styles.card, { borderColor: c }, style]}>{children}</View>
}

export function Tile({ on, big, onPress, children }) {
  const inner = (
    <View style={[styles.tile, big && styles.tileBig, on && styles.tileOn, on && glow(colors.pink, 10, 8)]}>
      {children}
    </View>
  )
  return (
    <Pressable onPress={onPress} style={(s) => [{ flex: 1 }, pressScale(s)]} accessibilityState={{ selected: on }}>
      {on ? (
        <LinearGradient colors={['rgba(255,63,180,0.45)', 'rgba(160,30,120,0.35)']} style={{ borderRadius: 14 }}>{inner}</LinearGradient>
      ) : inner}
    </Pressable>
  )
}

export function Toggle({ value, onChange }) {
  return (
    <Pressable
      onPress={onChange}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[styles.sw, value && { backgroundColor: colors.pink, ...glow(colors.pink, 8, 6) }]}
    >
      <View style={[styles.knob, value && { transform: [{ translateX: 22 }] }]} />
    </Pressable>
  )
}

export function SectionTitle({ icon, color = '#fff', children, style }) {
  return (
    <View style={[styles.sh, style]}>
      <Icon name={icon} size={24} color={color} />
      <Text style={styles.shText}>{children}</Text>
    </View>
  )
}

export function BackButton({ onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.back} accessibilityLabel="Back">
      <Icon name="back" size={28} color="#fff" />
    </Pressable>
  )
}

export const styles = StyleSheet.create({
  cta: { borderRadius: 999, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center' },
  ctaSmall: { paddingVertical: 11, paddingHorizontal: 14 },
  ctaText: { fontFamily: font.hdItalic, fontSize: 20, color: '#fff' },
  nbtnOuter: { borderWidth: 2.5, borderRadius: 18, overflow: 'hidden', backgroundColor: '#1a1033' },
  nbtn: { minHeight: 86, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, paddingLeft: 18, paddingRight: 12 },
  palms: { position: 'absolute', right: 0, bottom: 0, height: '100%', width: '60%', opacity: 0.9 },
  nbtnIcon: { width: 44, alignItems: 'center' },
  nbtnTitle: { fontFamily: font.hdItalic, fontSize: 26, color: '#fff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 2 } },
  nbtnSub: { fontFamily: font.tx, fontSize: 15, color: '#fff', marginTop: 2 },
  script: {
    fontFamily: font.script, fontSize: 56, color: '#fff', transform: [{ rotate: '-8deg' }],
    textShadowColor: colors.pink, textShadowRadius: 18, paddingHorizontal: 20,
  },
  scriptLine: { height: 5, width: '60%', borderRadius: 9, marginTop: -8, transform: [{ rotate: '-8deg' }] },
  card: { backgroundColor: colors.panel, borderWidth: 1.5, borderRadius: 16, padding: 16 },
  tile: {
    borderWidth: 1.5, borderColor: colors.edge, backgroundColor: colors.panel, borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', minHeight: 48,
  },
  tileBig: { paddingVertical: 16, gap: 6 },
  tileOn: { borderWidth: 2, borderColor: colors.pink, backgroundColor: 'transparent' },
  sw: { width: 52, height: 30, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.18)', marginLeft: 'auto', justifyContent: 'center' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', marginLeft: 3 },
  sh: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, marginBottom: 12 },
  shText: { fontFamily: font.hd, fontSize: 20, color: '#fff' },
  back: { position: 'absolute', top: 10, left: 10, zIndex: 5, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
})
