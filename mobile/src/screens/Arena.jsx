import { useEffect, useRef } from 'react'
import { Animated, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Cta } from '../ui/Neon.jsx'
import { Icon } from '../ui/Icons.jsx'
import { MOVES } from '../game/constants.js'
import { colors, font, glow } from '../theme.js'

const bgGame = require('../../assets/design/bg-game.gif')

/** The match screen from the design. Pure presentation; game components drive it. */
export default function Arena({
  title, chip, onQuit,
  names, scores, length, round,
  hands, anim, animKey, winner,
  verdict, pickWho, choices, onPick, disabled,
  cover, bubbles = [], children,
}) {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const handSize = Math.min(154, Math.max(112, width * 0.36))
  const verdictColor = verdict.cls === 'w' ? colors.greenSoft : verdict.cls === 'l' ? colors.red : '#fff'

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#05030f' }]}>
      <Image source={bgGame} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(5,3,15,0.55)', 'rgba(5,3,15,0.05)', 'rgba(5,3,15,0.15)', 'rgba(5,3,15,0.65)']}
        locations={[0, 0.35, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <View style={a.bar}>
          <Pressable onPress={onQuit} style={a.iconbtn} accessibilityLabel="Leave match">
            <Icon name="close" size={18} color="#fff" />
          </Pressable>
          <Text style={a.title} numberOfLines={1}>{title}</Text>
          <View style={a.chip}><Text style={a.chipTxt}>{chip}</Text></View>
        </View>

        <View style={a.score}>
          <Side right={false} name={names[0]} pts={scores[0]} length={length} />
          <Text style={a.vs}>vs</Text>
          <Side right name={names[1]} pts={scores[1]} length={length} />
        </View>
        <Text style={a.round}>Round {round}</Text>

        <View style={a.arena}>
          <View style={a.duel}>
            {[0, 1].map((i) => (
              <Hand
                key={i}
                mirror={i === 1}
                size={handSize}
                hand={hands[i]}
                anim={anim}
                animKey={animKey}
                result={winner == null ? '' : winner === i ? 'win' : 'lose'}
                bubble={bubbles[i]}
              />
            ))}
          </View>
          <View style={a.verdict}>
            <Text style={[a.vTitle, { color: verdictColor, textShadowColor: verdictColor }]}>{verdict.title}</Text>
            {!!verdict.text && <Text style={a.vText}>{verdict.text}</Text>}
          </View>
        </View>

        <View style={[a.pickwrap, { paddingBottom: 16 + insets.bottom }, glow(colors.pink, 18, 12)]}>
          <Text style={a.pickwho}>{pickWho}</Text>
          <View style={[a.picks, choices.length > 3 && { gap: 5 }]}>
            {choices.map((c) => (
              <Pressable
                key={c.id}
                disabled={disabled}
                onPress={() => onPick(c.id)}
                style={({ pressed }) => [{ flex: 1, maxWidth: 112, opacity: disabled ? 0.4 : 1 }, pressed && { transform: [{ scale: 0.94 }] }]}
              >
                <LinearGradient colors={[c.color + '44', 'rgba(20,10,40,0.75)']} style={[a.pick, { borderColor: c.color }]}>
                  <Text style={{ fontSize: choices.length > 3 ? 24 : 32 }}>{c.emoji}</Text>
                  <Text style={[a.pickTxt, choices.length > 3 && { fontSize: 11 }]} numberOfLines={1}>{c.label}</Text>
                </LinearGradient>
              </Pressable>
            ))}
          </View>
          {children}
        </View>
      </View>

      {cover && (
        <View style={a.cover}>
          <Text style={{ fontSize: 64 }}>🙈</Text>
          <Text style={a.coverTitle}>{cover.title}</Text>
          <Text style={a.coverText}>Your pick is locked in and hidden.</Text>
          <Cta label="I’m ready" kind="teal" onPress={cover.onReady} style={{ width: 260 }} />
        </View>
      )}
    </View>
  )
}

function Side({ right, name, pts, length }) {
  const c = right ? colors.teal : colors.pink
  return (
    <View style={[a.side, { borderColor: c, alignItems: right ? 'flex-end' : 'flex-start' }, glow(c, 10, 6)]}>
      <Text style={a.nm} numberOfLines={1}>{name}</Text>
      <Text style={a.pts}>{pts}</Text>
      <View style={a.pips}>
        {Array.from({ length }, (_, k) => (
          <View key={k} style={[a.pip, k < pts && { backgroundColor: c }]} />
        ))}
      </View>
    </View>
  )
}

function Hand({ mirror, size, hand, anim, animKey, result, bubble }) {
  const y = useRef(new Animated.Value(0)).current
  const scale = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (anim === 'shake') {
      y.setValue(0)
      Animated.loop(
        Animated.sequence([
          Animated.timing(y, { toValue: -14, duration: 150, useNativeDriver: true }),
          Animated.timing(y, { toValue: 0, duration: 150, useNativeDriver: true }),
        ]),
        { iterations: 3 },
      ).start()
    } else if (anim === 'pop') {
      scale.setValue(0.3)
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start()
    }
  }, [animKey, anim, y, scale])

  const move = hand?.move ? MOVES[hand.move] : null
  const emoji = hand?.hidden ? '🔒' : move ? move.emoji : '✊'
  const c = move && !hand.hidden ? move.color : 'rgba(255,255,255,0.35)'
  const boxScale = result === 'win' ? 1.07 : result === 'lose' ? 0.92 : 1
  return (
    <View
      style={[
        a.hand,
        { width: size, height: size, borderColor: result === 'win' ? colors.green : c, opacity: result === 'lose' ? 0.45 : 1, transform: [{ scale: boxScale }] },
        result === 'win' ? glow(colors.green, 18, 14) : glow(c, 12, 8),
      ]}
    >
      <LinearGradient colors={[move ? c + '55' : 'rgba(255,255,255,0.08)', 'rgba(20,10,40,0.92)']} style={[StyleSheet.absoluteFill, { borderRadius: 24 }]} />
      <Animated.Text
        style={{
          fontSize: size * 0.46,
          transform: [{ translateY: y }, { rotate: anim === 'shake' ? '-8deg' : '0deg' }, { scaleX: mirror ? -1 : 1 }, { scale }],
        }}
      >
        {emoji}
      </Animated.Text>
      {bubble && <Bubble key={bubble.id} emoji={bubble.emoji} />}
    </View>
  )
}

function Bubble({ emoji }) {
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 2000, useNativeDriver: true }).start()
  }, [v])
  return (
    <Animated.Text
      style={{
        position: 'absolute', top: -18, right: -8, fontSize: 32,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 1, 1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, -24] }) }],
      }}
    >
      {emoji}
    </Animated.Text>
  )
}

const a = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  iconbtn: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(20,10,40,0.7)', alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: font.hdItalic, fontSize: 19, color: '#fff', textShadowColor: colors.pink, textShadowRadius: 10 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1.5, borderColor: colors.pink, backgroundColor: 'rgba(255,63,180,0.18)' },
  chipTxt: { fontFamily: font.hd, fontSize: 13, color: '#fff' },
  score: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 4 },
  side: { flex: 1, backgroundColor: 'rgba(30,16,60,0.88)', borderRadius: 16, borderWidth: 1.5, paddingVertical: 10, paddingHorizontal: 14 },
  nm: { fontFamily: font.txSemi, fontSize: 14, color: colors.muted },
  pts: { fontFamily: font.hdBlack, fontSize: 36, color: '#fff', lineHeight: 42 },
  pips: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  pip: { width: 12, height: 6, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.18)' },
  vs: { fontFamily: font.script, fontSize: 30, color: '#fff', textShadowColor: colors.pink, textShadowRadius: 12 },
  round: { textAlign: 'center', fontFamily: font.hd, fontSize: 15, color: '#fff', opacity: 0.9, marginTop: 12 },
  arena: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 14 },
  duel: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  hand: { borderRadius: 26, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,10,40,0.6)' },
  verdict: { minHeight: 72, alignItems: 'center' },
  vTitle: { fontFamily: font.hdBlack, fontSize: 30, textShadowRadius: 14 },
  vText: { fontFamily: font.tx, fontSize: 16, color: '#e9ddff', marginTop: 4, textAlign: 'center' },
  pickwrap: {
    paddingTop: 14, paddingHorizontal: 14, backgroundColor: 'rgba(22,12,44,0.94)',
    borderTopWidth: 1.5, borderColor: 'rgba(255,63,180,0.5)', borderTopLeftRadius: 24, borderTopRightRadius: 24,
  },
  pickwho: { textAlign: 'center', fontFamily: font.hd, fontSize: 15, color: '#ffb6e3', marginBottom: 12 },
  picks: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  pick: { borderWidth: 1.5, borderRadius: 16, paddingTop: 12, paddingBottom: 10, alignItems: 'center', gap: 4 },
  pickTxt: { fontFamily: font.hd, fontSize: 14, color: '#fff' },
  cover: { ...StyleSheet.absoluteFillObject, zIndex: 10, backgroundColor: 'rgba(12,6,28,0.97)', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 30 },
  coverTitle: { fontFamily: font.hdBlack, fontSize: 28, color: '#fff', textAlign: 'center' },
  coverText: { fontFamily: font.tx, fontSize: 15, color: colors.muted },
})
