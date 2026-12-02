import { useEffect, useRef, useState } from 'react'
import { Image, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { BackButton, Cta, ScriptHero } from '../ui/Neon.jsx'
import { getVariant } from '../game/constants.js'
import { getSocket } from '../socket.js'
import { sounds } from '../audio.js'
import { colors, font, glow } from '../theme.js'

const bgFriend = require('../../assets/design/bg-friend.gif')

/** "Play with Friend": pass & play on one phone, or an online room with a key. */
export default function Friend({ name, prefs, onPrefs, onPassPlay, onRules, onBack, onConnected }) {
  const insets = useSafeAreaInsets()
  const [p2, setP2] = useState(prefs.p2)
  const [connected, setConnected] = useState(false)
  const [roomKey, setRoomKey] = useState('')
  const [joinKey, setJoinKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const keyRef = useRef('')
  const started = useRef(false)

  const rules = `${getVariant(prefs.variantId).name} · First to ${prefs.matchLength}`

  useEffect(() => {
    const socket = getSocket()
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)
    const onReady = ({ players, names, variantId, matchLength }) => {
      started.current = true
      onConnected({ key: keyRef.current, you: socket.id, players, names, variantId, matchLength })
    }
    setConnected(socket.connected)
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('room-ready', onReady)
    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('room-ready', onReady)
      if (keyRef.current && !started.current) socket.emit('leave-room')
    }
  }, [onConnected])

  function savePlayer2() {
    const v = p2.trim() || 'Player 2'
    setP2(v)
    onPrefs({ ...prefs, p2: v })
    return v
  }

  function createRoom() {
    if (busy) return
    sounds.click()
    setBusy(true)
    setError('')
    const socket = getSocket()
    if (keyRef.current) socket.emit('leave-room')
    socket.emit('create-room', { name, variantId: prefs.variantId, matchLength: prefs.matchLength }, (res) => {
      setBusy(false)
      if (!res?.ok) return setError(res?.error || 'Could not create a room')
      keyRef.current = res.key
      setRoomKey(res.key)
    })
  }

  function join() {
    const key = joinKey.toUpperCase().trim()
    if (busy) return
    if (key.length < 4) return setError('Enter the key your friend sent you.')
    sounds.click()
    setBusy(true)
    setError('')
    const socket = getSocket()
    if (keyRef.current) socket.emit('leave-room')
    socket.emit('join-room', { key, name }, (res) => {
      setBusy(false)
      if (!res?.ok) return setError(res?.error || 'Could not join that room')
      keyRef.current = res.key
    })
  }

  async function copyKey() {
    await Clipboard.setStringAsync(roomKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  function share() {
    Share.share({ message: `Join my Rock Paper Scissors room: ${roomKey}` }).catch(() => {})
  }

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#030b18' }]}>
      <Image source={bgFriend} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <LinearGradient colors={['rgba(2,10,20,0.3)', 'rgba(2,10,20,0.65)']} style={StyleSheet.absoluteFill} />
      <ScrollView style={{ marginTop: insets.top }} contentContainerStyle={{ paddingBottom: 32 + insets.bottom }} keyboardShouldPersistTaps="handled">
        <ScriptHero title="Play with Friend" height={140} sun={false}>
          <BackButton onPress={onBack} />
        </ScriptHero>
        <View style={{ paddingHorizontal: 16 }}>
          <FCard icon="📱" title="Pass & play" desc="Take turns on this phone. Picks stay hidden.">
            <Text style={f.label}>Friend’s name</Text>
            <TextInput
              value={p2}
              maxLength={16}
              onChangeText={setP2}
              onEndEditing={savePlayer2}
              style={f.input}
              selectionColor={colors.pink}
            />
            <Text style={f.rules}>
              {rules} · <Text style={f.link} onPress={onRules}>Change</Text>
            </Text>
            <Cta label="Start match" kind="teal" onPress={() => onPassPlay(savePlayer2())} />
          </FCard>

          <View style={f.conn}>
            <View style={[f.dot, { backgroundColor: connected ? colors.teal : colors.red }]} />
            <Text style={f.small}>{connected ? 'Online rooms ready' : 'Connecting to the game server…'}</Text>
          </View>

          <FCard icon="🔑" title="Create a room" desc={`Get a key and send it to your friend. ${rules}.`}>
            <Cta label={roomKey ? 'New key' : 'Create room'} kind="soft" onPress={createRoom} disabled={!connected || busy} />
            {!!roomKey && (
              <View style={f.keybox}>
                <Text style={f.key} selectable>{roomKey}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <Cta label={copied ? 'Copied' : 'Copy key'} kind="soft" small onPress={copyKey} style={{ flex: 1 }} />
                  <Cta label="Share" kind="soft" small onPress={share} style={{ flex: 1 }} />
                </View>
                <Text style={[f.small, { marginTop: 10, textAlign: 'center' }]}>Waiting for your friend to join…</Text>
              </View>
            )}
          </FCard>

          <FCard icon="🚪" title="Join a room" desc="Enter the key your friend sent you.">
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={joinKey}
                maxLength={8}
                placeholder="ABC123"
                placeholderTextColor="rgba(255,255,255,0.35)"
                autoCapitalize="characters"
                autoCorrect={false}
                onChangeText={(t) => setJoinKey(t.toUpperCase())}
                onSubmitEditing={join}
                style={[f.input, { flex: 1, marginBottom: 0, letterSpacing: 2 }]}
                selectionColor={colors.pink}
              />
              <Cta label="Join" onPress={join} disabled={!connected || busy} />
            </View>
          </FCard>
          {!!error && <Text style={f.err}>{error}</Text>}
        </View>
      </ScrollView>
    </View>
  )
}

function FCard({ icon, title, desc, children }) {
  return (
    <View style={[f.card, glow(colors.teal, 10, 6)]}>
      <View style={f.oh}>
        <Text style={{ fontSize: 28 }}>{icon}</Text>
        <View style={{ flex: 1 }}>
          <Text style={f.title}>{title}</Text>
          <Text style={f.small}>{desc}</Text>
        </View>
      </View>
      {children}
    </View>
  )
}

const f = StyleSheet.create({
  card: { backgroundColor: 'rgba(24,14,50,0.9)', borderWidth: 1.5, borderColor: 'rgba(32,214,208,0.55)', borderRadius: 16, padding: 16, marginBottom: 14 },
  oh: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  title: { fontFamily: font.hd, fontSize: 19, color: '#fff' },
  small: { fontFamily: font.tx, fontSize: 14, color: colors.muted },
  label: { fontFamily: font.tx, fontSize: 14, color: colors.muted, marginBottom: 6 },
  input: {
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: colors.edge,
    backgroundColor: 'rgba(20,10,40,0.85)', fontFamily: font.hd, fontSize: 18, color: '#fff', marginBottom: 12,
  },
  rules: { fontFamily: font.tx, fontSize: 14, color: colors.muted, marginBottom: 12 },
  link: { color: colors.pink, fontFamily: font.txSemi, textDecorationLine: 'underline' },
  conn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  keybox: { marginTop: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14 },
  key: { fontFamily: font.hdBlack, fontSize: 32, letterSpacing: 3, color: colors.teal, textAlign: 'center', textShadowColor: colors.teal, textShadowRadius: 14 },
  err: { fontFamily: font.tx, fontSize: 14, color: '#ff8a9a', marginTop: 4 },
})
