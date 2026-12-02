import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Cta } from './Neon.jsx'
import { colors, font, glow } from '../theme.js'
import { getPrefs } from '../storage.js'
import { sounds } from '../audio.js'

const FeedbackContext = createContext(null)
export const useFeedback = () => useContext(FeedbackContext)

/**
 * showModal({ icon, title, text, buttons: [{ label, kind: 'pink' | 'teal' | 'soft', onPress, disabled, keepOpen }] })
 * toast({ icon, kind, name, force })
 */
export function FeedbackProvider({ children }) {
  const insets = useSafeAreaInsets()
  const [modal, setModal] = useState(null)
  const [current, setCurrent] = useState(null)
  const y = useRef(new Animated.Value(-160)).current
  const queue = useRef([])
  const busy = useRef(false)

  const next = useCallback(() => {
    const item = queue.current.shift()
    if (!item) {
      busy.current = false
      return
    }
    busy.current = true
    setCurrent(item)
    sounds.chime()
    Animated.sequence([
      Animated.timing(y, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.delay(2100),
      Animated.timing(y, { toValue: -160, duration: 300, useNativeDriver: true }),
    ]).start(() => next())
  }, [y])

  const toast = useCallback((item) => {
    if (!item.force && !getPrefs().notifications) return
    queue.current.push(item)
    if (!busy.current) next()
  }, [next])

  const showModal = useCallback((m) => setModal(m), [])
  const closeModal = useCallback(() => setModal(null), [])
  const value = useMemo(() => ({ showModal, closeModal, toast }), [showModal, closeModal, toast])

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <Modal visible={!!modal} transparent animationType="fade" onRequestClose={closeModal} statusBarTranslucent>
        <View style={styles.backdrop}>
          {modal && (
            <LinearGradient colors={['#2a1650', '#1a1033']} style={styles.sheet}>
              <Text style={styles.big}>{modal.icon}</Text>
              <Text style={styles.title}>{modal.title}</Text>
              {!!modal.text && <Text style={styles.text}>{modal.text}</Text>}
              <View style={{ gap: 10, alignSelf: 'stretch' }}>
                {(modal.buttons || [{ label: 'Close', kind: 'soft' }]).map((b) => (
                  <Cta
                    key={b.label}
                    label={b.label}
                    kind={b.kind}
                    disabled={b.disabled}
                    onPress={() => {
                      if (!b.keepOpen) closeModal()
                      b.onPress?.()
                    }}
                  />
                ))}
              </View>
            </LinearGradient>
          )}
        </View>
      </Modal>
      {current && (
        <Animated.View
          pointerEvents="none"
          style={[styles.toast, { top: insets.top + 12, transform: [{ translateY: y }] }]}
        >
          <Text style={{ fontSize: 26 }}>{current.icon}</Text>
          <View>
            <Text style={styles.tKind}>{current.kind}</Text>
            <Text style={styles.tName}>{current.name}</Text>
          </View>
        </Animated.View>
      )}
    </FeedbackContext.Provider>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(8,4,20,0.75)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  sheet: {
    width: '100%', maxWidth: 380, alignItems: 'center', borderRadius: 22, borderWidth: 2, borderColor: colors.pink,
    paddingVertical: 24, paddingHorizontal: 20, ...glow(colors.pink, 24, 16),
  },
  big: { fontSize: 50 },
  title: { fontFamily: font.hdBlack, fontSize: 30, color: '#fff', marginVertical: 6, textAlign: 'center', textShadowColor: colors.pink, textShadowRadius: 14 },
  text: { fontFamily: font.tx, fontSize: 16, color: colors.muted, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  toast: {
    position: 'absolute', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12, zIndex: 100,
    backgroundColor: 'rgba(30,16,60,0.96)', borderWidth: 1.5, borderColor: colors.gold, borderRadius: 16,
    paddingVertical: 10, paddingLeft: 12, paddingRight: 18, maxWidth: '90%', ...glow(colors.gold, 16, 12),
  },
  tKind: { fontFamily: font.txSemi, fontSize: 12, color: colors.gold },
  tName: { fontFamily: font.hdItalic, fontSize: 16, color: '#fff' },
})
