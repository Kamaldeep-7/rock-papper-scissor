import { useEffect, useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Cta } from './Neon.jsx'
import { AVATARS, getAvatarById } from '../game/avatars.js'
import { colors, font, glow } from '../theme.js'

export function Avatar({ id, size = 64 }) {
  const a = getAvatarById(id)
  return (
    <LinearGradient
      colors={a.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: Math.round(size * 0.48) }}>{a.emoji}</Text>
    </LinearGradient>
  )
}

/** Sheet to pick an avatar and edit the player name. */
export function AvatarPicker({ visible, avatarId, name, onSave, onClose }) {
  const [pick, setPick] = useState(avatarId)
  const [draft, setDraft] = useState(name)

  useEffect(() => {
    if (visible) {
      setPick(avatarId)
      setDraft(name)
    }
  }, [visible, avatarId, name])

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.backdrop}>
        <LinearGradient colors={['#2a1650', '#1a1033']} style={s.sheet}>
          <ScrollView contentContainerStyle={{ alignItems: 'center' }} keyboardShouldPersistTaps="handled">
            <View style={[{ borderRadius: 42 }, glow(colors.pink, 14, 10)]}><Avatar id={pick} size={84} /></View>
            <Text style={s.title}>Edit player</Text>
            <Text style={s.label}>Player name</Text>
            <TextInput
              value={draft}
              maxLength={16}
              onChangeText={setDraft}
              style={s.input}
              selectionColor={colors.pink}
            />
            <View style={s.grid}>
              {AVATARS.map((a) => (
                <Pressable
                  key={a.id}
                  onPress={() => setPick(a.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: pick === a.id }}
                  accessibilityLabel={a.id}
                  style={[s.opt, pick === a.id && s.optOn]}
                >
                  <Avatar id={a.id} size={48} />
                </Pressable>
              ))}
            </View>
            <View style={{ gap: 10, alignSelf: 'stretch' }}>
              <Cta label="Save" onPress={() => onSave({ avatarId: pick, name: draft.trim() || 'Player' })} />
              <Cta label="Cancel" kind="soft" onPress={onClose} />
            </View>
          </ScrollView>
        </LinearGradient>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(8,4,20,0.75)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  sheet: {
    width: '100%', maxWidth: 400, maxHeight: '92%', borderRadius: 22, borderWidth: 2, borderColor: colors.pink,
    paddingVertical: 22, paddingHorizontal: 16, ...glow(colors.pink, 24, 16),
  },
  title: { fontFamily: font.hdBlack, fontSize: 28, color: '#fff', marginVertical: 8, textShadowColor: colors.pink, textShadowRadius: 14 },
  label: { alignSelf: 'stretch', fontFamily: font.tx, fontSize: 14, color: colors.muted, marginBottom: 6 },
  input: {
    alignSelf: 'stretch', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: colors.edge,
    backgroundColor: 'rgba(20,10,40,0.85)', fontFamily: font.hd, fontSize: 18, color: '#fff', marginBottom: 14,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 18 },
  opt: { padding: 3, borderRadius: 30, borderWidth: 2, borderColor: 'transparent' },
  optOn: { borderColor: colors.pink, ...glow(colors.pink, 8, 6) },
})
