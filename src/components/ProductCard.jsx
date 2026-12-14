import { productImg, won } from '../supabase'
import { useAuth } from '../auth'
import { useUi } from './ui'
import { useNavigate } from 'react-router-dom'

export default function ProductCard({ p }) {
  const { user, wish, toggleWish } = useAuth()
  const { open, toast } = useUi()
  const nav = useNavigate()
  const liked = wish.has(p.id)

  const onWish = async (e) => {
    e.stopPropagation()
    if (!user) { toast('로그인 후 찜할 수 있어요.'); nav('/login'); return }
    await toggleWish(p.id)
    toast(liked ? '찜 목록에서 뺐어요.' : '찜 목록에 담았어요.')
  }

  return (
    <article className="pcard" onClick={() => open('product', { product: p })} tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && open('product', { product: p })}>
      <div className="pcard-thumb">
        <img src={productImg(p)} alt={p.name} loading="lazy" />
        {p.badge && <span className="badge">{p.badge}</span>}
        <button className={`wish ${liked ? 'on' : ''}`} onClick={onWish} aria-label={liked ? '찜 해제' : '찜하기'} aria-pressed={liked}>
          {liked ? '♥' : '♡'}
        </button>
      </div>
      <div className="pcard-info">
        <h3>{p.name}</h3>
        <p className="muted">{p.summary}</p>
        <div className="pcard-price">
          <strong>{won(p.base_price)}~</strong>
          <span>★ {Number(p.rating).toFixed(1)} ({p.review_count.toLocaleString()})</span>
        </div>
      </div>
    </article>
  )
}
