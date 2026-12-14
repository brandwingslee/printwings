import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { asset, img, lines } from '../supabase'
import { useAuth } from '../auth'
import { useSettings } from '../settings'
import { useUi } from './ui'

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

const MEGA = [
  ['명함', 'namecard', ['일반 명함', '고급지 명함', '후가공 명함(박·형압)', '투명 · 메탈 명함', '쿠폰 · 도장 카드']],
  ['스티커·라벨', 'sticker', ['원형 · 사각 스티커', '자유형 도무송', '투명 · 홀로그램', '롤 라벨', '띠지 · 씰링']],
  ['카드·엽서', 'card', ['엽서 · 포토카드', '청첩장 · 초대장', '감사카드', '상품 택', '다이어리 · 캘린더']],
  ['포스터·전단', 'poster', ['포스터', '전단지', '리플렛 · 브로슈어', '책자 · 카탈로그', '메뉴판']],
  ['봉투·서식', 'envelope', ['대봉투 · 소봉투', '레터헤드', 'NCR 서식', '영수증 · 계약서']],
  ['패키지', 'package', ['단상자', '쇼핑백', '박스 · 택배박스', '파우치 · 포장지']],
  ['굿즈', 'goods', ['머그 · 텀블러', '키링 · 뱃지', '노트 · 문구', '폰케이스 · 그립톡', '달력 · 기업 기념품']],
  ['의류·패브릭', 'apparel', ['티셔츠 · 맨투맨', '에코백', '앞치마 · 유니폼', '손수건 · 쿠션']],
  ['현수막·사인', 'sign', ['현수막', 'X배너 · 롤업배너', '실사출력 · 시트지', 'POP · 아크릴 사인']],
  ['디자인 의뢰', null, ['로고 · BI/CI', '인쇄물 디자인', '패키지 디자인', '굿즈 디자인', '상세페이지 디자인']],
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

export function Header() {
  const { user, profile, cartCount, signOut } = useAuth()
  const { s: st } = useSettings()
  const { open, toast } = useUi()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [mega, setMega] = useState(false)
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
            {NAV.filter((n) => n.slug !== 'goods').map((n) => (
              <NavLink key={n.slug} to={`/products/${n.slug}`} className="gnb-link">{n.name}</NavLink>
            ))}
            <NavLink to="/news" className="gnb-link">소식</NavLink>
          </div>
          <button className="gnb-design" onClick={() => open('design', {})}>
            <img src={asset('i-pen.svg')} alt="" width="18" height="18" /> 디자인 의뢰
          </button>
        </div>
        {mega && (
          <div className="mega">
            <div className="wrap">
              <div className="mega-cols">
                {MEGA.map(([title, slug, items]) => (
                  <div key={title} className="mega-col">
                    {slug ? <Link to={`/products/${slug}`} onClick={() => setMega(false)} className="mega-title">{title}</Link>
                      : <button onClick={() => { setMega(false); open('design', {}) }} className="mega-title accent">{title}</button>}
                    {items.map((it) => (
                      slug ? <Link key={it} to={`/products/${slug}`} onClick={() => setMega(false)}>{it}</Link>
                        : <button key={it} onClick={() => { setMega(false); open('design', {}) }}>{it}</button>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mega-promo">
                <Link to="/" state={{ scroll: 'process' }} onClick={() => setMega(false)}>처음이라면? 파일 제작 가이드 →</Link>
                <button onClick={() => { setMega(false); open('quote', { kind: 'quick', product: '샘플 키트' }) }}>샘플 키트 신청 (무료 배송) →</button>
                <button onClick={() => { setMega(false); open('quote', { kind: 'bulk' }) }}>기업 단체 대량주문 견적 →</button>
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
            {NAV.map((n) => <Link key={n.slug} to={`/products/${n.slug}`} onClick={() => setDrawer(false)}>{n.name}</Link>)}
            <Link to="/news" onClick={() => setDrawer(false)}>소식 · 블로그</Link>
            <button className="accent" onClick={() => { setDrawer(false); open('design', {}) }}>디자인 의뢰</button>
            <button onClick={() => { setDrawer(false); open('quote', { kind: 'bulk' }) }}>기업 단체주문</button>
          </aside>
        </div>
      )}
    </header>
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
