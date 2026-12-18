import { useEffect, useRef, useState } from 'react'
import { supabase, errMsg } from '../supabase'
import { useAuth } from '../auth'

const KEY = 'pw-ai-chat'
const TOPICS = ['명함 200장 가격 알려주세요', '스티커 종류가 궁금해요', '배송은 얼마나 걸리나요?']
const HANDOFF = '담당자 연락 요청'
const ERR = {
  limit: `오늘 AI 상담 이용량을 모두 사용했어요. "${HANDOFF}"으로 남겨주시면 담당자가 연락드릴게요.`,
  turns: `한 대화에서 물어볼 수 있는 횟수를 넘었어요. "${HANDOFF}"으로 남겨주시거나 새 대화를 시작해 주세요.`,
  too_long: '질문은 500자까지 보낼 수 있어요.',
}
const FAIL = `연결이 원활하지 않아요. 잠시 후 다시 시도하시거나 "${HANDOFF}"으로 남겨주세요.`
export const isEmail = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)
export const isPhone = (v) => /^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v)

const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {} } catch { return {} } }

export default function AiChat({ brand, sendIcon }) {
  const [conv, setConv] = useState(() => ({ id: null, msgs: [], ...load() }))
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState(false)
  const log = useRef(null)

  useEffect(() => {
    if (!busy) try { sessionStorage.setItem(KEY, JSON.stringify(conv)) } catch { /* 저장 불가 환경 */ }
  }, [conv, busy])
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }) }, [conv, busy, form])

  const setLast = (fn) => setConv((c) => ({ ...c, msgs: c.msgs.map((m, i) => (i === c.msgs.length - 1 ? { ...m, text: fn(m.text) } : m)) }))

  const ask = async (text) => {
    const t = text.trim()
    if (!t || busy) return
    setBusy(true); setMsg(''); setForm(false)
    setConv((c) => ({ ...c, msgs: [...c.msgs, { me: true, text: t }, { text: '' }] }))
    let full = ''
    let done = false
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: conv.id, message: t }) })
      if (!r.ok) {
        const { error } = await r.json().catch(() => ({}))
        full = ERR[error] || (r.status === 429 ? '질문이 너무 빨라요. 잠시 후 다시 보내주세요.' : FAIL); done = true
        setLast(() => full)
      } else {
        const rd = r.body.getReader()
        const dec = new TextDecoder()
        let buf = ''
        for (;;) {
          const { value, done: end } = await rd.read()
          buf += dec.decode(value, { stream: !end })
          const parts = buf.split('\n'); buf = parts.pop()
          for (const p of parts) {
            if (!p) continue
            const o = JSON.parse(p)
            if (o.t === 'start') setConv((c) => ({ ...c, id: o.id }))
            else if (o.t === 'delta') { full += o.v; setLast(() => full) }
            else if (o.t === 'replace') { full = o.v; setLast(() => full) }
            else if (o.t === 'done') done = true
          }
          if (end) break
        }
      }
    } catch { /* 아래에서 처리 */ }
    if (!done) { full = full ? `${full}\n\n(답변이 중간에 끊겼어요. 다시 물어봐 주세요.)` : FAIL; setLast(() => full) }
    setBusy(false)
  }
  const reset = () => { setConv({ id: null, msgs: [] }); setForm(false) }
  const last = conv.msgs[conv.msgs.length - 1]
  const suggest = !busy && last && !last.me && last.text.includes(HANDOFF)

  return (
    <>
      <div className="fab-pop-body chat-log" ref={log} aria-live="polite" aria-busy={busy}>
        <p className="chat-bubble">안녕하세요, {brand} AI 상담원이에요. 상품, 가격, 배송, 디자인 의뢰에 대해 편하게 물어보세요.</p>
        {!conv.msgs.length && !form && (
          <div className="chat-topics">{TOPICS.map((t) => <button key={t} type="button" onClick={() => ask(t)}>{t}</button>)}</div>
        )}
        {conv.msgs.map((m, i) => (m.text
          ? <p key={i} className={`chat-bubble pre ${m.me ? 'me' : ''}`}>{m.me ? m.text : m.text.replace(/\*\*/g, '')}</p>
          : <p key={i} className="chat-bubble chat-typing" aria-label="답변 작성 중"><i /><i /><i /></p>))}
      </div>
      {form
        ? <ContactForm msgs={conv.msgs} onCancel={() => setForm(false)} onSent={() => { setForm(false); setConv((c) => ({ ...c, msgs: [...c.msgs, { text: '접수됐어요! 남겨주신 연락처로 담당자가 답변드릴게요.' }] })) }} />
        : (
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); ask(msg) }}>
            <div className="chat-tools">
              <button type="button" className={suggest ? 'on' : ''} disabled={busy} onClick={() => setForm(true)}>{HANDOFF}</button>
              {conv.msgs.length > 0 && <button type="button" disabled={busy} onClick={reset}>새 대화</button>}
            </div>
            <div className="chat-row">
              <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="궁금한 점을 입력하세요..." maxLength={500} aria-label="질문" />
              <button type="submit" className="chat-send" disabled={busy || !msg.trim()} aria-label="보내기">{sendIcon}</button>
            </div>
            <small className="chat-note">AI 답변은 틀릴 수 있어요. 대화는 답변 생성을 위해 Anthropic(미국)에 전송되고 상담 개선을 위해 저장되니, 개인정보는 입력하지 마세요.</small>
          </form>
        )}
    </>
  )
}

function ContactForm({ msgs, onCancel, onSent }) {
  const { user, profile } = useAuth()
  const [name, setName] = useState(profile?.name || '')
  const [contact, setContact] = useState(profile?.phone || user?.email || '')
  const [note, setNote] = useState(() => msgs.filter((m) => m.me).pop()?.text || '')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const send = async (e) => {
    e.preventDefault()
    const c = contact.trim().replace(/\s/g, '')
    if (!name.trim()) return setErr('성함을 입력해 주세요.')
    if (!isPhone(c) && !isEmail(c)) return setErr('연락처(010-0000-0000) 또는 이메일을 정확히 입력해 주세요.')
    if (!note.trim()) return setErr('문의 내용을 입력해 주세요.')
    setBusy(true); setErr('')
    const asked = msgs.filter((m) => m.me).map((m) => `· ${m.text}`).join('\n')
    const full = note.trim() + (asked ? `\n\n[AI 상담에서 한 질문]\n${asked}` : '')
    const { error } = await supabase.from('quote_requests').insert({
      kind: 'chat', name: name.trim().slice(0, 50), phone: isPhone(c) ? c : '', email: isEmail(c) ? c : null,
      product: '실시간 상담', note: full.slice(0, 2000),
    })
    setBusy(false)
    if (error) return setErr(errMsg(error))
    onSent()
  }
  return (
    <form className="chat-form" onSubmit={send}>
      <b className="chat-form-t">담당자가 직접 연락드릴게요</b>
      <div className="chat-row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="성함" maxLength={50} aria-label="성함" />
        <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="연락처 또는 이메일" maxLength={80} aria-label="연락처 또는 이메일" />
      </div>
      <div className="chat-row"><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="문의 내용" maxLength={1000} aria-label="문의 내용" /></div>
      {err && <small className="chat-err">{err}</small>}
      <div className="chat-row">
        <button type="button" className="pp-btn pp-ghost" onClick={onCancel}>취소</button>
        <button type="submit" className="pp-btn pp-primary" disabled={busy}>연락 요청 보내기</button>
      </div>
    </form>
  )
}
