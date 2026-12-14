import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { supabase, won } from '../../supabase'
import { useAuth } from '../../auth'
import { POST_CATS, fmtDate } from '../News'
import { ORDER_ST } from '../MyPage'
import { Pill, dt } from './kit'
import { PostList, PostEditor } from './Posts'
import AdminProducts from './Products'
import { Orders, Requests, Inquiries, Reviews, Members } from './Manage'
import SiteEditor from './SiteEditor'

const MENU = [
  ['', '대시보드', '◎'],
  ['posts', '게시글', '✎'],
  ['site', '사이트 편집', '◐'],
  ['products', '상품', '▦'],
  ['orders', '주문', '₩'],
  ['requests', '견적 · 의뢰', '✉'],
  ['inquiries', '1:1 문의', '?'],
  ['reviews', '리뷰', '★'],
  ['members', '회원', '☺'],
]

export default function Admin() {
  const { user, profile, ready } = useAuth()
  useEffect(() => { document.title = '관리자 | PRINT WINGS' }, [])
  if (!ready || (user && !profile)) return <main className="wrap sec"><div className="skeleton" style={{ height: 300, borderRadius: 16 }} /></main>
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />
  if (!profile?.is_admin) return (
    <main className="wrap sec empty-page">
      <h1>관리자만 볼 수 있는 페이지예요</h1>
      <p className="muted">관리자 권한이 있는 계정으로 로그인해 주세요.</p>
      <Link to="/" className="btn btn-outline"><span>홈으로</span></Link>
    </main>
  )
  return (
    <div className="admin">
      <aside className="aside">
        <p className="aside-title">관리자</p>
        <nav>
          {MENU.map(([to, label, ic]) => (
            <NavLink key={to} to={`/admin${to ? '/' + to : ''}`} end={!to}><i aria-hidden="true">{ic}</i>{label}</NavLink>
          ))}
        </nav>
        <Link to="/" className="aside-site">사이트 보기 ↗</Link>
      </aside>
      <section className="amain">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="posts" element={<PostList />} />
          <Route path="posts/new" element={<PostEditor />} />
          <Route path="posts/:id" element={<PostEditor />} />
          <Route path="site" element={<SiteEditor />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<Orders />} />
          <Route path="requests" element={<Requests />} />
          <Route path="inquiries" element={<Inquiries />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="members" element={<Members />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </section>
    </div>
  )
}

function Dashboard() {
  const [d, setD] = useState(null)
  useEffect(() => {
    const c = (t, f) => { let q = supabase.from(t).select('id', { count: 'exact', head: true }); if (f) q = f(q); return q.then((r) => r.count || 0) }
    Promise.all([
      c('orders'), c('orders', (q) => q.eq('status', 'pending')),
      c('quote_requests', (q) => q.eq('status', 'received')), c('design_requests', (q) => q.eq('status', 'received')),
      c('inquiries', (q) => q.eq('status', 'waiting')), c('posts'), c('posts', (q) => q.eq('status', 'draft')),
      supabase.rpc('admin_list_members').then((r) => r.data || []),
      supabase.from('orders').select('id,order_no,recipient,total_amount,status,created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('posts').select('id,title,category,status,published_at,view_count').order('updated_at', { ascending: false }).limit(5),
      supabase.from('orders').select('total_amount,status'),
    ]).then(([orders, pending, quotes, designs, inq, posts, drafts, members, recent, recentPosts, all]) => {
      const sales = (all.data || []).filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.total_amount, 0)
      setD({ orders, pending, quotes, designs, inq, posts, drafts, members: members.length, recent: recent.data || [], recentPosts: recentPosts.data || [], sales })
    })
  }, [])
  if (!d) return <div className="skeleton" style={{ height: 300, borderRadius: 16 }} />
  const cards = [
    ['총 매출 (취소 제외)', won(d.sales), '/admin/orders'],
    ['전체 주문', `${d.orders}건`, '/admin/orders', d.pending ? `입금 대기 ${d.pending}` : ''],
    ['새 견적 · 의뢰', `${d.quotes + d.designs}건`, '/admin/requests'],
    ['답변 대기 문의', `${d.inq}건`, '/admin/inquiries'],
    ['게시글', `${d.posts}개`, '/admin/posts', d.drafts ? `임시저장 ${d.drafts}` : ''],
    ['회원', `${d.members}명`, '/admin/members'],
  ]
  return (
    <>
      <div className="ahead"><div><h1>대시보드</h1><p className="muted">사이트 현황을 한눈에 확인하세요.</p></div>
        <div className="row-btns"><Link to="/admin/posts/new" className="abtn primary">+ 새 글 쓰기</Link><Link to="/admin/site" className="abtn">사이트 편집</Link></div></div>
      <div className="kpis">
        {cards.map(([l, v, to, sub]) => <Link key={l} to={to} className="kpi"><span>{l}</span><b>{v}</b>{sub && <em>{sub}</em>}</Link>)}
      </div>
      <div className="agrid2">
        <div className="acard">
          <div className="acard-head"><h2>최근 주문</h2><Link to="/admin/orders">전체 →</Link></div>
          {d.recent.length === 0 ? <p className="aempty">아직 주문이 없어요.</p> : (
            <ul className="alist">{d.recent.map((o) => <li key={o.id}><span><b>{o.order_no}</b><small>{o.recipient} · {dt(o.created_at)}</small></span><span><Pill tone={o.status}>{ORDER_ST[o.status]}</Pill> {won(o.total_amount)}</span></li>)}</ul>
          )}
        </div>
        <div className="acard">
          <div className="acard-head"><h2>최근 수정한 글</h2><Link to="/admin/posts">전체 →</Link></div>
          <ul className="alist">{d.recentPosts.map((p) => <li key={p.id}><Link to={`/admin/posts/${p.id}`}><b>{p.title}</b><small>{POST_CATS[p.category]} · {p.status === 'published' ? fmtDate(p.published_at) : '임시저장'} · 조회 {p.view_count}</small></Link></li>)}</ul>
        </div>
      </div>
      <div className="acard tips">
        <h2>빠른 안내</h2>
        <ul>
          <li><b>글 쓰기</b> — 게시글 › 새 글 쓰기. 공지 · 뉴스 · 블로그 · 이벤트로 나눠 올리면 홈 화면과 소식 페이지에 자동으로 보여요.</li>
          <li><b>디자인 바꾸기</b> — 사이트 편집 › 테마에서 색상 · 폰트 · 버튼 모양을 고르면 바로 미리보기가 돼요. 저장해야 방문자에게 반영돼요.</li>
          <li><b>SEO · SNS</b> — 사이트 편집 › SEO / 소셜에서 검색 노출 문구, 공유 이미지, SNS 주소를 넣으세요. 글마다 검색용 제목 · 설명도 따로 넣을 수 있어요.</li>
        </ul>
      </div>
    </>
  )
}
