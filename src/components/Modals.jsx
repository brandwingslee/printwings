import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, productImg, won, errMsg } from '../supabase'
import { useAuth } from '../auth'
import { useUi, Modal, Field, Button } from './ui'
import { useSettings } from '../settings'

const PAPERS = {
  namecard: ['스노우 250g', '랑데뷰 240g', '반누보 250g', '모조 220g'],
  sticker: ['유포지', '투명 PET', '홀로그램', '아트지'],
  card: ['반누보 210g', '랑데뷰 240g', '스노우 300g'],
  poster: ['아트지 200g', '스노우 150g', '모조 120g'],
  package: ['아이보리 350g', '크라프트 300g', '마닐라 350g'],
  goods: ['기본'], apparel: ['기본'], envelope: ['모조 120g'], sign: ['현수막 원단', '페트 배너'],
}
const FINISH = ['없음', '무광 코팅', '유광 코팅', '박 · 형압']

export function ProductModal({ product: p, onClose }) {
  const { user, refreshCart } = useAuth()
  const { toast } = useUi()
  const nav = useNavigate()
  const papers = PAPERS[p.category] || ['기본']
  const qtyChoices = [1, 2, 3, 5, 10, 20].map((m) => m * p.min_qty)
  const [paper, setPaper] = useState(papers[0])
  const [finish, setFinish] = useState(FINISH[0])
  const [qty, setQty] = useState(qtyChoices[0])
  const [busy, setBusy] = useState(false)
  const price = Math.floor((p.base_price * qty) / p.min_qty)

  const add = async (goCart) => {
    if (!user) { toast('로그인 후 장바구니에 담을 수 있어요.'); onClose(); nav('/login'); return }
    setBusy(true)
    const { error } = await supabase.from('cart_items').insert({ product_id: p.id, quantity: qty, options: { paper, finish } })
    setBusy(false)
    if (error) return toast(errMsg(error))
    await refreshCart()
    onClose()
    if (goCart) nav('/cart')
    else toast('장바구니에 담았어요.')
  }

  return (
    <Modal title={p.name} onClose={onClose} wide>
      <div className="pmodal">
        <img src={productImg(p)} alt={p.name} />
        <div className="pmodal-body">
          <p className="muted">{p.summary}</p>
          <p className="rating">★ {Number(p.rating).toFixed(1)} · 리뷰 {p.review_count.toLocaleString()}건</p>
          <Field label="용지 · 소재">
            <select value={paper} onChange={(e) => setPaper(e.target.value)}>{papers.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          <Field label="후가공">
            <select value={finish} onChange={(e) => setFinish(e.target.value)}>{FINISH.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          <Field label={`수량 (${p.min_qty}${p.min_qty > 1 ? '매' : '개'} 단위)`}>
            <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {qtyChoices.map((x) => <option key={x} value={x}>{x.toLocaleString()}</option>)}
            </select>
          </Field>
          <div className="pmodal-total"><span>상품 금액</span><strong>{won(price)}</strong></div>
          <p className="field-hint">최종 금액은 주문 시 서버에서 다시 계산돼요. 5만원 이상 무료배송 · 첫 주문 10% 할인</p>
          <div className="row-btns">
            <Button variant="outline" arrow={false} disabled={busy} onClick={() => add(false)}>장바구니 담기</Button>
            <Button disabled={busy} onClick={() => add(true)}>바로 주문</Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

const KIND_TITLE = { quick: '빠른 견적 요청', bulk: '기업 · 단체 대량 견적 문의', brochure: '회사 소개서 받기' }

export function QuoteModal({ kind = 'quick', product = '', onClose }) {
  const { cs } = useSettings().s
  const quotePhone = cs.quotePhone || cs.phone
  const { user, profile } = useAuth()
  const { toast } = useUi()
  const [f, setF] = useState({
    company: profile?.company || '', name: profile?.name || '', phone: profile?.phone || '',
    email: user?.email || '', product, quantity: '', budget: '', note: '',
  })
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  // 프로필이 늦게 도착하면 비어 있는 칸만 채움
  useEffect(() => {
    if (!profile && !user) return
    setF((v) => ({ ...v, name: v.name || profile?.name || '', phone: v.phone || profile?.phone || '', email: v.email || user?.email || '', company: v.company || profile?.company || '' }))
  }, [profile, user])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const row = {
      kind, company: f.company || null, name: f.name.trim(), phone: f.phone.trim(), email: f.email || null,
      product: (f.product || (kind === 'brochure' ? '회사 소개서' : '')).trim(),
      quantity: f.quantity ? Number(f.quantity) : null, budget: f.budget || null, note: f.note || null,
    }
    const { error } = await supabase.from('quote_requests').insert(row)
    setBusy(false)
    if (error) return toast(errMsg(error))
    setDone(true)
  }

  return (
    <Modal title={KIND_TITLE[kind]} onClose={onClose}>
      {done ? (
        <div className="done">
          <p className="done-big">접수되었어요!</p>
          <p>{kind === 'brochure' ? '입력하신 연락처로 회사 소개서를 보내드릴게요.' : '담당 매니저가 1시간 내(영업시간 기준) 연락드릴게요.'}</p>
          {user && <p className="muted">진행 상황은 마이페이지 › 견적 문의에서 확인할 수 있어요.</p>}
          <Button onClick={onClose} arrow={false}>확인</Button>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          {kind !== 'brochure' && quotePhone && (
            <p className="quote-tel">전화 견적문의 <a href={`tel:${quotePhone.replace(/[^0-9+]/g, '')}`}>{quotePhone}</a></p>
          )}
          <div className="grid2">
            <Field label="이름" required><input required maxLength={50} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
            <Field label="연락처" required><input required value={f.phone} onChange={set('phone')} placeholder="010-1234-5678" inputMode="tel" pattern="0\d{1,2}-?\d{3,4}-?\d{4}" /></Field>
          </div>
          <div className="grid2">
            <Field label="회사 · 단체명"><input maxLength={100} value={f.company} onChange={set('company')} /></Field>
            <Field label="이메일"><input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          </div>
          {kind !== 'brochure' && (
            <>
              <div className="grid2">
                <Field label="제작 품목" required><input required maxLength={50} value={f.product} onChange={set('product')} placeholder="예: 명함, 굿즈 키트" /></Field>
                <Field label="수량"><input type="number" min="1" max="10000000" value={f.quantity} onChange={set('quantity')} /></Field>
              </div>
              <Field label="예산"><input maxLength={50} value={f.budget} onChange={set('budget')} placeholder="예: 100만원 내외" /></Field>
              <Field label="요청 사항"><textarea rows={4} maxLength={2000} value={f.note} onChange={set('note')} placeholder="사이즈, 납기, 후가공 등 자유롭게 적어주세요." /></Field>
            </>
          )}
          <Button disabled={busy}>{busy ? '보내는 중…' : kind === 'brochure' ? '소개서 요청하기' : '견적 요청하기'}</Button>
        </form>
      )}
    </Modal>
  )
}


const REF_MAX = 5
const REF_MAX_BYTES = 10 * 1024 * 1024
const REF_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']

export function DesignModal({ plan = 'logo', onClose }) {
  const PLANS = useSettings().s.plans
  const { user, profile } = useAuth()
  const { toast } = useUi()
  const [f, setF] = useState({ plan, name: profile?.name || '', phone: profile?.phone || '', email: user?.email || '', brand: profile?.company || '', brief: '', due_date: '' })
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [files, setFiles] = useState([]) // [{ file, url }]
  const [drag, setDrag] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  // 프로필이 늦게 도착하면 비어 있는 칸만 채움
  useEffect(() => {
    if (!profile && !user) return
    setF((v) => ({ ...v, name: v.name || profile?.name || '', phone: v.phone || profile?.phone || '', email: v.email || user?.email || '', brand: v.brand || profile?.company || '' }))
  }, [profile, user])

  // 창을 닫을 때 미리보기 URL 정리
  const filesRef = useRef(files)
  filesRef.current = files
  useEffect(() => () => filesRef.current.forEach((x) => x.url && URL.revokeObjectURL(x.url)), [])

  const addFiles = (list) => {
    const picked = Array.from(list || [])
    const ok = picked.filter((file) => REF_TYPES.includes(file.type) && file.size <= REF_MAX_BYTES)
    if (ok.length < picked.length) toast('이미지(JPG·PNG·WEBP·GIF) 또는 PDF, 10MB 이하만 올릴 수 있어요.')
    const room = REF_MAX - files.length
    if (ok.length > room) toast(`참고 파일은 최대 ${REF_MAX}개까지 올릴 수 있어요.`)
    const next = ok.slice(0, Math.max(room, 0)).map((file) => ({ file, url: file.type.startsWith('image/') ? URL.createObjectURL(file) : '' }))
    if (next.length) setFiles((v) => [...v, ...next])
  }
  const removeFile = (i) => setFiles((v) => { v[i]?.url && URL.revokeObjectURL(v[i].url); return v.filter((_, j) => j !== i) })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const paths = []
    for (const { file } of files) {
      const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')
      const path = `refs/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`
      const { error: upErr } = await supabase.storage.from('design-refs').upload(path, file, { contentType: file.type })
      if (upErr) { setBusy(false); return toast(`파일 업로드에 실패했어요: ${file.name}`) }
      paths.push(path)
    }
    const { error } = await supabase.from('design_requests').insert({
      plan: f.plan, name: f.name.trim(), phone: f.phone.trim(), email: f.email || null,
      brand: f.brand || null, brief: f.brief.trim(), due_date: f.due_date || null, ref_files: paths,
    })
    setBusy(false)
    if (error) return toast(errMsg(error))
    setDone(true)
  }

  return (
    <Modal title="1:1 디자인 의뢰" onClose={onClose}>
      {done ? (
        <div className="done">
          <p className="done-big">의뢰가 접수되었어요!</p>
          <p>전담 디자이너가 브리프를 검토한 뒤 연락드릴게요.</p>
          <Button onClick={onClose} arrow={false}>확인</Button>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <div className="plan-pick">
            {PLANS.map((p) => (
              <label key={p.id} className={f.plan === p.id ? 'on' : ''}>
                <input type="radio" name="plan" value={p.id} checked={f.plan === p.id} onChange={set('plan')} />
                <b>{p.name}</b><small>{p.price}</small>
              </label>
            ))}
          </div>
          <div className="grid2">
            <Field label="이름" required><input required maxLength={50} value={f.name} onChange={set('name')} /></Field>
            <Field label="연락처" required><input required value={f.phone} onChange={set('phone')} placeholder="010-1234-5678" inputMode="tel" pattern="0\d{1,2}-?\d{3,4}-?\d{4}" /></Field>
          </div>
          <div className="grid2">
            <Field label="브랜드명"><input maxLength={100} value={f.brand} onChange={set('brand')} /></Field>
            <Field label="희망 완료일"><input type="date" value={f.due_date} onChange={set('due_date')} /></Field>
          </div>
          <Field label="이메일"><input type="email" value={f.email} onChange={set('email')} /></Field>
          <Field label="브리프" required hint="10자 이상 · 브랜드 소개, 원하는 분위기, 참고 레퍼런스 등">
            <textarea required minLength={10} maxLength={3000} rows={5} value={f.brief} onChange={set('brief')} />
          </Field>
          <div className="field">
            <span className="field-label">참고 파일 ({files.length}/{REF_MAX})</span>
            <div className="ref-up">
              {files.map((x, i) => (
                <div key={i} className="ref-thumb" title={x.file.name}>
                  {x.url ? <img src={x.url} alt={x.file.name} /> : <span className="ref-pdf">PDF<small>{x.file.name}</small></span>}
                  <button type="button" className="ref-del" aria-label={`${x.file.name} 삭제`} onClick={() => removeFile(i)}>✕</button>
                </div>
              ))}
              {files.length < REF_MAX && (
                <label className={`ref-add ${drag ? 'drag' : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files) }}>
                  <input type="file" multiple accept={REF_TYPES.join(',')} onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
                  <b>＋</b><span>파일 추가</span><small>끌어다 놓기 가능</small>
                </label>
              )}
            </div>
            <small className="field-hint">로고 시안, 참고 디자인, 사진 등 · 이미지 또는 PDF · 파일당 10MB 이하 · 최대 {REF_MAX}개</small>
          </div>
          <Button disabled={busy}>{busy ? (files.length ? '파일 올리는 중…' : '보내는 중…') : '의뢰하기'}</Button>
        </form>
      )}
    </Modal>
  )
}

export function ModalHost() {
  const { modal, close } = useUi()
  if (!modal) return null
  const { type, props } = modal
  if (type === 'product') return <ProductModal {...props} onClose={close} />
  if (type === 'quote') return <QuoteModal {...props} onClose={close} />
  if (type === 'design') return <DesignModal {...props} onClose={close} />
  return null
}
