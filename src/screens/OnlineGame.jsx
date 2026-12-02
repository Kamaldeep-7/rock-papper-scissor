import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import Arena from './Arena.jsx'
import Confetti from '../components/Confetti.jsx'
import { getVariant, describeWin, MOVES, REACTIONS } from '../game/constants.js'
import { scoreRound, scoreMatch, newAchievements } from '../game/progress.js'
import { sounds } from '../audio.js'
import { getSocket } from '../socket.js'
import { useFeedback } from '../ui/Feedback.jsx'

function freshGame(you, opp) {
  return {
    scores: { [you]: 0, [opp]: 0 }, round: 1, streak: 0, bestStreak: 0,
    mine: null, oppPicked: false, reveal: null, anim: '', animKey: 0,
    busy: false, over: false, left: false,
  }
}

/** Online match against a friend in a server room. */
export default function OnlineGame({ session, onHome, onProgress }) {
  const { key: roomKey, you, players, names, variantId, matchLength } = session
  const variant = useMemo(() => getVariant(variantId), [variantId])
  const opp = players.find((id) => id !== you)
  const myName = names[you] || 'You'
  const oppName = names[opp] || 'Friend'
  const { showModal, closeModal, toast } = useFeedback()

  const g = useRef(freshGame(you, opp))
  const timers = useRef([])
  const [, render] = useReducer((x) => x + 1, 0)
  const [confetti, setConfetti] = useState(0)
  const [rematch, setRematch] = useState({ me: false, opp: false })
  const [bubbles, setBubbles] = useState([null, null])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { sounds.start() }, [])

  function leave() {
    getSocket().emit('leave-room')
    closeModal()
    onHome()
  }

  function showEndModal(rm) {
    const s = g.current
    const won = s.scores[you] > s.scores[opp]
    let text = `Final score ${s.scores[you]} – ${s.scores[opp]}`
    if (rm.opp && !rm.me) text += `\n${oppName} wants a rematch!`
    showModal({
      icon: won ? '🏆' : '💥',
      title: won ? 'Victory!' : `${oppName} wins!`,
      text,
      buttons: [
        {
          label: rm.me ? `Waiting for ${oppName}…` : 'Rematch',
          kind: 'cta', disabled: rm.me, keepOpen: true,
          onClick: () => {
            setRematch((r) => ({ ...r, me: true }))
            getSocket().emit('rematch-request')
          },
        },
        { label: 'Home', kind: 'cta soft', keepOpen: true, onClick: leave },
      ],
    })
  }

  function finishReveal(data) {
    const s = g.current
    const mine = data.choices[you]
    const theirs = data.choices[opp]
    const outcome = data.winner == null ? 'draw' : data.winner === you ? 'win' : 'lose'
    s.reveal = { mine, theirs, outcome }
    s.scores = data.scores
    s.anim = 'pop'
    s.animKey += 1
    if (outcome === 'win') {
      s.streak += 1
      s.bestStreak = Math.max(s.bestStreak, s.streak)
      sounds.win()
    } else if (outcome === 'lose') {
      s.streak = 0
      sounds.lose()
    } else sounds.draw()
    scoreRound('friend', outcome, mine)

    const myScore = s.scores[you] || 0
    const oppScore = s.scores[opp] || 0
    if (myScore >= matchLength || oppScore >= matchLength) {
      s.over = true
      const won = myScore > oppScore
      const { daily } = scoreMatch('friend', won ? 'win' : 'lose', {
        variantId, playerScore: myScore, opponentScore: oppScore, bestStreakThisMatch: s.bestStreak,
      })
      if (daily) toast({ icon: '📅', kind: 'Daily challenge complete', name: daily.title })
      if (won) { setConfetti((n) => n + 1); later(() => sounds.victory(), 300) } else later(() => sounds.defeat(), 300)
      later(() => showEndModal({ me: false, opp: false }), 1000)
    } else {
      later(() => {
        s.round += 1
        s.mine = null
        s.oppPicked = false
        s.reveal = null
        s.busy = false
        s.anim = ''
        render()
      }, 1600)
    }
    newAchievements().forEach((a) => toast({ icon: a.emoji, kind: 'Achievement unlocked', name: a.name }))
    onProgress?.()
    render()
  }

  useEffect(() => {
    const socket = getSocket()
    const onOpponentPicked = () => { g.current.oppPicked = true; render() }
    const onReveal = (data) => {
      const s = g.current
      s.busy = true
      s.reveal = null
      s.anim = 'shake'
      s.animKey += 1
      render()
      ;[0, 300, 600].forEach((t) => later(() => sounds.tick(), t))
      later(() => finishReveal(data), 900)
    }
    const onOpponentLeft = () => {
      g.current.left = true
      render()
      showModal({
        icon: '👋', title: `${oppName} left`,
        text: 'Your friend disconnected. Head home to start a new game.',
        buttons: [{ label: 'Home', kind: 'cta', onClick: onHome }],
      })
    }
    const onReaction = ({ emoji }) => bubble(1, emoji)
    const onMatchReset = ({ scores }) => {
      timers.current.forEach(clearTimeout)
      timers.current = []
      g.current = { ...freshGame(you, opp), scores }
      setRematch({ me: false, opp: false })
      setConfetti(0)
      closeModal()
      sounds.start()
      render()
    }
    const onRematchUpdate = ({ requesters }) => {
      const next = { me: requesters.includes(you), opp: requesters.includes(opp) }
      setRematch(next)
      if (g.current.over) showEndModal(next)
    }
    socket.on('opponent-picked', onOpponentPicked)
    socket.on('reveal', onReveal)
    socket.on('opponent-left', onOpponentLeft)
    socket.on('reaction', onReaction)
    socket.on('match-reset', onMatchReset)
    socket.on('rematch-update', onRematchUpdate)
    return () => {
      socket.off('opponent-picked', onOpponentPicked)
      socket.off('reveal', onReveal)
      socket.off('opponent-left', onOpponentLeft)
      socket.off('reaction', onReaction)
      socket.off('match-reset', onMatchReset)
      socket.off('rematch-update', onRematchUpdate)
    }
  })

  function bubble(i, emoji) {
    const b = { id: Date.now() + Math.random(), emoji }
    setBubbles((cur) => (i === 0 ? [b, cur[1]] : [cur[0], b]))
    later(() => setBubbles((cur) => cur.map((x) => (x && x.id === b.id ? null : x))), 2000)
  }

  function react(emoji) {
    if (g.current.left) return
    sounds.click()
    bubble(0, emoji)
    getSocket().emit('reaction', { emoji })
  }

  function pick(m) {
    const s = g.current
    if (s.mine || s.busy || s.over || s.left) return
    sounds.click()
    s.mine = m
    render()
    getSocket().emit('make-choice', { choice: m })
  }

  function quit() {
    const s = g.current
    if (s.over || s.left) return leave()
    showModal({
      icon: '🚪', title: 'Leave match?', text: `${oppName} will be told you left.`,
      buttons: [
        { label: 'Leave', kind: 'cta', onClick: leave },
        { label: 'Keep playing', kind: 'cta soft' },
      ],
    })
  }

  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.('.modal, input')) return
      const c = variant.choices.find((x) => x.hotkey === e.key.toLowerCase())
      if (c) pick(c.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const s = g.current
  let hands
  let winner = null
  let verdict
  if (s.reveal) {
    const { mine, theirs, outcome } = s.reveal
    hands = [{ move: mine }, { move: theirs }]
    if (outcome === 'draw') verdict = { cls: 'd', title: 'Draw', text: `Both picked ${MOVES[mine].label.toLowerCase()}` }
    else if (outcome === 'win') {
      winner = 0
      verdict = { cls: 'w', title: 'Round won!', text: `${describeWin(mine, theirs)}` }
    } else {
      winner = 1
      verdict = { cls: 'l', title: `${oppName} scores!`, text: describeWin(theirs, mine) }
    }
  } else if (s.anim === 'shake') {
    hands = [null, null]
    verdict = { cls: 'd', title: 'Rock, paper…', text: '' }
  } else {
    hands = [s.mine ? { move: s.mine } : null, s.oppPicked ? { hidden: true } : null]
    verdict = s.mine
      ? { cls: 'd', title: 'Locked in', text: `Waiting for ${oppName}…` }
      : { cls: 'd', title: 'Your move', text: s.oppPicked ? `${oppName} has picked!` : 'Tap a hand below' }
  }

  return (
    <>
      {confetti > 0 && <Confetti key={confetti} />}
      <Arena
        title={`vs ${oppName}`}
        chip={`Room ${roomKey}`}
        onQuit={quit}
        names={[myName, oppName]}
        scores={[s.scores[you] || 0, s.scores[opp] || 0]}
        length={matchLength}
        round={s.round}
        hands={hands}
        anim={s.anim}
        animKey={s.animKey}
        winner={winner}
        verdict={verdict}
        pickWho={`First to ${matchLength} · your pick`}
        choices={variant.choices}
        onPick={pick}
        disabled={!!s.mine || s.busy || s.over || s.left}
        bubbles={bubbles}
      >
        <div className="reacts">
          {REACTIONS.map((r) => (
            <button key={r} onClick={() => react(r)} disabled={s.left} aria-label={`React with ${r}`}>{r}</button>
          ))}
        </div>
      </Arena>
    </>
  )
}
