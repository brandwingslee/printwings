import { useEffect, useState } from 'react'
import { supabase, errMsg, won, productImg } from '../../supabase'
import { useUi, Modal } from '../../components/ui'
import { ImageInput, Pill, Empty } from './kit'

const BLANK = { name: '', slug: '', category: 'namecard', summary: '', base_price: 10000, min_qty: 1, badge: '', image: '', rating: 5, review_count: 0, sort: 100, is_active: true }

export default function AdminProducts() {
  const { toast } = useUi()
  const [rows, setRows] = useState(null)
  const [cats, setCats] = useState([])
  const [edit, setEdit] = useState(null)

  const load = () => supabase.from('products').select('*').order('sort').order('id').then(({ data }) => setRows(data || []))
  useEffect(() => { load(); supabase.from('categories').select('*').order('sort').then(({ data }) => setCats(data || [])) }, [])

  const toggle = async (p) => {
    const { error } = await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id)
    if (error) return toast(errMsg(error))
    toast(p.is_active ? '판매를 중지했어요. (사이트에서 숨김)' : '판매를 시작했어요.'); load()
  }
  const del = async (p) => {
    if (!confirm(`'${p.name}' 상품을 삭제할까요?\n주문 기록이 있는 상품은 삭제 대신 '숨김'을 권장해요.`)) return
    const { error } = await supabase.from('products').delete().eq('id', p.id)
    if (error) return toast(/foreign key/i.test(error.message) ? '주문 · 장바구니에 쓰인 상품이라 삭제할 수 없어요. 숨김으로 바꿔 주세요.' : errMsg(error))
    toast('삭제했어요.'); load()
  }
  const catName = (s) => cats.find((c) => c.slug === s)?.name || s

  return (
    <>
      <div className="ahead"><div><h1>상품</h1><p className="muted">가격 · 이미지 · 노출 순서를 바꾸고 새 상품을 등록해요.</p></div>
        <button className="abtn primary" onClick={() => setEdit({ ...BLANK, sort: (rows?.length || 0) * 10 + 10 })}>+ 상품 등록</button></div>
      {rows === null ? <div className="skeleton" style={{ height: 200 }} /> : rows.length === 0 ? <Empty /> : (
        <div className="atable">
          {rows.map((p) => (
            <div key={p.id} className={`arow ${p.is_active ? '' : 'off'}`}>
              <div className="arow-thumb"><img src={productImg(p)} alt="" /></div>
              <div className="arow-main">
                <button className="arow-title" onClick={() => setEdit(p)}>{p.name} {p.badge && <Pill tone="accent">{p.badge}</Pill>}</button>
                <small className="muted">{catName(p.category)} · {won(p.base_price)} / {p.min_qty}개 · 순서 {p.sort}</small>
              </div>
              <div className="arow-act">
                <Pill tone={p.is_active ? 'ok' : 'wait'}>{p.is_active ? '판매 중' : '숨김'}</Pill>
                <button className="abtn sm ghost" onClick={() => toggle(p)}>{p.is_active ? '숨기기' : '보이기'}</button>
                <button className="abtn sm" onClick={() => setEdit(p)}>수정</button>
                <button className="abtn sm danger" onClick={() => del(p)}>삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {edit && <ProductForm p={edit} cats={cats} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load() }} />}
    </>
  )
}

function ProductForm({ p, cats, onClose, onSaved }) {
  const { toast } = useUi()
  const [f, setF] = useState({ ...p, badge: p.badge || '', summary: p.summary || '' })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const save = async (e) => {
    e.preventDefault()
    const slug = (f.slug || '').trim() || `product-${Date.now().toString(36)}`
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return toast('상품 주소(slug)는 영문 소문자, 숫자, 하이픈(-)만 쓸 수 있어요.')
    const row = {
      name: f.name.trim(), slug, category: f.category, summary: f.summary.trim(), base_price: Math.max(0, parseInt(f.base_price) || 0),
      min_qty: Math.max(1, parseInt(f.min_qty) || 1), badge: f.badge || null, image: f.image || 'p-card', rating: Math.min(5, Math.max(0, Number(f.rating) || 0)),
      review_count: Math.max(0, parseInt(f.review_count) || 0), sort: parseInt(f.sort) || 0, is_active: f.is_active,
    }
    setBusy(true)
    const { error } = p.id ? await supabase.from('products').update(row).eq('id', p.id) : await supabase.from('products').insert(row)
    setBusy(false)
    if (error) return toast(errMsg(error))
    toast('저장했어요.'); onSaved()
  }
  const imgVal = f.image && !/^(https?:|\/)/.test(f.image) ? productImg(f) : f.image
  return (
    <Modal title={p.id ? '상품 수정' : '상품 등록'} onClose={onClose} wide>
      <form className="aform" onSubmit={save}>
        <label className="af wide"><span>상품명 *</span><input required maxLength={60} value={f.name} onChange={set('name')} /></label>
        <label className="af"><span>카테고리</span><select value={f.category} onChange={set('category')}>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
        <label className="af"><span>배지</span><select value={f.badge} onChange={set('badge')}><option value="">없음</option><option>BEST</option><option>NEW</option><option>HOT</option></select></label>
        <label className="af wide"><span>한 줄 설명</span><input maxLength={100} value={f.summary} onChange={set('summary')} /></label>
        <label className="af"><span>기본 가격 (원) *</span><input required type="number" min="0" step="100" value={f.base_price} onChange={set('base_price')} /></label>
        <label className="af"><span>최소 수량 (가격 기준)</span><input type="number" min="1" value={f.min_qty} onChange={set('min_qty')} /></label>
        <label className="af"><span>평점</span><input type="number" min="0" max="5" step="0.1" value={f.rating} onChange={set('rating')} /></label>
        <label className="af"><span>리뷰 수</span><input type="number" min="0" value={f.review_count} onChange={set('review_count')} /></label>
        <label className="af"><span>노출 순서 (작을수록 앞)</span><input type="number" value={f.sort} onChange={set('sort')} /></label>
        <label className="af"><span>주소 (slug)</span><input value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} placeholder="예: premium-namecard" /></label>
        <div className="af wide"><span>상품 이미지 (정사각형 권장)</span><ImageInput value={imgVal} onChange={(v) => setF({ ...f, image: v })} folder="products" /></div>
        <label className="acheck wide"><input type="checkbox" checked={f.is_active} onChange={set('is_active')} /> 사이트에 판매 중으로 표시</label>
        <div className="wide row-btns end"><button type="button" className="abtn ghost" onClick={onClose}>취소</button><button className="abtn primary" disabled={busy}>{busy ? '저장 중…' : '저장'}</button></div>
      </form>
    </Modal>
  )
}
