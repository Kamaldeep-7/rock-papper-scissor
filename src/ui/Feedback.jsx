import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { sounds } from '../audio.js'
import { getPrefs } from '../storage.js'

const FeedbackContext = createContext(null)

export function useFeedback() {
  return useContext(FeedbackContext)
}

/**
 * Provides:
 *  - showModal({ icon, title, text, buttons: [{ label, kind: 'cta' | 'cta soft' | 'cta alt', onClick, disabled }] })
 *  - closeModal()
 *  - toast({ icon, kind, name, force })  — queued, hidden when notifications are off unless `force`
 */
export function FeedbackProvider({ children }) {
  const [modal, setModal] = useState(null)
  const [current, setCurrent] = useState(null)
  const [visible, setVisible] = useState(false)
  const queue = useRef([])
  const busy = useRef(false)

  const next = useCallback(() => {
    const item = queue.current.shift()
    if (!item) {
      busy.current = false
      return
    }
    busy.current = true
    setCurrent(item)
    requestAnimationFrame(() => setVisible(true))
    sounds.chime()
    setTimeout(() => {
      setVisible(false)
      setTimeout(next, 400)
    }, 2300)
  }, [])

  const toast = useCallback((item) => {
    if (!item.force && !getPrefs().notifications) return
    queue.current.push(item)
    if (!busy.current) next()
  }, [next])

  const showModal = useCallback((m) => setModal(m), [])
  const closeModal = useCallback(() => setModal(null), [])

  const value = useMemo(() => ({ showModal, closeModal, toast }), [showModal, closeModal, toast])

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {modal && <Modal modal={modal} onClose={closeModal} />}
      <div className={`toast ${visible ? 'on' : ''}`} role="status" aria-live="polite">
        <span className="ti">{current?.icon}</span>
        <div>
          <small>{current?.kind}</small>
          <b>{current?.name}</b>
        </div>
      </div>
    </FeedbackContext.Provider>
  )
}

function Modal({ modal, onClose }) {
  const first = useRef(null)
  useEffect(() => {
    first.current?.focus()
  }, [modal])

  return (
    <div className="modal">
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="big">{modal.icon}</div>
        <h2 id="modal-title">{modal.title}</h2>
        {modal.text && <p>{modal.text}</p>}
        <div className="btns">
          {(modal.buttons || [{ label: 'Close', kind: 'cta soft' }]).map((b, i) => (
            <button
              key={b.label}
              ref={i === 0 ? first : undefined}
              className={b.kind || 'cta'}
              disabled={b.disabled}
              onClick={() => {
                if (!b.keepOpen) onClose()
                b.onClick?.()
              }}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
