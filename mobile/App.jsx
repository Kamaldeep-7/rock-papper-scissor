import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
// Import single weights so only these font files ship in the app.
import { Exo2_600SemiBold } from '@expo-google-fonts/exo-2/600SemiBold'
import { Exo2_700Bold } from '@expo-google-fonts/exo-2/700Bold'
import { Exo2_800ExtraBold_Italic } from '@expo-google-fonts/exo-2/800ExtraBold_Italic'
import { Exo2_900Black_Italic } from '@expo-google-fonts/exo-2/900Black_Italic'
import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular'
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold'
import { Yellowtail_400Regular } from '@expo-google-fonts/yellowtail/400Regular'
import { FeedbackProvider, useFeedback } from './src/ui/Feedback.jsx'
import { Icon } from './src/ui/Icons.jsx'
import { Home, Awards, Profile, Settings } from './src/screens/MainTabs.jsx'
import Setup from './src/screens/Setup.jsx'
import Friend from './src/screens/Friend.jsx'
import LocalGame from './src/screens/LocalGame.jsx'
import OnlineGame from './src/screens/OnlineGame.jsx'
import { AvatarPicker } from './src/ui/Avatar.jsx'
import { hydrate as hydrateStorage, hydrateAvatar, getAvatarId, setAvatarId, getName, setName as saveName, getPrefs, savePrefs, resetProgress } from './src/storage.js'
import { hydrateMuted, isMuted, setMuted, sounds } from './src/audio.js'
import { colors, font, glow } from './src/theme.js'

const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'awards', label: 'Awards', icon: 'trophy' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
]

export default function App() {
  const [fontsLoaded] = useFonts({
    Exo2_600SemiBold, Exo2_700Bold, Exo2_800ExtraBold_Italic, Exo2_900Black_Italic,
    Barlow_400Regular, Barlow_600SemiBold, Yellowtail_400Regular,
  })
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    Promise.all([hydrateStorage(), hydrateMuted(), hydrateAvatar()]).then(() => setHydrated(true))
  }, [])

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.root}>
        {!(fontsLoaded && hydrated) ? (
          <View style={styles.loader}><ActivityIndicator color={colors.pink} size="large" /></View>
        ) : (
          <FeedbackProvider>
            <Shell />
          </FeedbackProvider>
        )}
      </View>
    </SafeAreaProvider>
  )
}

function Shell() {
  const insets = useSafeAreaInsets()
  const { showModal, toast } = useFeedback()
  const [tab, setTab] = useState('home')
  const [name, setNameState] = useState(() => getName() || 'Player')
  const [avatarId, setAvatarState] = useState(getAvatarId)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [prefs, setPrefsState] = useState(getPrefs)
  const [sound, setSound] = useState(() => !isMuted())
  const [version, setVersion] = useState(0)
  const [friendOpen, setFriendOpen] = useState(false)
  const [setup, setSetup] = useState(null) // 'cpu' | 'friend' | 'prefs'
  const [game, setGame] = useState(null) // { kind: 'local', config } | { kind: 'online', session }

  const refresh = useCallback(() => {
    setVersion((v) => v + 1)
  }, [])

  function setPrefs(next) {
    setPrefsState(next)
    savePrefs(next)
  }

  function goHome() {
    setGame(null)
    setFriendOpen(false)
    setSetup(null)
    setTab('home')
    refresh()
  }

  const onConnected = useCallback((session) => setGame({ kind: 'online', session }), [])

  // Android back button closes the top overlay (games handle their own).
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (game) return false
      if (setup) { setSetup(null); return true }
      if (friendOpen) { setFriendOpen(false); return true }
      if (tab !== 'home') { setTab('home'); return true }
      return false
    })
    return () => sub.remove()
  }, [game, setup, friendOpen, tab])

  function setupDone() {
    if (setup === 'cpu') setGame({ kind: 'local', config: { mode: 'cpu', ...prefs, name } })
    else if (setup === 'prefs') toast({ icon: '⚙️', kind: 'Saved', name: 'Game preferences updated', force: true })
    setSetup(null)
  }

  function onDaily(challenge, done) {
    showModal({
      icon: done ? '✅' : '📅',
      title: challenge.title,
      text: done ? 'Done for today. A new challenge unlocks tomorrow.' : challenge.desc,
      buttons: done
        ? [{ label: 'Close', kind: 'soft' }]
        : [
            { label: 'Play now', kind: 'pink', onPress: () => (challenge.mode === 'friend' ? setFriendOpen(true) : setSetup('cpu')) },
            { label: 'Later', kind: 'soft' },
          ],
    })
  }

  function onName(v) {
    setNameState(v)
    saveName(v)
  }

  function savePlayer({ avatarId: id, name: n }) {
    setAvatarState(id)
    setAvatarId(id)
    onName(n)
    setPickerOpen(false)
    setVersion((v) => v + 1)
    toast({ icon: '✅', kind: 'Saved', name: 'Player updated', force: true })
  }

  function confirmReset() {
    showModal({
      icon: '🧹',
      title: 'Reset everything?',
      text: 'Stats, streaks and awards go back to zero.',
      buttons: [
        { label: 'Reset', kind: 'pink', onPress: () => { resetProgress(); refresh() } },
        { label: 'Cancel', kind: 'soft' },
      ],
    })
  }

  function toggleSound() {
    const next = !sound
    setMuted(!next)
    setSound(next)
  }

  function about() {
    showModal({
      icon: '✊',
      title: 'Rock Paper Scissors',
      text: 'Version 2.0\nClassic and Lizard · Spock modes, smart CPU, pass & play, online rooms, daily challenges and awards.',
      buttons: [{ label: 'Close', kind: 'soft' }],
    })
  }

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={[colors.bg2, colors.bg, '#2a1040']} locations={[0, 0.7, 1]} style={StyleSheet.absoluteFill} />
      <View style={[styles.content, { paddingTop: insets.top }]}>
        {tab === 'home' && (
          <Home
            name={name}
            avatarId={avatarId}
            onPlayer={() => setTab('profile')}
            onCpu={() => setSetup('cpu')}
            onFriend={() => setFriendOpen(true)}
            onDaily={onDaily}
          />
        )}
        {tab === 'awards' && <Awards key={version} />}
        {tab === 'profile' && (
          <Profile key={version} name={name} avatarId={avatarId} onEdit={() => setPickerOpen(true)} onReset={confirmReset} />
        )}
        {tab === 'settings' && (
          <Settings
            sound={sound}
            notifications={prefs.notifications}
            onSound={toggleSound}
            onNotifications={() => setPrefs({ ...prefs, notifications: !prefs.notifications })}
            onPrefs={() => setSetup('prefs')}
            onAbout={about}
          />
        )}
      </View>

      <View style={[styles.tabs, { paddingBottom: 10 + insets.bottom }]}>
        {TABS.map((t) => {
          const on = tab === t.id
          return (
            <Pressable
              key={t.id}
              onPress={() => { sounds.click(); setTab(t.id) }}
              style={[styles.tab, on && styles.tabOn, on && glow(colors.pink, 10, 6)]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Icon name={t.icon} size={24} color={on ? '#fff' : '#e8def8'} />
              <Text style={[styles.tabTxt, on && { color: '#fff' }]}>{t.label}</Text>
            </Pressable>
          )
        })}
      </View>

      <AvatarPicker
        visible={pickerOpen}
        avatarId={avatarId}
        name={name}
        onSave={savePlayer}
        onClose={() => setPickerOpen(false)}
      />

      {friendOpen && !game && (
        <View style={StyleSheet.absoluteFill}>
          <Friend
            name={name}
            prefs={prefs}
            onPrefs={setPrefs}
            onPassPlay={(p2) => setGame({ kind: 'local', config: { mode: 'pass', ...prefs, p2, name } })}
            onRules={() => setSetup('friend')}
            onBack={() => setFriendOpen(false)}
            onConnected={onConnected}
          />
        </View>
      )}
      {setup && !game && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}>
          <Setup mode={setup} prefs={prefs} onChange={setPrefs} onDone={setupDone} onBack={() => setSetup(null)} />
        </View>
      )}
      {game?.kind === 'local' && (
        <LocalGame key={JSON.stringify(game.config)} config={game.config} onHome={goHome} onProgress={refresh} />
      )}
      {game?.kind === 'online' && <OnlineGame session={game.session} onHome={goHome} onProgress={refresh} />}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  tabs: { flexDirection: 'row', gap: 4, paddingTop: 8, paddingHorizontal: 10, backgroundColor: 'rgba(22,12,44,0.97)', borderTopWidth: 1, borderTopColor: colors.edge },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingTop: 8, paddingBottom: 6, borderRadius: 14 },
  tabOn: { backgroundColor: 'rgba(255,63,180,0.28)', borderWidth: 1, borderColor: 'rgba(255,63,180,0.6)' },
  tabTxt: { fontFamily: font.txSemi, fontSize: 13, color: '#e8def8' },
})
