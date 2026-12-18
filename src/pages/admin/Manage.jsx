import { useEffect, useState } from 'react'
import { supabase, errMsg, won } from '../../supabase'
import { useAuth } from '../../auth'
import { useUi, Modal } from '../../components/ui'
import { ORDER_ST, REQ_ST, PLAN, KIND, INQ_CAT } from '../MyPage'
import { Pill, Empty, dt } from './kit'

function useRows(table, select = '*', deps = [], mod) {
  const [rows, setRows] = useState(null)
  const load = () => { let q = supabase.from(table).select(select).order('created_at', { ascending: false }).order('id', { ascending: false }); if (mod) q = mod(q); q.then(({ data }) => setRows(data || [])) }
  useEffect(load, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return [rows, load]
}

function Chips({ value, onChange, options }) {
  return (
    <div className="chips sm" role="tablist">
      {options.map(([v, l]) => <button key={v} role="tab" aria-selected={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  )
}

/* ---------- 주문 ---------- */
export function Orders() {
  const { toast } = useUi()
  const [st, setSt] = useState('')
  const [open, setOpen] = useState(null)
  const [rows, load] = useRows('orders', '*, order_items(*)', [st], (q) => (st ? q.eq('status', st) : q))
  const change = async (o, status) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', o.id)
    if (error) return toast(errMsg(error))
    toast(`${o.order_no} → ${ORDER_ST[status]}`); load()
  }
  return (
    <>
      <div className="ahead"><div><h1>주문</h1><p className="muted">주문 상태를 바꾸면 고객 마이페이지에 바로 반영돼요.</p></div></div>
      <Chips value={st} onChange={setSt} options={[['', '전체'], ...Object.entries(ORDER_ST)]} />
      {rows === null ? <div className="skeleton" style={{ height: 200 }} /> : rows.length === 0 ? <Empty>해당하는 주문이 없어요.</Empty> : (
        <div className="atable">
          {rows.map((o) => (
            <div key={o.id} className="arow col">
              <div className="arow-line">
                <div className="arow-main">
                  <button className="arow-title" onClick={() => setOpen(open === o.id ? null : o.id)}>{o.order_no} <small className="muted">{open === o.id ? '▲' : '▼'}</small></button>
                  <small className="muted">{o.recipient} · {o.phone} · {dt(o.created_at)}</small>
                </div>
                <div className="arow-act">
                  <b>{won(o.total_amount)}</b>
                  <select value={o.status} onChange={(e) => change(o, e.target.value)} aria-label="주문 상태" className={`st-${o.status}`}>
                    {Object.entries(ORDER_ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>
              {open === o.id && (
                <div className="arow-detail">
                  <ul>{o.order_items.map((it) => <li key={it.id}>{it.product_name} · {Object.values(it.options || {}).join(' / ')} · {it.quantity.toLocaleString()}개 <b>{won(it.line_amount)}</b></li>)}</ul>
                  <p>상품 {won(o.items_amount)} + 배송 {won(o.shipping_fee)} − 할인 {won(o.discount_amount)} = <b>{won(o.total_amount)}</b></p>
                  <p>배송지: {o.address}{o.memo && ` · 메모: ${o.memo}`}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ---------- 견적 · 디자인 의뢰 ---------- */
export function Requests() {
  const [tab, setTab] = useState('quote')
  return (
    <>
      <div className="ahead"><div><h1>견적 · 디자인 의뢰</h1><p className="muted">접수된 요청을 확인하고 진행 상태를 바꿔요.</p></div></div>
      <Chips value={tab} onChange={setTab} options={[['quote', '견적 요청'], ['design', '디자인 의뢰'], ['ai', 'AI 상담 기록']]} />
      {tab === 'ai' ? <ChatLogs /> : tab === 'quote' ? <ReqList table="quote_requests" statuses={['received', 'quoted', 'closed']} render={(r) => (
        <><b>[{KIND[r.kind]}] {r.product}{r.quantity ? ` · ${r.quantity.toLocaleString()}개` : ''}</b>
          <small className="muted">{r.name}{r.company ? ` (${r.company})` : ''} · <a href={`tel:${r.phone}`}>{r.phone}</a>{r.email && <> · <a href={`mailto:${r.email}`}>{r.email}</a></>} · {dt(r.created_at)}</small>
          {(r.budget || r.note) && <p className="req-note">{r.budget && <>예산: {r.budget}<br /></>}{r.note}</p>}</>
      )} /> : <ReqList table="design_requests" statuses={['received', 'consulting', 'in_progress', 'done', 'closed']} render={(r) => (
        <><b>[{PLAN[r.plan]}] {r.brand || r.name}</b>
          <small className="muted">{r.name} · <a href={`tel:${r.phone}`}>{r.phone}</a>{r.email && <> · <a href={`mailto:${r.email}`}>{r.email}</a></>} · {dt(r.created_at)}{r.due_date && ` · 희망일 ${r.due_date}`}</small>
          <p className="req-note">{r.brief}</p>
          {r.ref_files?.length > 0 && <RefFiles paths={r.ref_files} />}</>
      )} />}
    </>
  )
}

// AI 상담 대화 기록 (최근 50건)
async function logApi(method, qs = '') {
  const { data } = await supabase.auth.getSession()
  const r = await fetch(`/api/chat-logs${qs}`, { method, headers: { authorization: `Bearer ${data.session?.access_token}` } })
  if (!r.ok) throw new Error(r.status === 403 ? 'admin only' : '기록을 불러오지 못했어요.')
  return r.json()
}
function ChatLogs() {
  const { toast } = useUi()
  const [d, setD] = useState(null)
  const [open, setOpen] = useState(null)
  const load = () => logApi('GET').then(setD).catch((e) => { setD({ rows: [], err: errMsg(e) }) })
  useEffect(() => { load() }, [])
  const del = async (id) => {
    if (!confirm('이 대화 기록을 삭제할까요? 되돌릴 수 없어요.')) return
    try { await logApi('DELETE', `?id=${id}`); toast('삭제했어요.'); load() } catch (e) { toast(errMsg(e)) }
  }
  if (!d) return <div className="skeleton" style={{ height: 200 }} />
  if (d.err) return <Empty>{d.err}</Empty>
  if (!d.rows.length) return <Empty>아직 AI 상담 기록이 없어요.</Empty>
  return (
    <>
      {d.total > d.rows.length && <p className="muted">전체 {d.total}건 중 최근 {d.rows.length}건이에요.</p>}
      <div className="atable">
        {d.rows.map((c) => (
          <div key={c.id} className="arow">
            <div className="arow-main">
              <b>{c.messages[0]?.content.slice(0, 60)}</b>
              <small className="muted">{dt(c.started)} · 질문 {c.messages.filter((m) => m.role === 'user').length}개</small>
              {open === c.id && c.messages.map((m, i) => <p key={i} className="req-note"><b>{m.role === 'user' ? '고객' : 'AI'}</b> {m.content}</p>)}
            </div>
            <div className="arow-act">
              <button className="abtn sm" onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? '접기' : '대화 보기'}</button>
              <button className="abtn sm danger" onClick={() => del(c.id)}>삭제</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

// 디자인 의뢰 참고 파일 (비공개 버킷 → 1시간짜리 서명 URL)
function RefFiles({ paths }) {
  const [urls, setUrls] = useState([])
  useEffect(() => {
    supabase.storage.from('design-refs').createSignedUrls(paths, 3600).then(({ data }) => setUrls(data || []))
  }, [paths.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ref-list">
      <small className="muted">참고 파일 {paths.length}개</small>
      <div>
        {urls.map((u, i) => u.signedUrl && (
          <a key={i} href={u.signedUrl} target="_blank" rel="noopener noreferrer" className="ref-thumb sm" title={paths[i]}>
            {/\.pdf$/i.test(paths[i]) ? <span className="ref-pdf">PDF</span> : <img src={u.signedUrl} alt={`참고 파일 ${i + 1}`} />}
          </a>
        ))}
      </div>
    </div>
  )
}

function ReqList({ table, statuses, render }) {
  const { toast } = useUi()
  const [rows, load] = useRows(table, '*', [table])
  const change = async (r, status) => {
    const { error } = await supabase.from(table).update({ status }).eq('id', r.id)
    if (error) return toast(errMsg(error))
    toast('상태를 바꿨어요.'); load()
  }
  const del = async (r) => {
    if (!confirm('이 요청을 삭제할까요?')) return
    const { error } = await supabase.from(table).delete().eq('id', r.id)
    if (error) return toast(errMsg(error))
    toast('삭제했어요.'); load()
  }
  if (rows === null) return <div className="skeleton" style={{ height: 200 }} />
  if (rows.length === 0) return <Empty>접수된 요청이 없어요.</Empty>
  return (
    <div className="atable">
      {rows.map((r) => (
        <div key={r.id} className="arow">
          <div className="arow-main">{render(r)}</div>
          <div className="arow-act">
            <select value={r.status} onChange={(e) => change(r, e.target.value)} aria-label="상태">{statuses.map((s) => <option key={s} value={s}>{REQ_ST[s]}</option>)}</select>
            <button className="abtn sm danger" onClick={() => del(r)}>삭제</button>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------- 1:1 문의 ---------- */
export function Inquiries() {
  const [st, setSt] = useState('waiting')
  const [rows, load] = useRows('inquiries', '*', [st], (q) => (st ? q.eq('status', st) : q))
  return (
    <>
      <div className="ahead"><div><h1>1:1 문의</h1><p className="muted">답변을 저장하면 고객 마이페이지에 바로 보여요.</p></div></div>
      <Chips value={st} onChange={setSt} options={[['waiting', '답변 대기'], ['answered', '답변 완료'], ['', '전체']]} />
      {rows === null ? <div className="skeleton" style={{ height: 200 }} /> : rows.length === 0 ? <Empty>해당하는 문의가 없어요.</Empty> : (
        <div className="atable">{rows.map((r) => <InquiryRow key={r.id} r={r} onSaved={load} />)}</div>
      )}
    </>
  )
}
function InquiryRow({ r, onSaved }) {
  const { toast } = useUi()
  const [a, setA] = useState(r.answer || '')
  const [busy, setBusy] = useState(false)
  const save = async () => {
    if (a.trim().length < 2) return toast('답변을 입력해 주세요.')
    setBusy(true)
    const { error } = await supabase.from('inquiries').update({ answer: a.trim(), status: 'answered' }).eq('id', r.id)
    setBusy(false)
    if (error) return toast(errMsg(error))
    toast('답변을 저장했어요.'); onSaved()
  }
  return (
    <div className="arow col">
      <div className="arow-line">
        <div className="arow-main"><b>[{INQ_CAT[r.category]}] {r.title}</b><small className="muted">{dt(r.created_at)}</small></div>
        <Pill tone={r.status === 'answered' ? 'ok' : 'wait'}>{r.status === 'answered' ? '답변 완료' : '답변 대기'}</Pill>
      </div>
      <p className="req-note">{r.body}</p>
      <div className="answer-box">
        <textarea rows={3} value={a} onChange={(e) => setA(e.target.value)} placeholder="답변을 입력하세요." aria-label="답변" />
        <button className="abtn primary" onClick={save} disabled={busy}>{r.status === 'answered' ? '답변 수정' : '답변 등록'}</button>
      </div>
    </div>
  )
}

/* ---------- 리뷰 ---------- */
export function Reviews() {
  const { toast } = useUi()
  const { user } = useAuth()
  const [rows, load] = useRows('reviews')
  const [edit, setEdit] = useState(null)
  const feature = async (r) => {
    const { error } = await supabase.from('reviews').update({ is_featured: !r.is_featured }).eq('id', r.id)
    if (error) return toast(errMsg(error))
    toast(r.is_featured ? '홈 화면에서 내렸어요.' : '홈 화면에 올렸어요. (최대 3개 표시)'); load()
  }
  const del = async (r) => {
    if (!confirm('이 리뷰를 삭제할까요?')) return
    const { error } = await supabase.from('reviews').delete().eq('id', r.id)
    if (error) return toast(errMsg(error))
    toast('삭제했어요.'); load()
  }
  const save = async (e) => {
    e.preventDefault()
    const row = { author_label: edit.author_label.trim(), product_label: edit.product_label.trim(), rating: Number(edit.rating), body: edit.body.trim(), is_featured: edit.is_featured }
    const { error } = edit.id ? await supabase.from('reviews').update(row).eq('id', edit.id) : await supabase.from('reviews').insert({ ...row, user_id: user.id })
    if (error) return toast(errMsg(error))
    toast('저장했어요.'); setEdit(null); load()
  }
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  return (
    <>
      <div className="ahead"><div><h1>리뷰</h1><p className="muted">‘홈 노출’로 고른 리뷰가 메인 화면 리뷰 영역에 보여요.</p></div>
        <button className="abtn primary" onClick={() => setEdit({ author_label: '', product_label: '', rating: 5, body: '', is_featured: true })}>+ 리뷰 추가</button></div>
      {rows === null ? <div className="skeleton" style={{ height: 200 }} /> : rows.length === 0 ? <Empty /> : (
        <div className="atable">
          {rows.map((r) => (
            <div key={r.id} className="arow">
              <div className="arow-main"><b>{'★'.repeat(r.rating)} {r.author_label}</b><small className="muted">{r.product_label} · {dt(r.created_at)}</small><p className="req-note">{r.body}</p></div>
              <div className="arow-act">
                {r.is_featured && <Pill tone="accent">홈 노출</Pill>}
                <button className="abtn sm ghost" onClick={() => feature(r)}>{r.is_featured ? '홈에서 내리기' : '홈에 올리기'}</button>
                <button className="abtn sm" onClick={() => setEdit(r)}>수정</button>
                <button className="abtn sm danger" onClick={() => del(r)}>삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {edit && (
        <Modal title={edit.id ? '리뷰 수정' : '리뷰 추가'} onClose={() => setEdit(null)}>
          <form className="aform" onSubmit={save}>
            <label className="af"><span>작성자 표시 *</span><input required maxLength={40} value={edit.author_label} onChange={set('author_label')} placeholder="카페 운영 · 김*진" /></label>
            <label className="af"><span>상품 표시</span><input maxLength={60} value={edit.product_label} onChange={set('product_label')} placeholder="프리미엄 명함" /></label>
            <label className="af"><span>별점</span><select value={edit.rating} onChange={set('rating')}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}</select></label>
            <label className="af wide"><span>내용 *</span><textarea required minLength={5} maxLength={1000} rows={4} value={edit.body} onChange={set('body')} /></label>
            <label className="acheck wide"><input type="checkbox" checked={edit.is_featured} onChange={set('is_featured')} /> 홈 화면에 노출</label>
            <div className="wide row-btns end"><button type="button" className="abtn ghost" onClick={() => setEdit(null)}>취소</button><button className="abtn primary">저장</button></div>
          </form>
        </Modal>
      )}
    </>
  )
}

/* ---------- 회원 ---------- */
export function Members() {
  const { toast } = useUi()
  const { user } = useAuth()
  const [rows, setRows] = useState(null)
  const [q, setQ] = useState('')
  const load = () => supabase.rpc('admin_list_members').then(({ data, error }) => { if (error) toast(errMsg(error)); setRows(data || []) })
  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const setAdmin = async (m, v) => {
    if (!confirm(v ? `${m.email} 계정에 관리자 권한을 줄까요? 사이트 전체를 편집할 수 있게 돼요.` : `${m.email} 계정의 관리자 권한을 해제할까요?`)) return
    const { error } = await supabase.rpc('admin_set_admin', { p_user: m.id, p_value: v })
    if (error) return toast(errMsg(error))
    toast('권한을 바꿨어요.'); load()
  }
  const shown = (rows || []).filter((m) => !q || `${m.email} ${m.name} ${m.phone} ${m.company}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <div className="ahead"><div><h1>회원</h1><p className="muted">가입한 회원 {rows?.length ?? 0}명</p></div></div>
      <div className="afilters"><input placeholder="이메일 · 이름 · 전화 검색" value={q} onChange={(e) => setQ(e.target.value)} aria-label="회원 검색" /></div>
      {rows === null ? <div className="skeleton" style={{ height: 200 }} /> : shown.length === 0 ? <Empty>회원이 없어요.</Empty> : (
        <div className="atable">
          {shown.map((m) => (
            <div key={m.id} className="arow">
              <div className="arow-main"><b>{m.name || '(이름 없음)'} {m.is_admin && <Pill tone="accent">관리자</Pill>}</b>
                <small className="muted">{m.email}{m.phone && ` · ${m.phone}`}{m.company && ` · ${m.company}`}</small>
                <small className="muted">가입 {dt(m.created_at)} · 최근 로그인 {dt(m.last_sign_in_at)} · 주문 {m.order_count}건</small></div>
              <div className="arow-act">
                {m.id !== user.id && (m.is_admin
                  ? <button className="abtn sm ghost" onClick={() => setAdmin(m, false)}>관리자 해제</button>
                  : <button className="abtn sm ghost" onClick={() => setAdmin(m, true)}>관리자 지정</button>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
