import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { asset } from '../supabase'

const UiCtx = createContext(null)
export const useUi = () => useContext(UiCtx)

export function UiProvider({ children }) {
  const [modal, setModal] = useState(null) // { type, props }
  const [toastMsg, setToastMsg] = useState(null)

  const toast = useCallback((msg) => {
    setToastMsg(msg)
    clearTimeout(window.__pwToast)
    window.__pwToast = setTimeout(() => setToastMsg(null), 2800)
  }, [])

  const open = useCallback((type, props = {}) => setModal({ type, props }), [])
  const close = useCallback(() => setModal(null), [])

  return (
    <UiCtx.Provider value={{ modal, open, close, toast }}>
      {children}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </UiCtx.Provider>
  )
}

export function Button({ variant = 'primary', arrow = true, children, className = '', ...rest }) {
  const dark = variant === 'primary' || variant === 'dark'
  return (
    <button className={`btn btn-${variant} ${className}`} {...rest}>
      <span>{children}</span>
      {arrow && <img src={asset(dark ? 'arrow-white.svg' : 'arrow-dark.svg')} alt="" width="16" height="16" />}
    </button>
  )
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="닫기">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, required, children, hint }) {
  return (
    <label className="field">
      <span className="field-label">{label}{required && <em> *</em>}</span>
      {children}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  )
}

export function SectionHead({ eyebrow, title, desc, dark, children }) {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className={dark ? 'on-dark' : ''}>{title}</h2>
        {desc && <p className={`section-desc ${dark ? 'on-dark' : ''}`}>{desc}</p>}
      </div>
      {children}
    </div>
  )
}
