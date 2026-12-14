import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { asset } from '../supabase'
import { useAuth } from '../auth'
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

export function Logo({ light }) {
  return (
    <Link to="/" className={`logo ${light ? 'light' : ''}`} aria-label="PRINT WINGS 홈">
      {!light && <span className="logo-mark"><img src={asset('logo-wing.svg')} alt="" /></span>}
      <span className="logo-type"><b>PRINT</b><i>WINGS</i></span>
    </Link>
  )
}

export function Header() {
  const { user, profile, cartCount, signOut } = useAuth()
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
          <p><img src={asset('dot.svg')} alt="" width="6" height="6" /> 첫 주문 10% 할인 · 5만원 이상 무료배송 · 평일 오후 2시 이전 주문 당일 출고</p>
          <nav>
            {user ? (
              <>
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
            <div className="drawer-head"><Logo /><button className="icon-btn" onClick={() => setDrawer(false)} aria-label="닫기">✕</button></div>
            <div className="drawer-auth">
              {user ? <><span>{profile?.name || user.email}님</span><button onClick={() => { setDrawer(false); logout() }}>로그아웃</button></>
                : <><Link to="/login" onClick={() => setDrawer(false)}>로그인</Link><Link to="/signup" onClick={() => setDrawer(false)}>회원가입</Link></>}
            </div>
            {NAV.map((n) => <Link key={n.slug} to={`/products/${n.slug}`} onClick={() => setDrawer(false)}>{n.name}</Link>)}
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
  const cols = [
    ['제품', NAV.slice(0, 7).filter((n) => n.slug !== 'envelope').map((n) => [n.name, `/products/${n.slug}`])],
    ['서비스', [['디자인 의뢰', 'design'], ['템플릿', '/products'], ['기업 단체주문', 'bulk'], ['샘플 신청', 'sample']]],
    ['고객지원', [['공지사항', '#cs'], ['자주 묻는 질문', '#cs'], ['1:1 문의', '/mypage?tab=inquiry'], ['파일 제작 가이드', '#process']]],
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
            <p className="footer-copy">디자인부터 인쇄, 굿즈 제작까지<br />브랜드의 모든 접점을 만듭니다.</p>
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
          <p>프린트윙스 | 대표 이태호 | 사업자등록번호 105-03-60662 | 통신판매업신고 제2021-서울종로-1066호<br />
            서울특별시 종로구 자하문로 276 부원빌딩 4층 | brandwingslee@gmail.com | © 2026 PRINT WINGS. All rights reserved.</p>
          <div className="sns">
            {[1, 2, 3].map((i) => <span key={i}><img src={asset(`sns-${i}.svg`)} alt="" width="18" height="18" /></span>)}
          </div>
        </div>
      </div>
    </footer>
  )
}
