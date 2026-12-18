import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { asset, img, lines } from '../supabase'
import { useAuth } from '../auth'
import { useSettings } from '../settings'
import { useUi } from './ui'
import { MEGA } from '../catalog'

export const NAV = [
  { slug: 'namecard', name: '명함' },
  { slug: 'sticker', name: '스티커·라벨' },
  { slug: 'card', name: '카드·엽서' },
  { slug: 'poster', name: '포스터·전단' },
  { slug: 'envelope', name: '봉투·서식' },
  { slug: 'package', name: '패키지' },
  { slug: 'goods', name: '굿즈' },
  { slug: 'apparel', name: '의류·패브릭' },
  { slug: 'sign', name: '현수막·사인' },
]


export function Logo({ light, onClick }) {
  const { brand } = useSettings().s
  return (
    <Link to="/" className={`logo ${light ? 'light' : ''}`} aria-label={`${brand.name} 홈`} onClick={onClick}>
      {brand.logoImage ? <img className="logo-img" src={img(brand.logoImage)} alt="" />
        : !light && <span className="logo-mark"><img src={asset('logo-wing.svg')} alt="" /></span>}
      <span className="logo-type"><b>{brand.logoBold}</b>{brand.logoLight && <i>{brand.logoLight}</i>}</span>
    </Link>
  )
}

const SOCIAL = {
  instagram: ['인스타그램', <svg key="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>],
  youtube: ['유튜브', <svg key="y" viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8ZM10 15V9l5.2 3L10 15Z" /></svg>],
  blog: ['블로그', <svg key="b" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6l-2 3-2-3H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3.5 4v7h2.3c1.6 0 2.5-.8 2.5-2 0-.8-.4-1.3-1-1.6.5-.3.8-.8.8-1.4 0-1.2-.9-2-2.4-2H7.5Zm1.6 1.3h.9c.6 0 .9.3.9.8s-.3.8-.9.8h-.9V8.3Zm0 2.8h1c.7 0 1 .3 1 .9s-.3.8-1 .8h-1v-1.7ZM13.5 7v7h1.6V7h-1.6Z" /></svg>],
  facebook: ['페이스북', <svg key="f" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2H8V12h2.6v9.8H14V12h2.7l.4-3.5H14Z" /></svg>],
  x: ['X', <svg key="x" viewBox="0 0 24 24" fill="currentColor"><path d="M17.7 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.7 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11 14.5Z" /></svg>],
  kakao: ['카카오톡 채널', <svg key="k" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.3 4.7 6.6l-1 3.6c-.1.3.3.6.6.4l4.3-2.8c.5.1.9.1 1.4.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3Z" /></svg>],
}

export function SocialLinks({ className = 'sns' }) {
  const { social } = useSettings().s
  const items = Object.keys(SOCIAL).filter((k) => social[k])
  if (!items.length) return null
  return (
    <div className={className}>
      {items.map((k) => (
        <a key={k} href={social[k]} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL[k][0]} title={SOCIAL[k][0]}>{SOCIAL[k][1]}</a>
      ))}
    </div>
  )
}

// 하위 메뉴 한 칸: 이미지 + 이름. 상품이면 해당 상품 옵션 창, 디자인이면 의뢰 창
function SubItem({ it, cat, onGo, small }) {
  const { open } = useUi()
  const nav = useNavigate()
  const go = () => { onGo?.(); it.plan ? open('design', { plan: it.plan }) : nav(`/products/${cat}?item=${it.slug}`) }
  return (
    <button className={`sub-item ${small ? 'sm' : ''}`} onClick={go}>
      <span className="sub-thumb"><img src={asset(it.img)} alt="" loading="lazy" width="300" height="300" /></span>
      <span className="sub-name">{it.name}</span>
    </button>
  )
}

export function Header() {
  const { user, profile, cartCount, signOut } = useAuth()
  const { s: st } = useSettings()
  const { open, toast } = useUi()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [mega, setMega] = useState(false)
  const [megaCat, setMegaCat] = useState(0)
  const [openCat, setOpenCat] = useState(null)
  const [drawer, setDrawer] = useState(false)

  const search = (e) => {
    e.preventDefault()
    nav(`/products?q=${encodeURIComponent(q.trim())}`)
  }
  const logout = async () => { await signOut(); toast('로그아웃되었어요.'); nav('/') }

  return (
    <header className="site-header">
      <div className="utility">
        <div className="wrap utility-in">
          <p><img src={asset('dot.svg')} alt="" width="6" height="6" /> {st.announce}</p>
          <nav>
            {user ? (
              <>
                {profile?.is_admin && <Link to="/admin" className="admin-link">관리자</Link>}
                <span className="hello">{profile?.name || user.email}님</span>
                <button onClick={logout}>로그아웃</button>
              </>
            ) : (
              <>
                <Link to="/login">로그인</Link>
                <Link to="/signup">회원가입</Link>
              </>
            )}
            <Link to="/mypage?tab=orders">주문·배송조회</Link>
            <Link to="/news">소식</Link>
            <button onClick={() => open('quote', { kind: 'bulk' })}>기업 단체주문</button>
            <Link to="/" state={{ scroll: 'cs' }}>고객센터</Link>
          </nav>
        </div>
      </div>

      <div className="wrap header-main">
        <button className="icon-btn only-mobile" onClick={() => setDrawer(true)} aria-label="메뉴 열기">
          <img src={asset('i-menu.svg')} alt="" width="22" height="22" />
        </button>
        <Logo />
        <form className="search" onSubmit={search} role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="명함, 스티커, 굿즈… 무엇을 만들고 싶으세요?" aria-label="상품 검색" />
          <button aria-label="검색"><img src={asset('i-search.svg')} alt="" width="20" height="20" /></button>
        </form>
        <div className="header-actions">
          <Link to={user ? '/mypage' : '/login'} className="hact"><img src={asset('i-user.svg')} alt="" /><span>마이페이지</span></Link>
          <Link to={user ? '/mypage?tab=wish' : '/login'} className="hact hide-sm"><img src={asset('i-heart.svg')} alt="" /><span>찜</span></Link>
          <Link to="/cart" className="hact"><img src={asset('i-cart.svg')} alt="" /><span>장바구니</span>{cartCount > 0 && <em className="count">{cartCount}</em>}</Link>
          <button className="btn btn-dark btn-sm hide-sm" onClick={() => open('quote', { kind: 'quick' })}><span>빠른 견적</span></button>
        </div>
      </div>

      <nav className="gnb" onMouseLeave={() => setMega(false)}>
        <div className="wrap gnb-in">
          <div className="gnb-left">
            <button className="gnb-all" onMouseEnter={() => setMega(true)} onClick={() => setMega((v) => !v)} aria-expanded={mega}>
              <img src={asset('i-menu.svg')} alt="" width="20" height="20" /> 전체 카테고리
            </button>
            {NAV.map((n) => (
              <NavLink key={n.slug} to={`/products/${n.slug}`} className="gnb-link">{n.name}</NavLink>
            ))}
            <NavLink to="/news" className="gnb-link">소식</NavLink>
          </div>
          <button className="gnb-design" aria-label="디자인 의뢰" title="디자인 의뢰" onClick={() => open('design', {})}>
            <img src={asset('i-pen.svg')} alt="" width="18" height="18" /> <span className="gnb-design-t">디자인 의뢰</span>
          </button>
        </div>
        {mega && (
          <div className="mega">
            <div className="wrap mega-in">
              <ul className="mega-cats" role="list">
                {MEGA.map((m, i) => (
                  <li key={m.title}>
                    <button className={`${megaCat === i ? 'on' : ''} ${m.cat ? '' : 'accent'}`} onMouseEnter={() => setMegaCat(i)} onFocus={() => setMegaCat(i)}
                      onClick={() => { setMega(false); m.cat ? nav(`/products/${m.cat}`) : open('design', {}) }}>{m.title}<span aria-hidden="true">›</span></button>
                  </li>
                ))}
              </ul>
              <div className="mega-panel" key={megaCat}>
                <div className="mega-panel-head">
                  <div><b>{MEGA[megaCat].title}</b><span>{MEGA[megaCat].desc}</span></div>
                  {MEGA[megaCat].cat && <Link to={`/products/${MEGA[megaCat].cat}`} onClick={() => setMega(false)}>전체 보기 →</Link>}
                </div>
                <div className="mega-grid">
                  {MEGA[megaCat].items.map((it) => <SubItem key={it.name} it={it} cat={MEGA[megaCat].cat} onGo={() => setMega(false)} />)}
                </div>
                <div className="mega-promo">
                  <Link to="/" state={{ scroll: 'process' }} onClick={() => setMega(false)}>처음이라면? 파일 제작 가이드 →</Link>
                  <button onClick={() => { setMega(false); open('quote', { kind: 'quick', product: '샘플 키트' }) }}>샘플 키트 신청 (무료 배송) →</button>
                  <button onClick={() => { setMega(false); open('quote', { kind: 'bulk' }) }}>기업 단체 대량주문 견적 →</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {drawer && (
        <div className="drawer-bg" onClick={() => setDrawer(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head"><Logo onClick={() => setDrawer(false)} /><button className="icon-btn" onClick={() => setDrawer(false)} aria-label="닫기">✕</button></div>
            <div className="drawer-auth">
              {user ? <><span>{profile?.name || user.email}님</span><button onClick={() => { setDrawer(false); logout() }}>로그아웃</button></>
                : <><Link to="/login" onClick={() => setDrawer(false)}>로그인</Link><Link to="/signup" onClick={() => setDrawer(false)}>회원가입</Link></>}
            </div>
            {profile?.is_admin && <Link to="/admin" className="accent" onClick={() => setDrawer(false)}>관리자 대시보드</Link>}
            {MEGA.map((m, i) => (
              <div key={m.title} className="dcat">
                <button className={`dcat-btn ${m.cat ? '' : 'accent'}`} aria-expanded={openCat === i} onClick={() => setOpenCat(openCat === i ? null : i)}>
                  <span>{m.title}</span><i aria-hidden="true">{openCat === i ? '−' : '+'}</i>
                </button>
                {openCat === i && (
                  <div className="dcat-grid">
                    {m.items.map((it) => <SubItem key={it.name} it={it} cat={m.cat} small onGo={() => setDrawer(false)} />)}
                    {m.cat && <Link className="dcat-all" to={`/products/${m.cat}`} onClick={() => setDrawer(false)}>{m.title} 전체 보기 →</Link>}
                  </div>
                )}
              </div>
            ))}
            <Link to="/news" onClick={() => setDrawer(false)}>소식 · 블로그</Link>
            <button onClick={() => { setDrawer(false); open('quote', { kind: 'bulk' }) }}>기업 단체주문</button>
          </aside>
        </div>
      )}
    </header>
  )
}

// 입금 계좌 안내 (전화번호 근처에 표시)
export function BankInfo({ cs, light }) {
  const { toast } = useUi()
  const copy = async () => {
    try { await navigator.clipboard.writeText(cs.bankAccount); toast('계좌번호를 복사했어요.') } catch { toast(cs.bankAccount) }
  }
  return (
    <div className={`bank-info ${light ? 'light' : ''}`}>
      <span className="bank-label">입금 계좌</span>
      <p><b>{cs.bankName} <em className="nw">{cs.bankAccount}</em></b><span>예금주 {cs.bankHolder}</span></p>
      <button type="button" onClick={copy}>복사</button>
    </div>
  )
}

const FI = {
  phone: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></svg>,
  chat: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 4h16v12H9l-5 4V4Z" /></svg>,
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
  kakao: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.3 4.7 6.6l-1 3.6c-.1.3.3.6.6.4l4.3-2.8c.5.1.9.1 1.4.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3Z" /><text x="12" y="13.2" textAnchor="middle" fontSize="5.6" fontWeight="800" style={{ fill: 'var(--accent)' }} fontFamily="sans-serif">TALK</text></svg>,
}

// 오른쪽 고정 상담 메뉴 (관리자 화면에서는 숨김)
export function FloatingMenu() {
  const { s: st } = useSettings()
  const { open } = useUi()
  const { user } = useAuth()
  const nav = useNavigate()
  const tel = (n) => `tel:${String(n || '').replace(/[^0-9+]/g, '')}`
  const kakao = st.social.kakao
  const chat = () => (kakao ? window.open(kakao, '_blank', 'noopener') : nav(user ? '/mypage?tab=inquiry' : '/login'))
  const items = [
    { key: 'phone', label: '전화상담', href: tel(st.cs.phone), title: `전화상담 ${st.cs.phone}` },
    { key: 'chat', label: '바로채팅', onClick: chat, title: kakao ? '카카오톡으로 바로 채팅' : '1:1 문의 남기기' },
    { key: 'mail', label: '견적문의', onClick: () => open('quote', { kind: 'quick' }), title: `견적문의 ${st.cs.quotePhone || st.cs.phone}` },
    { key: 'kakao', label: '카톡문의', onClick: () => (kakao ? window.open(kakao, '_blank', 'noopener') : open('quote', { kind: 'quick' })), title: '카카오톡 문의' },
  ]
  return (
    <nav className="fab" aria-label="빠른 상담">
      {items.map((it) => it.href
        ? <a key={it.key} className={`fab-btn fab-${it.key}`} href={it.href} title={it.title}><i aria-hidden="true">{FI[it.key]}</i><span>{it.label}</span></a>
        : <button key={it.key} type="button" className={`fab-btn fab-${it.key}`} onClick={it.onClick} title={it.title}><i aria-hidden="true">{FI[it.key]}</i><span>{it.label}</span></button>)}
    </nav>
  )
}

export function Footer() {
  const { open } = useUi()
  const { s: st } = useSettings()
  const cols = [
    ['제품', NAV.slice(0, 7).filter((n) => n.slug !== 'envelope').map((n) => [n.name, `/products/${n.slug}`])],
    ['서비스', [['디자인 의뢰', 'design'], ['템플릿', '/products'], ['기업 단체주문', 'bulk'], ['샘플 신청', 'sample']]],
    ['고객지원', [['공지사항', '/news?c=notice'], ['소식 · 블로그', '/news'], ['1:1 문의', '/mypage?tab=inquiry'], ['파일 제작 가이드', '#process']]],
    ['회사', [['회사 소개', 'brochure'], ['제휴 문의', 'bulk'], ['채용', '#'], ['이용약관', '#'], ['개인정보처리방침', '#']]],
  ]
  const act = (to) => {
    if (to === 'design') return open('design', {})
    if (to === 'bulk') return open('quote', { kind: 'bulk' })
    if (to === 'sample') return open('quote', { kind: 'quick', product: '샘플 키트' })
    if (to === 'brochure') return open('quote', { kind: 'brochure', product: '회사 소개서' })
  }
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <Logo light />
            <p className="footer-copy">{lines(st.brand.footerCopy)}</p>
            <div className="footer-cs">
              <p><span>고객센터</span><a href={`tel:${st.cs.phone.replace(/[^0-9+]/g, '')}`}>{st.cs.phone}</a></p>
              {st.cs.quotePhone && <p><span>견적문의</span><a href={`tel:${st.cs.quotePhone.replace(/[^0-9+]/g, '')}`}>{st.cs.quotePhone}</a></p>}
              {st.cs.bankAccount && <BankInfo cs={st.cs} light />}
            </div>
          </div>
          <div className="footer-cols">
            {cols.map(([t, items]) => (
              <div key={t}>
                <h4>{t}</h4>
                {items.map(([label, to]) => to.startsWith('/') ? <Link key={label} to={to}>{label}</Link>
                  : to.startsWith('#') ? <Link key={label} to="/" state={{ scroll: to.slice(1) || 'top' }} className={label === '개인정보처리방침' ? 'strong' : ''}>{label}</Link>
                  : <button key={label} onClick={() => act(to)}>{label}</button>)}
              </div>
            ))}
          </div>
        </div>
        <hr />
        <div className="footer-bottom">
          <p>{lines(st.footer.company)}</p>
          <SocialLinks />
        </div>
      </div>
    </footer>
  )
}
