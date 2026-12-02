import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native'
import Arena from './Arena.jsx'
import Confetti from '../components/Confetti.jsx'
import { getVariant, describeWin, MOVES, REACTIONS } from '../game/constants.js'
import { scoreRound, scoreMatch, newAchievements } from '../game/progress.js'
import { sounds } from '../audio.js'
import { getSocket } from '../socket.js'
import { useFeedback } from '../ui/Feedback.jsx'
import { colors } from '../theme.js'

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
  const [bubbles, setBubbles] = useState([null, null])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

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
          kind: 'pink', disabled: rm.me, keepOpen: true,
          onPress: () => getSocket().emit('rematch-request'),
        },
        { label: 'Home', kind: 'soft', keepOpen: true, onPress: leave },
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
    } else if (outcome === 'lose') s.streak = 0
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
      if (won) setConfetti((n) => n + 1)
      later(() => showEndModal({ me: false, opp: false }), 1000)
    } else {
      later(() => {
        Object.assign(s, { round: s.round + 1, mine: null, oppPicked: false, reveal: null, busy: false, anim: '' })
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
      Object.assign(s, { busy: true, reveal: null, anim: 'shake', animKey: s.animKey + 1 })
      render()
      later(() => finishReveal(data), 900)
    }
    const onOpponentLeft = () => {
      g.current.left = true
      render()
      showModal({
        icon: '👋', title: `${oppName} left`,
        text: 'Your friend disconnected. Head home to start a new game.',
        buttons: [{ label: 'Home', kind: 'pink', onPress: onHome }],
      })
    }
    const onReaction = ({ emoji }) => bubble(1, emoji)
    const onMatchReset = ({ scores }) => {
      timers.current.forEach(clearTimeout)
      timers.current = []
      g.current = { ...freshGame(you, opp), scores }
      setConfetti(0)
      closeModal()
      render()
    }
    const onRematchUpdate = ({ requesters }) => {
      if (g.current.over) showEndModal({ me: requesters.includes(you), opp: requesters.includes(opp) })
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
    if (s.over || s.left) {
      leave()
      return true
    }
    showModal({
      icon: '🚪', title: 'Leave match?', text: `${oppName} will be told you left.`,
      buttons: [
        { label: 'Leave', kind: 'pink', onPress: leave },
        { label: 'Keep playing', kind: 'soft' },
      ],
    })
    return true
  }

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', quit)
    return () => sub.remove()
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
        <View style={st.reacts}>
          {REACTIONS.map((r) => (
            <Pressable key={r} onPress={() => react(r)} style={st.react} accessibilityLabel={`React with ${r}`}>
              <Text style={{ fontSize: 18 }}>{r}</Text>
            </Pressable>
          ))}
        </View>
      </Arena>
      {confetti > 0 && <Confetti key={confetti} />}
    </>
  )
}

const st = StyleSheet.create({
  reacts: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  react: { width: 40, height: 36, borderRadius: 12, borderWidth: 1, borderColor: colors.edge, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
})
