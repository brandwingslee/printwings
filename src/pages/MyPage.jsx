import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams, Navigate } from 'react-router-dom'
import { supabase, won, errMsg } from '../supabase'
import { useAuth } from '../auth'
import { Field, Button, useUi } from '../components/ui'
import ProductCard from '../components/ProductCard'

const TABS = [['orders', '주문 · 배송'], ['wish', '찜'], ['quotes', '견적 문의'], ['design', '디자인 의뢰'], ['inquiry', '1:1 문의'], ['profile', '회원 정보']]
export const ORDER_ST = { pending: '입금 대기', paid: '결제 완료', designing: '시안 작업', printing: '인쇄 · 제작', shipped: '배송 중', delivered: '배송 완료', cancelled: '주문 취소' }
export const REQ_ST = { received: '접수', quoted: '견적 발송', closed: '종료', consulting: '상담 중', in_progress: '작업 중', done: '완료' }
export const PLAN = { logo: '로고 · BI', print: '명함 · 인쇄물', package: '패키지 · 굿즈' }
export const KIND = { quick: '빠른 견적', bulk: '대량 견적', brochure: '소개서 요청', chat: '실시간 상담' }
export const INQ_CAT = { order: '주문', shipping: '배송', file: '파일 · 인쇄', refund: '취소 · 환불', etc: '기타' }
const d = (s) => new Date(s).toLocaleDateString('ko-KR')

export default function MyPage() {
  const { user, ready, profile } = useAuth()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') || 'orders'
  if (!ready) return null
  if (!user) return <Navigate to="/login" state={{ from: `/mypage?tab=${tab}` }} replace />

  return (
    <main className="wrap sec mypage">
      <div className="my-head">
        <div><p className="eyebrow">MY PAGE</p><h2>{profile?.name || '고객'}님, 반가워요.</h2><p className="muted">{user.email}</p></div>
      </div>
      <div className="chips tabs" role="tablist">
        {TABS.map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setSp({ tab: k })}>{n}</button>)}
      </div>
      {tab === 'orders' && <Orders />}
      {tab === 'wish' && <Wish />}
      {tab === 'quotes' && <Requests table="quote_requests" render={(r) => [KIND[r.kind], `${r.product}${r.quantity ? ` · ${r.quantity.toLocaleString()}개` : ''}`, r.note]} />}
      {tab === 'design' && <Requests table="design_requests" render={(r) => [PLAN[r.plan], r.brand || '브랜드 미기재', r.brief]} />}
      {tab === 'inquiry' && <Inquiries />}
      {tab === 'profile' && <Profile />}
    </main>
  )
}

function Orders() {
  const { toast } = useUi()
  const [rows, setRows] = useState(null)
  const load = useCallback(() => supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).then(({ data }) => setRows(data || [])), [])
  useEffect(() => { load() }, [load])
  const cancel = async (o) => {
    const { error } = await supabase.rpc('cancel_order', { p_order_id: o.id })
    if (error) return toast(errMsg(error))
    toast('주문을 취소했어요.'); load()
  }
  if (!rows) return <p className="muted">불러오는 중…</p>
  if (!rows.length) return <div className="empty"><p>아직 주문 내역이 없어요.</p><Link to="/products" className="btn btn-outline"><span>상품 보러 가기</span></Link></div>
  return (
    <ul className="olist">
      {rows.map((o) => (
        <li key={o.id}>
          <div className="o-top"><span><b>{o.order_no}</b> · {d(o.created_at)}</span><em className={`st st-${o.status}`}>{ORDER_ST[o.status]}</em></div>
          <ul className="o-items">{o.order_items.map((it) => <li key={it.id}><span>{it.product_name} <small className="muted">{[it.options?.paper, it.options?.finish].filter(Boolean).join(' · ')} · {it.quantity.toLocaleString()}</small></span><span>{won(it.line_amount)}</span></li>)}</ul>
          <div className="o-bottom">
            <span className="muted">배송비 {o.shipping_fee ? won(o.shipping_fee) : '무료'}{o.discount_amount ? ` · 할인 −${won(o.discount_amount)}` : ''}</span>
            <span><b>{won(o.total_amount)}</b>{o.status === 'pending' && <button className="link" onClick={() => cancel(o)}>주문 취소</button>}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Wish() {
  const { wish } = useAuth()
  const [rows, setRows] = useState(null)
  useEffect(() => {
    const ids = [...wish]
    if (!ids.length) { setRows([]); return }
    supabase.from('products').select('*').in('id', ids).then(({ data }) => setRows(data || []))
  }, [wish])
  if (!rows) return <p className="muted">불러오는 중…</p>
  if (!rows.length) return <div className="empty"><p>찜한 상품이 없어요. 상품 카드의 ♡ 를 눌러보세요.</p></div>
  return <div className="pgrid">{rows.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}

function Requests({ table, render }) {
  const { open } = useUi()
  const [rows, setRows] = useState(null)
  useEffect(() => { supabase.from(table).select('*').order('created_at', { ascending: false }).then(({ data }) => setRows(data || [])) }, [table])
  const isDesign = table === 'design_requests'
  if (!rows) return <p className="muted">불러오는 중…</p>
  return (
    <>
      <div className="right"><Button onClick={() => open(isDesign ? 'design' : 'quote', isDesign ? {} : { kind: 'quick' })}>{isDesign ? '새 디자인 의뢰' : '새 견적 요청'}</Button></div>
      {!rows.length ? <div className="empty"><p>아직 내역이 없어요.</p></div> : (
        <ul className="rlist">
          {rows.map((r) => { const [a, b, c] = render(r); return (
            <li key={r.id}><div className="o-top"><span><b>{a}</b> · {b}</span><em className="st">{REQ_ST[r.status]}</em></div>{c && <p className="muted clamp">{c}</p>}<small className="muted">{d(r.created_at)}</small></li>
          ) })}
        </ul>
      )}
    </>
  )
}

function Inquiries() {
  const { toast } = useUi()
  const [rows, setRows] = useState(null)
  const [f, setF] = useState({ category: 'order', title: '', body: '' })
  const [busy, setBusy] = useState(false)
  const load = useCallback(() => supabase.from('inquiries').select('*').order('created_at', { ascending: false }).then(({ data }) => setRows(data || [])), [])
  useEffect(() => { load() }, [load])
  const submit = async (e) => {
    e.preventDefault(); setBusy(true)
    const { error } = await supabase.from('inquiries').insert({ category: f.category, title: f.title.trim(), body: f.body.trim() })
    setBusy(false)
    if (error) return toast(errMsg(error))
    toast('문의가 등록되었어요.'); setF({ category: 'order', title: '', body: '' }); load()
  }
  return (
    <div className="inq">
      <form className="form card" onSubmit={submit}>
        <h3>1:1 문의하기</h3>
        <Field label="유형"><select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{Object.entries(INQ_CAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="제목" required><input required minLength={2} maxLength={100} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="내용" required><textarea required minLength={5} maxLength={3000} rows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
        <Button disabled={busy}>{busy ? '등록 중…' : '문의 등록'}</Button>
      </form>
      <ul className="rlist">
        {rows?.length === 0 && <li className="muted">등록한 문의가 없어요.</li>}
        {rows?.map((r) => (
          <li key={r.id}>
            <div className="o-top"><span><b>[{INQ_CAT[r.category]}]</b> {r.title}</span><em className={`st ${r.status === 'answered' ? 'st-delivered' : ''}`}>{r.status === 'answered' ? '답변 완료' : '답변 대기'}</em></div>
            <p className="muted clamp">{r.body}</p>
            {r.answer && <p className="answer">↳ {r.answer}</p>}
            <small className="muted">{d(r.created_at)}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Profile() {
  const { profile, refreshProfile } = useAuth()
  const { toast } = useUi()
  const [f, setF] = useState(null)
  const [pw, setPw] = useState('')
  useEffect(() => { if (profile) setF({ name: profile.name || '', phone: profile.phone || '', company: profile.company || '', marketing_opt_in: profile.marketing_opt_in }) }, [profile])
  if (!f) return <p className="muted">불러오는 중…</p>
  const save = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('profiles').update({ name: f.name.trim(), phone: f.phone.trim() || null, company: f.company.trim() || null, marketing_opt_in: f.marketing_opt_in, updated_at: new Date().toISOString() }).eq('id', profile.id)
    if (error) return toast(errMsg(error))
    await refreshProfile(); toast('회원 정보를 저장했어요.')
  }
  const changePw = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) return toast(errMsg(error))
    setPw(''); toast('비밀번호를 변경했어요.')
  }
  return (
    <div className="grid2 profile">
      <form className="form card" onSubmit={save}>
        <h3>기본 정보</h3>
        <Field label="이름" required><input required maxLength={50} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="휴대폰"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="010-1234-5678" pattern="0\d{1,2}-?\d{3,4}-?\d{4}" /></Field>
        <Field label="회사 · 단체명"><input maxLength={100} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></Field>
        <label className="check"><input type="checkbox" checked={f.marketing_opt_in} onChange={(e) => setF({ ...f, marketing_opt_in: e.target.checked })} /> 이벤트 · 할인 소식 받기</label>
        <Button arrow={false}>저장</Button>
      </form>
      <form className="form card" onSubmit={changePw}>
        <h3>비밀번호 변경</h3>
        <Field label="새 비밀번호" hint="6자 이상"><input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
        <Button variant="dark" arrow={false}>변경</Button>
      </form>
    </div>
  )
}
