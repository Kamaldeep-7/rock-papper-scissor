import { useCallback, useEffect, useRef, useState } from 'react'
import { IconSprite, Icon } from './ui/Icons.jsx'
import { FeedbackProvider, useFeedback } from './ui/Feedback.jsx'
import { Home, Awards, Profile, Settings } from './screens/MainTabs.jsx'
import Setup from './screens/Setup.jsx'
import Friend from './screens/Friend.jsx'
import LocalGame from './screens/LocalGame.jsx'
import OnlineGame from './screens/OnlineGame.jsx'
import { AvatarPicker } from './ui/Avatar.jsx'
import { getName, setName as saveName, getPrefs, savePrefs, resetProgress, getAvatarId, setAvatarId } from './storage.js'
import { isMuted, setMuted, sounds } from './audio.js'

const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'awards', label: 'Awards', icon: 'trophy' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
]

function readInitialKey() {
  try {
    return new URLSearchParams(window.location.search).get('key') || ''
  } catch {
    return ''
  }
}

function clearQuery() {
  try {
    const url = new URL(window.location.href)
    url.search = ''
    window.history.replaceState({}, '', url.toString())
  } catch {}
}

export default function App() {
  return (
    <FeedbackProvider>
      <IconSprite />
      <Shell />
    </FeedbackProvider>
  )
}

function Shell() {
  const { showModal, toast } = useFeedback()
  const [tab, setTab] = useState('home')
  const [name, setNameState] = useState(() => getName() || 'Player')
  const [avatarId, setAvatarState] = useState(getAvatarId)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [prefs, setPrefsState] = useState(getPrefs)
  const [sound, setSound] = useState(() => !isMuted())
  const [version, setVersion] = useState(0)
  const [initialKey, setInitialKey] = useState(readInitialKey)
  const [friendOpen, setFriendOpen] = useState(() => !!initialKey)
  const [setup, setSetup] = useState(null) // 'cpu' | 'friend' | 'prefs'
  const [game, setGame] = useState(null) // { kind: 'local', config } | { kind: 'online', session }
  const mainRef = useRef(null)

  useEffect(() => {
    if (initialKey) clearQuery()
  }, [initialKey])

  const refresh = useCallback(() => {
    setVersion((v) => v + 1)
  }, [])

  function setPrefs(next) {
    setPrefsState(next)
    savePrefs(next)
  }

  function goTab(id) {
    sounds.click()
    setTab(id)
    if (mainRef.current) mainRef.current.scrollTop = 0
  }

  function goHome() {
    setGame(null)
    setFriendOpen(false)
    setSetup(null)
    setTab('home')
    refresh()
  }

  function openCpuSetup() {
    sounds.click()
    setSetup('cpu')
  }

  function openFriend() {
    sounds.click()
    setFriendOpen(true)
  }

  const onConnected = useCallback((session) => {
    setInitialKey('')
    setGame({ kind: 'online', session })
  }, [])

  function startPassPlay(p2) {
    setGame({ kind: 'local', config: { mode: 'pass', ...prefs, p2, name } })
  }

  function setupDone() {
    if (setup === 'cpu') setGame({ kind: 'local', config: { mode: 'cpu', ...prefs, name } })
    else if (setup === 'prefs') toast({ icon: '⚙️', kind: 'Saved', name: 'Game preferences updated', force: true })
    setSetup(null)
  }

  function onDaily(challenge, done) {
    sounds.click()
    showModal({
      icon: done ? '✅' : '📅',
      title: challenge.title,
      text: done ? 'Done for today. A new challenge unlocks tomorrow.' : challenge.desc,
      buttons: done
        ? [{ label: 'Close', kind: 'cta soft' }]
        : [
            { label: 'Play now', kind: 'cta', onClick: () => (challenge.mode === 'friend' ? openFriend() : openCpuSetup()) },
            { label: 'Later', kind: 'cta soft' },
          ],
    })
  }

  function onName(v) {
    setNameState(v)
    saveName(v)
  }

  function openPicker() {
    sounds.click()
    setPickerOpen(true)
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
        { label: 'Reset', kind: 'cta', onClick: () => { resetProgress(); refresh() } },
        { label: 'Cancel', kind: 'cta soft' },
      ],
    })
  }

  function toggleSound() {
    const next = !sound
    setMuted(!next)
    setSound(next)
    sounds.click()
  }

  function toggleNotifications() {
    sounds.click()
    setPrefs({ ...prefs, notifications: !prefs.notifications })
  }

  function about() {
    showModal({
      icon: '✊',
      title: 'Rock Paper Scissors',
      text: 'Version 2.0\nClassic and Lizard · Spock modes, smart CPU, pass & play, online rooms, daily challenges and awards.',
      buttons: [{ label: 'Close', kind: 'cta soft' }],
    })
  }

  const fullScreen = !!(game || setup || friendOpen)

  return (
    <>
      <div id="app" className={fullScreen ? 'hidden' : ''}>
        <main ref={mainRef}>
          {tab === 'home' && (
            <Home
              name={name}
              avatarId={avatarId}
              onPlayer={() => goTab('profile')}
              onCpu={openCpuSetup}
              onFriend={openFriend}
              onDaily={onDaily}            />
          )}
          {tab === 'awards' && <Awards key={version} />}
          {tab === 'profile' && (
            <Profile key={version} name={name} avatarId={avatarId} onEdit={openPicker} onReset={confirmReset} />
          )}
          {tab === 'settings' && (
            <Settings
              sound={sound}
              notifications={prefs.notifications}
              onSound={toggleSound}
              onNotifications={toggleNotifications}
              onPrefs={() => setSetup('prefs')}
              onAbout={about}
            />
          )}
        </main>
        <nav className="tabs" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => goTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
              <Icon name={t.icon} />{t.label}
            </button>
          ))}
        </nav>
      </div>

      {pickerOpen && (
        <AvatarPicker avatarId={avatarId} name={name} onSave={savePlayer} onClose={() => setPickerOpen(false)} />
      )}

      {friendOpen && !game && (
        <Friend
          name={name}
          prefs={prefs}
          onPrefs={setPrefs}
          onPassPlay={startPassPlay}
          onRules={() => setSetup('friend')}
          onBack={() => setFriendOpen(false)}
          onConnected={onConnected}
          initialKey={initialKey}
        />
      )}

      {setup && !game && (
        <Setup mode={setup} prefs={prefs} onChange={setPrefs} onDone={setupDone} onBack={() => setSetup(null)} />
      )}

      {game?.kind === 'local' && (
        <LocalGame key={JSON.stringify(game.config)} config={game.config} onHome={goHome} onProgress={refresh} />
      )}
      {game?.kind === 'online' && (
        <OnlineGame session={game.session} onHome={goHome} onProgress={refresh} />
      )}
    </>
  )
}
