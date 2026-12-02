import { useEffect, useRef, useState } from 'react'
import { Icon } from '../ui/Icons.jsx'
import { getVariant } from '../game/constants.js'
import { getSocket } from '../socket.js'
import { sounds } from '../audio.js'
import bgFriend from '../assets/bg-friend.gif'

/** "Play with Friend": pass & play on one device, or an online room with a key. */
export default function Friend({ name, prefs, onPrefs, onPassPlay, onRules, onBack, onConnected, initialKey }) {
  const [p2, setP2] = useState(prefs.p2)
  const [connected, setConnected] = useState(false)
  const [roomKey, setRoomKey] = useState('')
  const [joinKey, setJoinKey] = useState(initialKey || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const keyRef = useRef('')
  const started = useRef(false)
  const autoJoined = useRef(false)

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

  useEffect(() => {
    if (connected && initialKey && !autoJoined.current) {
      autoJoined.current = true
      join(initialKey)
    }
  })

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
      sounds.start()
    })
  }

  function join(keyArg) {
    const key = (keyArg ?? joinKey).toUpperCase().trim()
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

  async function copy(text, what) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(what)
    } catch {
      setCopied('fail')
    }
    setTimeout(() => setCopied(''), 1500)
  }

  async function share() {
    const url = `${window.location.origin}${window.location.pathname}?key=${roomKey}`
    const text = `Join my Rock Paper Scissors room: ${roomKey}`
    if (navigator.share) {
      try { await navigator.share({ text, url }) } catch {}
    } else copy(`${text}\n${url}`, 'link')
  }

  return (
    <div className="screen friend" style={{ '--gif': `url(${bgFriend})` }}>
      <div className="inner">
        <div className="scroll">
          <div className="scripthero fhero">
            <button className="backbtn" onClick={onBack} aria-label="Back"><Icon name="back" /></button>
            <h1>Play with Friend</h1>
          </div>
          <div className="fbody">
            <div className="fcard">
              <div className="oh">
                <span className="oi">📱</span>
                <div><h3>Pass &amp; play</h3><p>Take turns on this device. Picks stay hidden.</p></div>
              </div>
              <label className="field">
                <span>Friend’s name</span>
                <input value={p2} maxLength={16} onChange={(e) => setP2(e.target.value)} onBlur={savePlayer2} />
              </label>
              <div className="rules">{rules} · <button onClick={onRules}>Change</button></div>
              <button className="cta alt" onClick={() => onPassPlay(savePlayer2())}>Start match</button>
            </div>

            <div className="conn">
              <span className={`dot ${connected ? '' : 'off'}`} />
              {connected ? 'Online rooms ready' : 'Connecting to the game server…'}
            </div>

            <div className="fcard">
              <div className="oh">
                <span className="oi">🔑</span>
                <div><h3>Create a room</h3><p>Get a key and send it to your friend. {rules}.</p></div>
              </div>
              <button className="cta soft" onClick={createRoom} disabled={!connected || busy}>
                {roomKey ? 'New key' : 'Create room'}
              </button>
              {roomKey && (
                <div className="keybox">
                  <div className="key">{roomKey}</div>
                  <div className="acts">
                    <button className="cta soft" onClick={() => copy(roomKey, 'key')}>
                      {copied === 'key' ? 'Copied' : 'Copy key'}
                    </button>
                    <button className="cta soft" onClick={share}>
                      {copied === 'link' ? 'Copied' : 'Share link'}
                    </button>
                  </div>
                  <div className="wait"><span className="dot" />Waiting for your friend to join…</div>
                </div>
              )}
            </div>

            <div className="fcard">
              <div className="oh">
                <span className="oi">🚪</span>
                <div><h3>Join a room</h3><p>Enter the key your friend sent you.</p></div>
              </div>
              <div className="joinrow">
                <input
                  value={joinKey}
                  maxLength={8}
                  placeholder="ABC123"
                  aria-label="Room key"
                  onChange={(e) => setJoinKey(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && join()}
                />
                <button className="cta" onClick={() => join()} disabled={!connected || busy}>Join</button>
              </div>
            </div>
            {error && <div className="note err">{error}</div>}
            {copied === 'fail' && <div className="note err">Copy failed. Share the key by hand.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
