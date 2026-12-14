import { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { supabase } from '../supabase'
import ProductCard from '../components/ProductCard'
import { NAV } from '../components/Layout'
import { useUi } from '../components/ui'

export default function Products() {
  const { cat } = useParams()
  const [sp] = useSearchParams()
  const q = sp.get('q') || ''
  const { open } = useUi()
  const [items, setItems] = useState(null)

  useEffect(() => {
    setItems(null)
    let query = supabase.from('products').select('*').eq('is_active', true).order('sort')
    if (cat) query = query.eq('category', cat)
    if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, '')}%,summary.ilike.%${q.replace(/[%,()]/g, '')}%`)
    query.then(({ data }) => setItems(data || []))
  }, [cat, q])

  const title = q ? `“${q}” 검색 결과` : cat ? NAV.find((n) => n.slug === cat)?.name || '상품' : '전체 상품'

  return (
    <main className="wrap sec">
      <div className="section-head"><div><p className="eyebrow">PRODUCTS</p><h2>{title}</h2></div></div>
      <div className="chips wrap-chips">
        <Link to="/products" className={!cat && !q ? 'on' : ''}>전체</Link>
        {NAV.map((n) => <Link key={n.slug} to={`/products/${n.slug}`} className={cat === n.slug ? 'on' : ''}>{n.name}</Link>)}
      </div>
      {items === null ? <div className="pgrid">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="pcard skeleton" />)}</div>
        : items.length ? <div className="pgrid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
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
