import { MOVES } from '../game/constants.js'
import bgGame from '../assets/bg-game.gif'

/** The match screen from the design. Pure presentation; game components drive it. */
export default function Arena({
  title, chip, onQuit,
  names, scores, length, round,
  hands, anim, animKey, winner,
  verdict, pickWho, choices, onPick, disabled,
  cover, bubbles = [], children,
}) {
  return (
    <div className="screen game" style={{ '--gif': `url(${bgGame})` }}>
      <div className="inner">
        <div className="bar-top">
          <button className="iconbtn" onClick={onQuit} aria-label="Leave match">✕</button>
          <div className="t">{title}</div>
          <span className="chip">{chip}</span>
        </div>

        <div className="score">
          <Side cls="l" name={names[0]} pts={scores[0]} length={length} />
          <div className="vs">vs</div>
          <Side cls="r" name={names[1]} pts={scores[1]} length={length} />
        </div>
        <div className="roundno">Round {round}</div>

        <div className="arena">
          <div className="duel">
            {[0, 1].map((i) => (
              <Hand
                key={i}
                side={i === 0 ? 'p' : 'c'}
                hand={hands[i]}
                anim={anim}
                animKey={animKey}
                result={winner == null ? '' : winner === i ? 'win' : 'lose'}
                bubble={bubbles[i]}
              />
            ))}
          </div>
          <div className="verdict" aria-live="polite">
            <b className={verdict.cls}>{verdict.title}</b>
            <p>{verdict.text}</p>
          </div>
        </div>

        <div className="pickwrap">
          <div className="pickwho">{pickWho}</div>
          <div className={`picks ${choices.length > 3 ? 'five' : ''}`}>
            {choices.map((c) => (
              <button
                key={c.id}
                className="pick"
                style={{ '--c': c.color }}
                disabled={disabled}
                onClick={() => onPick(c.id)}
                title={`${c.label} [${c.hotkey.toUpperCase()}]`}
              >
                <span>{c.emoji}</span>
                <small>{c.label}</small>
              </button>
            ))}
          </div>
          {children}
        </div>

        {cover && (
          <div className="cover">
            <div className="big">🙈</div>
            <h2>{cover.title}</h2>
            <p>Your pick is locked in and hidden.</p>
            <button className="cta alt" style={{ maxWidth: 280 }} onClick={cover.onReady} autoFocus>
              I’m ready
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function Side({ cls, name, pts, length }) {
  return (
    <div className={`side ${cls}`}>
      <div className="nm">{name}</div>
      <div className="pts">{pts}</div>
      <div className="pips">
        {Array.from({ length }, (_, k) => <i key={k} className={k < pts ? 'f' : ''} />)}
      </div>
    </div>
  )
}

function Hand({ side, hand, anim, animKey, result, bubble }) {
  const move = hand?.move ? MOVES[hand.move] : null
  const emoji = hand?.hidden ? '🔒' : move ? move.emoji : '✊'
  const color = move && !hand.hidden ? move.color : 'rgba(255,255,255,.35)'
  return (
    <div className={`hand ${side} ${anim} ${result}`} style={{ '--c': color }}>
      <span key={animKey}>{emoji}</span>
      {bubble && <i key={bubble.id} className="bubble">{bubble.emoji}</i>}
    </div>
  )
}
