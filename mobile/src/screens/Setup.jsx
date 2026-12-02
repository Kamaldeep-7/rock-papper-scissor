import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Icon } from '../ui/Icons.jsx'
import { Art, BackButton, SectionTitle, Tile } from '../ui/Neon.jsx'
import { VARIANTS } from '../game/constants.js'
import { DIFFICULTIES } from '../game/cpu.js'
import { sounds } from '../audio.js'
import { colors, font, glow } from '../theme.js'

const artSetup = require('../../assets/design/art-setup.jpg')
const LENGTHS = [3, 5, 7]

/** "Set Up Your Match". mode: 'cpu' starts a game, 'friend' returns to the friend screen, 'prefs' just saves. */
export default function Setup({ mode, prefs, onChange, onDone, onBack }) {
  const insets = useSafeAreaInsets()
  const set = (patch) => {
    sounds.click()
    onChange({ ...prefs, ...patch })
  }
  const label = mode === 'prefs' ? 'Save' : mode === 'friend' ? 'Done' : 'Start Match'
  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={['#1f1240', '#1a1033', '#3a1450']} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      <ScrollView style={{ marginTop: insets.top }} contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
        <Art source={artSetup} ratio={0.6}>
          <BackButton onPress={onBack} />
        </Art>
        <View style={{ paddingHorizontal: 16 }}>
          <SectionTitle icon="pad">Variant</SectionTitle>
          <View style={st.row}>
            {Object.values(VARIANTS).map((v) => (
              <Tile key={v.id} big on={prefs.variantId === v.id} onPress={() => set({ variantId: v.id })}>
                <Text style={{ fontSize: 28 }}>{v.icons}</Text>
                <Text style={st.tileTxt}>{v.name}</Text>
              </Tile>
            ))}
          </View>

          <View style={st.divider} />
          <SectionTitle icon="target">Match Length</SectionTitle>
          <View style={st.row}>
            {LENGTHS.map((n) => (
              <Tile key={n} on={prefs.matchLength === n} onPress={() => set({ matchLength: n })}>
                <Text style={st.tileTxt}>First to {n}</Text>
              </Tile>
            ))}
          </View>

          {mode !== 'friend' && (
            <>
              <View style={st.divider} />
              <SectionTitle icon="chip">CPU Difficulty</SectionTitle>
              <View style={st.row}>
                {DIFFICULTIES.map((d) => (
                  <Tile key={d.id} on={prefs.difficulty === d.id} onPress={() => set({ difficulty: d.id })}>
                    <Text style={st.tileTxt}>{d.label}</Text>
                  </Tile>
                ))}
              </View>
            </>
          )}

          <Pressable onPress={onDone} style={({ pressed }) => [{ marginTop: 28 }, pressed && { transform: [{ scale: 0.97 }] }]}>
            <LinearGradient colors={['#ff4fbf', '#c4138a']} style={[st.start, glow(colors.pink, 18, 12)]}>
              <Icon name="play" size={24} color="#fff" />
              <Text style={st.startTxt}>{label}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  )
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  tileTxt: { fontFamily: font.hdSemi, fontSize: 16, color: '#f2eaff', textAlign: 'center' },
  divider: { height: 1, backgroundColor: colors.edge, marginTop: 18 },
  start: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 18, borderRadius: 999, borderWidth: 2, borderColor: colors.pinkSoft },
  startTxt: { fontFamily: font.hdItalic, fontSize: 26, color: '#fff' },
})
