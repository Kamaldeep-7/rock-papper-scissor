import { useEffect, useState } from 'react'
import { AVATARS, getAvatarById } from '../game/avatars.js'
import { sounds } from '../audio.js'

export function Avatar({ id, size = 64, className = '' }) {
  const a = getAvatarById(id)
  return (
    <span
      className={`ava ${className}`}
      aria-hidden="true"
      style={{
        width: size, height: size, fontSize: Math.round(size * 0.5),
        background: `linear-gradient(135deg, ${a.colors[0]}, ${a.colors[1]})`,
      }}
    >
      {a.emoji}
    </span>
  )
}

/** Sheet to pick an avatar and edit the player name. */
export function AvatarPicker({ avatarId, name, onSave, onClose }) {
  const [pick, setPick] = useState(avatarId)
  const [draft, setDraft] = useState(name)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet picker" role="dialog" aria-modal="true" aria-labelledby="picker-title">
        <Avatar id={pick} size={84} />
        <h2 id="picker-title">Edit player</h2>
        <label className="field">
          <span>Player name</span>
          <input value={draft} maxLength={16} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <div className="avgrid" role="radiogroup" aria-label="Choose an avatar">
          {AVATARS.map((a) => (
            <button
              key={a.id}
              role="radio"
              aria-checked={pick === a.id}
              aria-label={a.id}
              className={`avopt ${pick === a.id ? 'on' : ''}`}
              onClick={() => { sounds.click(); setPick(a.id) }}
            >
              <Avatar id={a.id} size={52} />
            </button>
          ))}
        </div>
        <div className="btns">
          <button className="cta" onClick={() => onSave({ avatarId: pick, name: draft.trim() || 'Player' })}>Save</button>
          <button className="cta soft" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}
