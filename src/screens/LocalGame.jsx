import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import Arena from './Arena.jsx'
import Confetti from '../components/Confetti.jsx'
import { getVariant, decide, describeWin, MOVES } from '../game/constants.js'
import { createCpuBrain } from '../game/cpu.js'
import { scoreRound, scoreMatch, newAchievements } from '../game/progress.js'
import { sounds } from '../audio.js'
import { useFeedback } from '../ui/Feedback.jsx'

const cap = (s) => s[0].toUpperCase() + s.slice(1)

function freshGame() {
  return {
    scores: [0, 0], round: 1, lost: 0, streak: 0, bestStreak: 0,
    hands: [null, null], anim: '', animKey: 0, winner: null,
    verdict: null, busy: false, turn: 0, pick1: null, cover: false, over: false,
  }
}

/** vs CPU and pass & play (two players, one device). */
export default function LocalGame({ config, onHome, onProgress }) {
  const { mode, variantId, matchLength, difficulty } = config
  const variant = getVariant(variantId)
  const isCpu = mode === 'cpu'
  const statsMode = isCpu ? 'cpu' : 'friend'
  const names = [config.name, isCpu ? 'CPU' : config.p2]
  const { showModal, toast } = useFeedback()

  const g = useRef(freshGame())
  const brain = useRef(createCpuBrain(variantId, difficulty))
  const timers = useRef([])
  const [, render] = useReducer((x) => x + 1, 0)
  const [confetti, setConfetti] = useState(0)

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { sounds.start() }, [])

  const announce = useCallback((list) => {
    list.forEach((a) => toast({ icon: a.emoji, kind: 'Achievement unlocked', name: a.name }))
  }, [toast])

  function restart() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    g.current = freshGame()
    brain.current = createCpuBrain(variantId, difficulty)
    setConfetti(0)
    sounds.start()
    render()
  }

  function endMatch() {
    const s = g.current
    const won = s.scores[0] > s.scores[1]
    const { daily } = scoreMatch(statsMode, won ? 'win' : 'lose', {
      variantId, difficulty,
      playerScore: s.scores[0], opponentScore: s.scores[1],
      bestStreakThisMatch: s.bestStreak,
    })
    announce(newAchievements())
    if (daily) toast({ icon: '📅', kind: 'Daily challenge complete', name: daily.title })
    onProgress?.()
    if (won) { sounds.victory(); setConfetti((n) => n + 1) } else sounds.defeat()

    const title = isCpu ? (won ? 'Victory!' : 'Defeated') : `${won ? names[0] : names[1]} wins!`
    let text = `Final score ${s.scores[0]} – ${s.scores[1]}`
    if (daily) text += '\nDaily challenge complete 📅'
    showModal({
      icon: won || !isCpu ? '🏆' : '💥',
      title, text,
      buttons: [
        { label: 'Rematch', kind: 'cta', onClick: restart },
        { label: 'Home', kind: 'cta soft', onClick: onHome },
      ],
    })
  }

  function resolve(a, b) {
    const s = g.current
    s.busy = true
    s.hands = [null, null]
    s.anim = 'shake'
    s.animKey += 1
    s.winner = null
    s.verdict = { cls: 'd', title: 'Rock, paper…', text: '' }
    render()
    ;[0, 300, 600].forEach((t) => later(() => sounds.tick(), t))

    later(() => {
      const outcome = decide(variant, a, b)
      s.hands = [{ move: a }, { move: b }]
      s.anim = 'pop'
      s.animKey += 1
      if (outcome === 'draw') {
        s.verdict = { cls: 'd', title: 'Draw', text: `Both picked ${MOVES[a].label.toLowerCase()}` }
        sounds.draw()
      } else {
        const p1Won = outcome === 'win'
        const line = p1Won ? describeWin(a, b) : describeWin(b, a)
        s.winner = p1Won ? 0 : 1
        s.scores = p1Won ? [s.scores[0] + 1, s.scores[1]] : [s.scores[0], s.scores[1] + 1]
        if (p1Won) {
          s.streak += 1
          s.bestStreak = Math.max(s.bestStreak, s.streak)
          s.verdict = { cls: 'w', title: isCpu ? 'Round won!' : `${names[0]} scores!`, text: `${line}` }
          sounds.win()
        } else {
          s.streak = 0
          s.lost += 1
          s.verdict = { cls: 'l', title: isCpu ? 'Round lost' : `${names[1]} scores!`, text: line }
          sounds.lose()
        }
      }
      scoreRound(statsMode, outcome, a)
      announce(newAchievements())
      onProgress?.()
      render()

      if (s.scores[0] >= matchLength || s.scores[1] >= matchLength) {
        s.over = true
        later(endMatch, 1000)
        return
      }
      later(() => {
        s.round += 1
        s.busy = false
        render()
      }, 650)
    }, 900)
  }

  function pick(m) {
    const s = g.current
    if (s.busy || s.cover || s.over) return
    sounds.click()
    if (!isCpu) {
      if (s.turn === 0) {
        s.pick1 = m
        s.turn = 1
        s.cover = true
        render()
        return
      }
      s.turn = 0
      resolve(s.pick1, m)
      return
    }
    const cpu = brain.current.predict()
    brain.current.record(m)
    resolve(m, cpu)
  }

  function ready() {
    g.current.cover = false
    sounds.click()
    render()
  }

  function quit() {
    const s = g.current
    if ((s.scores[0] || s.scores[1]) && !s.over) {
      showModal({
        icon: '🚪', title: 'Leave match?', text: 'The current score will be lost.',
        buttons: [
          { label: 'Leave', kind: 'cta', onClick: onHome },
          { label: 'Keep playing', kind: 'cta soft' },
        ],
      })
    } else onHome()
  }

  useEffect(() => {
    function onKey(e) {
      if (e.target.closest?.('.modal')) return
      const k = e.key.toLowerCase()
      if (k === 'escape') return quit()
      if (g.current.cover && k === 'enter') return ready()
      const c = variant.choices.find((x) => x.hotkey === k)
      if (c) pick(c.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const s = g.current
  const verdict = s.verdict || {
    cls: 'd', title: 'Your move', text: isCpu ? 'Tap a hand below' : 'Take turns, no peeking',
  }
  return (
    <>
      {confetti > 0 && <Confetti key={confetti} />}
      <Arena
        title={isCpu ? `vs CPU · ${cap(difficulty)}` : `vs ${names[1]}`}
        chip={`First to ${matchLength}`}
        onQuit={quit}
        names={names}
        scores={s.scores}
        length={matchLength}
        round={s.round}
        hands={s.hands}
        anim={s.anim}
        animKey={s.animKey}
        winner={s.winner}
        verdict={verdict}
        pickWho={isCpu ? 'Your pick' : `${names[s.turn]}, your pick`}
        choices={variant.choices}
        onPick={pick}
        disabled={s.busy || s.over}
        cover={s.cover ? { title: `Pass to ${names[1]}`, onReady: ready } : null}
      />
    </>
  )
}
