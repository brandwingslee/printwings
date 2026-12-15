import { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { supabase } from '../supabase'
import ProductCard from '../components/ProductCard'
import { NAV } from '../components/Layout'
import { useUi } from '../components/ui'

export default function Products() {
  const { cat } = useParams()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || ''
  const item = sp.get('item') || ''
  const { open } = useUi()
  const [items, setItems] = useState(null)

  useEffect(() => {
    setItems(null)
    let query = supabase.from('products').select('*').eq('is_active', true).order('sort')
    if (cat) query = query.eq('category', cat)
    if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, '')}%,summary.ilike.%${q.replace(/[%,()]/g, '')}%`)
    query.then(({ data }) => setItems(data || []))
  }, [cat, q])

  // 메뉴에서 하위 항목을 고르면 해당 상품을 강조하고 옵션 창을 열어요
  useEffect(() => {
    if (!item || !items) return
    const p = items.find((x) => x.slug === item)
    if (!p) return
    document.getElementById(`p-${item}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const t = setTimeout(() => { open('product', { product: p }); setSp((v) => { const n = new URLSearchParams(v); n.delete('item'); return n }, { replace: true }) }, 350)
    return () => clearTimeout(t)
  }, [item, items]) // eslint-disable-line react-hooks/exhaustive-deps

  const title = q ? `“${q}” 검색 결과` : cat ? NAV.find((n) => n.slug === cat)?.name || '상품' : '전체 상품'

  return (
    <main className="wrap sec">
      <div className="section-head"><div><p className="eyebrow">PRODUCTS</p><h2>{title}</h2></div></div>
      <div className="chips wrap-chips">
        <Link to="/products" className={!cat && !q ? 'on' : ''}>전체</Link>
        {NAV.map((n) => <Link key={n.slug} to={`/products/${n.slug}`} className={cat === n.slug ? 'on' : ''}>{n.name}</Link>)}
      </div>
      {items === null ? <div className="pgrid">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="pcard skeleton" />)}</div>
        : items.length ? <div className="pgrid">{items.map((p) => <div key={p.id} id={`p-${p.slug}`} className={item === p.slug ? 'hl' : ''}><ProductCard p={p} /></div>)}</div>
        : (
          <div className="empty">
            <p>준비 중인 카테고리예요.</p>
            <p className="muted">원하는 사양을 알려주시면 맞춤 견적을 드릴게요.</p>
            <button className="btn btn-primary" onClick={() => open('quote', { kind: 'quick', product: title })}><span>빠른 견적 요청</span></button>
          </div>
        )}
    </main>
  )
}
