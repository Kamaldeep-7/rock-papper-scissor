import { Icon } from '../ui/Icons.jsx'
import { VARIANTS } from '../game/constants.js'
import { DIFFICULTIES } from '../game/cpu.js'
import { sounds } from '../audio.js'
import artSetup from '../assets/art-setup.jpg'

const LENGTHS = [3, 5, 7]

/** "Set Up Your Match". mode: 'cpu' starts a game, 'friend' returns to the friend screen, 'prefs' just saves. */
export default function Setup({ mode, prefs, onChange, onDone, onBack }) {
  const set = (patch) => {
    sounds.click()
    onChange({ ...prefs, ...patch })
  }
  const label = mode === 'prefs' ? 'Save' : mode === 'friend' ? 'Done' : 'Start Match'
  return (
    <div className="screen setup">
      <div className="inner">
        <div className="scroll">
          <div className="art">
            <img src={artSetup} alt="Set up your match" />
            <button className="backbtn" onClick={onBack} aria-label="Back"><Icon name="back" /></button>
          </div>
          <div className="pad">
            <div className="sh"><Icon name="pad" />Variant</div>
            <div className="tiles v">
              {Object.values(VARIANTS).map((v) => (
                <Tile key={v.id} big on={prefs.variantId === v.id} onClick={() => set({ variantId: v.id })}>
                  <span>{v.icons}</span>{v.name}
                </Tile>
              ))}
            </div>

            <div className="divider" />
            <div className="sh"><Icon name="target" />Match Length</div>
            <div className="tiles t3">
              {LENGTHS.map((n) => (
                <Tile key={n} on={prefs.matchLength === n} onClick={() => set({ matchLength: n })}>First to {n}</Tile>
              ))}
            </div>

            {mode !== 'friend' && (
              <>
                <div className="divider" />
                <div className="sh"><Icon name="chip" />CPU Difficulty</div>
                <div className="tiles t3">
                  {DIFFICULTIES.map((d) => (
                    <Tile key={d.id} on={prefs.difficulty === d.id} onClick={() => set({ difficulty: d.id })} title={d.desc}>
                      {d.label}
                    </Tile>
                  ))}
                </div>
              </>
            )}

            <button className="startbtn" onClick={onDone}>
              <Icon name="play" /><span>{label}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Tile({ on, big, children, ...rest }) {
  return (
    <button className={`tile ${big ? 'big' : ''} ${on ? 'on' : ''}`} aria-pressed={on} {...rest}>
      {children}
    </button>
  )
}
