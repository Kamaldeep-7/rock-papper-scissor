import { Icon, Palms } from '../ui/Icons.jsx'
import { Avatar } from '../ui/Avatar.jsx'
import { ACHIEVEMENTS } from '../game/achievements.js'
import { getTodaysChallenge } from '../game/dailyChallenges.js'
import { getStats, getSnapshot, getUnlocked, getDailyDoneDate } from '../storage.js'
import artHome from '../assets/art-home.jpg'
import artAwards from '../assets/art-awards.jpg'
import artSettings from '../assets/art-settings.jpg'

/* ---------------- Home ---------------- */
export function Home({ name, avatarId, onPlayer, onCpu, onFriend, onDaily }) {
  const challenge = getTodaysChallenge()
  const done = getDailyDoneDate() === challenge.date
  return (
    <section>
      <div className="art">
        <img src={artHome} alt="Rock Paper Scissors" />
      </div>
      <div className="pad home-btns">
        <button className="nbtn pink" onClick={onCpu}>
          <Palms />
          <span className="ic"><Icon name="monitor" /></span>
          <span className="lbl"><b>Play vs CPU</b></span>
          <Icon name="chev" className="chev" />
        </button>
        <button className="nbtn teal" onClick={onFriend}>
          <Palms />
          <span className="ic"><Icon name="users-f" className="f" /></span>
          <span className="lbl"><b>Play with Friend</b></span>
          <Icon name="chev" className="chev" />
        </button>
        <button className={`nbtn gold ${done ? 'done' : ''}`} onClick={() => onDaily(challenge, done)}>
          <span className="ic"><Icon name="cal" /></span>
          <span className="lbl">
            <b>Daily Challenge</b>
            <small>{done ? 'Completed today ✓' : challenge.desc}</small>
          </span>
          <Icon name="chev" className="chev" />
        </button>
        <button className="pcard" onClick={onPlayer} aria-label={`Player ${name}. Change avatar or name`}>
          <Avatar id={avatarId} size={56} />
          <span className="who">
            <small>Player</small>
            <b>{name}</b>
          </span>
          <span className="edit">Change</span>
        </button>
      </div>
    </section>
  )
}

/* ---------------- Awards ---------------- */
export function Awards() {
  const snap = getSnapshot()
  const unlocked = new Set(getUnlocked().map((a) => a.id))
  const got = ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).length
  const pct = Math.round((got / ACHIEVEMENTS.length) * 100)
  const sorted = [...ACHIEVEMENTS].sort((a, b) => (unlocked.has(b.id) ? 1 : 0) - (unlocked.has(a.id) ? 1 : 0))
  return (
    <section>
      <div className="art"><img src={artAwards} alt="Awards" /></div>
      <div className="pad" style={{ marginTop: -18, position: 'relative' }}>
        <div className="card">
          <h2>Achievements</h2>
          <div className="sub">{got} of {ACHIEVEMENTS.length} Unlocked</div>
          <div className="progrow">
            <div className="pbar"><i style={{ width: `${pct}%` }} /></div>
            <div className="pctxt">{pct}%</div>
          </div>
        </div>
        <div className="list">
          {sorted.map((a) => {
            const has = unlocked.has(a.id)
            const [cur, target] = a.progress(snap)
            return (
              <div key={a.id} className={`li ${has ? 'got' : 'lock'}`}>
                <div className="em">{a.emoji}</div>
                <div>
                  <h3>{a.name}</h3>
                  <p>{a.desc}</p>
                  {!has && target > 1 && (
                    <div className="mini"><i style={{ width: `${Math.min(100, Math.round((cur / target) * 100))}%` }} /></div>
                  )}
                </div>
                <div className="rt">
                  {has
                    ? <span className="ok"><Icon name="check" /></span>
                    : <Icon name="lock" className="lk" />}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Profile ---------------- */
export function Profile({ name, avatarId, onEdit, onReset }) {
  const cpu = getStats('cpu')
  const friend = getStats('friend')
  return (
    <section>
      <div className="scripthero sun"><h1>Profile</h1></div>
      <div className="pad profile-body">
        <button className="pcard" onClick={onEdit} aria-label={`Player ${name}. Change avatar or name`}>
          <span className="ava-edit"><Avatar id={avatarId} size={64} /></span>
          <span className="who">
            <small>Player name</small>
            <b>{name}</b>
          </span>
          <span className="edit">Change</span>
        </button>
        <StatBlock icon="monitor" color="var(--pink)" title="vs CPU" stats={cpu} />
        <StatBlock icon="users" color="var(--teal)" title="vs Friend" stats={friend} teal />
        <button className="ghost" onClick={onReset}>Reset stats and awards</button>
      </div>
    </section>
  )
}

function StatBlock({ icon, color, title, stats, teal }) {
  const played = stats.matchWins + stats.matchLosses
  return (
    <>
      <div className="secth"><Icon name={icon} style={{ color }} />{title}</div>
      <div className={`card ${teal ? 'teal' : ''}`}>
        <div className="nums">
          <div><b>{stats.matchWins}</b><small>Matches won</small></div>
          <div><b>{stats.wins}</b><small>Rounds won</small></div>
          <div><b>{stats.currentStreak}</b><small>Streak</small></div>
        </div>
        <div className="subline">
          <span>{played} played</span>
          <span>Best streak {stats.bestStreak}</span>
        </div>
      </div>
    </>
  )
}

/* ---------------- Settings ---------------- */
export function Settings({ sound, notifications, onSound, onNotifications, onPrefs, onAbout }) {
  return (
    <section>
      <div className="art"><img src={artSettings} alt="Settings" /></div>
      <div className="pad list" style={{ marginTop: -14, position: 'relative' }}>
        <div className="srow">
          <Icon name="music" /><span id="lSound">Sound &amp; Music</span>
          <button className="sw" role="switch" aria-checked={sound} aria-labelledby="lSound" onClick={onSound} />
        </div>
        <div className="srow">
          <Icon name="bell" /><span id="lNotif">Notifications</span>
          <button className="sw" role="switch" aria-checked={notifications} aria-labelledby="lNotif" onClick={onNotifications} />
        </div>
        <button className="srow" onClick={onPrefs}>
          <Icon name="pad" /><span>Game Preferences</span><Icon name="chev" className="chev" />
        </button>
        <a className="srow" href="/downloads/rps.apk" download>
          <Icon name="download" /><span>Get the Android App</span><Icon name="chev" className="chev" />
        </a>
        <button className="srow" onClick={onAbout}>
          <Icon name="info" /><span>About</span><Icon name="chev" className="chev" />
        </button>
      </div>
    </section>
  )
}
