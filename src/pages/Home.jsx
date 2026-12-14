import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, asset } from '../supabase'
import { Button, SectionHead, useUi } from '../components/ui'
import { PLANS } from '../components/Modals'
import ProductCard from '../components/ProductCard'

const SLIDES = [
  { t: ['생각을 형태로,', '브랜드를 손끝으로.'], d: ['기획부터 디자인, 인쇄와 굿즈 제작, 배송까지.', '전담 디자이너와 품질 매니저가 처음부터 끝까지 함께합니다.'] },
  { t: ['첫 주문이라면,', '10% 할인부터.'], d: ['회원가입 후 첫 주문 시 상품 금액의 10%를 자동으로 할인해 드려요.', '5만원 이상 주문은 무료배송입니다.'] },
  { t: ['오후 2시 전 결제,', '오늘 바로 출고.'], d: ['평일 오후 2시 이전 결제 건은 당일 출고됩니다.', '자체 공장에서 3단계 품질 검수를 거쳐요.'] },
  { t: ['기업 · 단체 주문은', '전담 매니저와 함께.'], d: ['세금계산서 발행 · 후불 결제 · 분할 배송 · 샘플 제작까지', '맞춤 견적으로 도와드려요.'] },
]

const CATS = [
  ['명함', 'namecard'], ['스티커', 'sticker'], ['카드·엽서', 'card'], ['포스터', 'poster'], ['전단·리플렛', 'poster'],
  ['패키지', 'package'], ['티셔츠·에코백', 'apparel'], ['현수막·배너', 'sign'], ['디자인 의뢰', null],
]
const TABS = [['전체', null], ['명함', ['namecard']], ['스티커', ['sticker']], ['카드·엽서', ['card']], ['굿즈', ['goods', 'apparel', 'package']]]
const STEPS = [
  ['상담 · 견적', '원하는 제품과 수량, 예산을 알려주시면 1시간 내 맞춤 견적을 드려요.'],
  ['디자인 작업', '전담 디자이너가 브랜드 톤에 맞춰 시안을 제작합니다.'],
  ['시안 확인 · 수정', '온라인 시안 페이지에서 바로 코멘트하고 2회까지 무료 수정.'],
  ['인쇄 · 제작', '자체 공장에서 색상 교정 후 3단계 품질 검수를 거쳐요.'],
  ['포장 · 배송', '안전 포장 후 평균 3일 내 출고, 5만원 이상 무료배송.'],
]
const WORKS = [['work-cafe', '카페 브랜딩', '로고 · 컵홀더 · 스티커'], ['work-kit', '스타트업 굿즈 키트', '에코백 · 머그 · 노트'], ['work-cosmetic', '코스메틱 패키지', '단상자 · 리플렛']]
const STATS = [['1,240,000+', '누적 제작 건수'], ['78%', '재주문율'], ['4.9 / 5.0', '평균 고객 평점'], ['3,800+', '기업 · 기관 고객']]
const GUARANTEES = [
  ['100% 재제작 보장', '인쇄 불량 시 무상 재제작 또는 전액 환불'],
  ['당일 출고 시스템', '평일 오후 2시 이전 결제 시 당일 출고'],
  ['실물 색상 교정', '캘리브레이션 모니터 · 교정쇄 서비스'],
  ['전담 매니저 배정', '기업 · 대량 주문은 1:1 매니저가 관리'],
]
const BRANDS = [['NORDIC', 'b-black'], ['maison.', 'b-bold'], ['KOBO', 'b-black'], ['Lumière', 'b-serif'], ['HANA LAB', 'b-black'], ['studio/8', 'b-bold']]

export default function Home() {
  const { open } = useUi()
  const [slide, setSlide] = useState(0)
  const [products, setProducts] = useState([])
  const [tab, setTab] = useState(0)
  const [reviews, setReviews] = useState([])
  const [notices, setNotices] = useState([])
  const [loadErr, setLoadErr] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    const id = loc.state?.scroll
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50)
  }, [loc])

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('*').order('sort'),
      supabase.from('reviews').select('*').eq('is_featured', true).order('id').limit(3),
      supabase.from('notices').select('*').order('published_at', { ascending: false }).limit(4),
    ]).then(([p, r, n]) => {
      if (p.error) setLoadErr(true)
      setProducts(p.data || []); setReviews(r.data || []); setNotices(n.data || [])
    })
  }, [])

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000)
    return () => clearInterval(id)
  }, [slide])

  const cats = TABS[tab][1]
  const shown = products.filter((p) => !cats || cats.includes(p.category)).slice(0, 8)
  const s = SLIDES[slide]
  const md = (d) => { const x = new Date(d + 'T00:00:00'); return `${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getDate()).padStart(2, '0')}` }

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <p className="eyebrow line">DESIGN · PRINT · GOODS</p>
            <h1 key={slide} className="fade">{s.t[0]}<br />{s.t[1]}</h1>
            <p className="hero-desc">{s.d[0]}<br />{s.d[1]}</p>
            <div className="row-btns">
              <Button onClick={() => open('design', {})}>디자인 의뢰하기</Button>
              <Link to="/products" className="btn btn-outline"><span>인쇄 상품 보기</span></Link>
            </div>
            <div className="hero-stats">
              <div><b>4.9</b><span>고객 만족도</span></div>
              <div><b>120만+</b><span>누적 제작 건수</span></div>
              <div><b>3일</b><span>평균 출고</span></div>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hv-bg" />
            <div className="hv-poster"><p>MAKE<br />IT<br />REAL.</p><img src={asset('hero-ellipse.svg')} alt="" /></div>
            <div className="hv-card"><b>PRINT WINGS</b><p>Brand Designer<br />hello@printwings.kr</p><img src={asset('hero-dot.svg')} alt="" /></div>
            <div className="hv-cream"><p>Hello,<br />World.</p></div>
            <div className="hv-sticker"><img src={asset('hero-sticker.svg')} alt="" /><p>NEW<br />GOODS</p></div>
          </div>
        </div>
        <div className="wrap slider-ind">
          <b>{String(slide + 1).padStart(2, '0')}</b>
          <span className="bar"><i style={{ width: `${((slide + 1) / SLIDES.length) * 100}%` }} /></span>
          <span>{String(SLIDES.length).padStart(2, '0')}</span>
          <button onClick={() => setSlide((slide + SLIDES.length - 1) % SLIDES.length)} aria-label="이전 슬라이드"><img src={asset('i-prev.svg')} alt="" /></button>
          <button onClick={() => setSlide((slide + 1) % SLIDES.length)} aria-label="다음 슬라이드"><img src={asset('i-next.svg')} alt="" /></button>
        </div>
      </section>

      {/* CATEGORY SHORTCUTS */}
      <section className="cats wrap">
        {CATS.map(([name, slug], i) => {
          const inner = <><span className={`cat-ic ${slug ? '' : 'accent'}`}><img src={asset(`cat-${i + 1}.svg`)} alt="" width="32" height="32" /></span><span>{name}</span></>
          return slug ? <Link key={name} to={`/products/${slug}`} className="cat">{inner}</Link>
            : <button key={name} className="cat" onClick={() => open('design', {})}>{inner}</button>
        })}
      </section>

      {/* BEST */}
      <section className="sec best wrap">
        <SectionHead eyebrow="BEST SELLER" title="지금 가장 많이 만드는 제품" desc="실제 주문 데이터를 기반으로 매주 업데이트됩니다.">
          <div className="chips" role="tablist">
            {TABS.map(([n], i) => <button key={n} role="tab" aria-selected={tab === i} className={tab === i ? 'on' : ''} onClick={() => setTab(i)}>{n}</button>)}
          </div>
        </SectionHead>
        {loadErr && <p className="notice-err">상품을 불러오지 못했어요. 잠시 후 새로고침 해주세요.</p>}
        <div className="pgrid">
          {products.length === 0 && !loadErr ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="pcard skeleton" />)
            : shown.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="center"><Link to="/products" className="btn btn-outline"><span>전체 상품 보기</span><img src={asset('arrow-dark.svg')} alt="" width="16" height="16" /></Link></div>
      </section>

      {/* PROCESS */}
      <section className="band beige" id="process">
        <div className="wrap sec">
          <SectionHead eyebrow="HOW IT WORKS" title="의뢰부터 배송까지, 다섯 단계면 충분합니다" desc="진행 상황은 마이페이지와 카카오 알림톡으로 실시간 안내드려요." />
          <ol className="steps">
            {STEPS.map(([t, d], i) => (
              <li key={t} className={i === 1 ? 'dark' : ''}>
                <div className="step-top"><b>{String(i + 1).padStart(2, '0')}</b><img src={asset(`step-${i + 1}.svg`)} alt="" width="26" height="26" /></div>
                <h3>{t}</h3><p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DESIGN REQUEST */}
      <section className="band ink">
        <div className="wrap sec">
          <SectionHead dark eyebrow="DESIGN SERVICE" title={<>브랜드를 아는 디자이너가<br />처음부터 함께 만듭니다</>}
            desc="로고 · 브랜드 아이덴티티 · 패키지 · 굿즈 디자인까지. 지금까지 4,200개 브랜드와 작업했어요.">
            <Button onClick={() => open('design', {})}>1:1 디자인 의뢰하기</Button>
          </SectionHead>
          <div className="works">
            {WORKS.map(([img, t, d]) => (
              <figure key={t}><img src={asset(`${img}.webp`)} alt={t} loading="lazy" /><figcaption><b>{t}</b><span>{d}</span></figcaption></figure>
            ))}
          </div>
          <div className="plans">
            {PLANS.map((p) => (
              <button key={p.id} onClick={() => open('design', { plan: p.id })}>
                <span><b>{p.name}</b><small>{p.desc}</small></span><em>{p.price}</em>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="wrap sec trust">
        <SectionHead eyebrow="WHY PRINT WINGS" title="숫자로 증명하는 품질과 신뢰" />
        <div className="stats">{STATS.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
        <div className="guar">
          {GUARANTEES.map(([t, d], i) => (
            <div key={t}><span className="g-ic"><img src={asset(`g-${i + 1}.svg`)} alt="" width="22" height="22" /></span><p><b>{t}</b><small>{d}</small></p></div>
          ))}
        </div>
        <div className="brands"><span>함께한 브랜드</span>{BRANDS.map(([b, c]) => <b key={b} className={c}>{b}</b>)}</div>
      </section>

      {/* REVIEWS + B2B */}
      <section className="band beige">
        <div className="wrap sec">
          <SectionHead eyebrow="REVIEWS" title="고객이 먼저 추천하는 이유" desc="포토 리뷰 52,000건 · 평균 평점 4.9">
            <Link to="/products" className="more">리뷰 전체보기 <img src={asset('i-arrow-right.svg')} alt="" width="16" height="16" /></Link>
          </SectionHead>
          <div className="reviews">
            {reviews.map((r) => (
              <article key={r.id} className="review">
                <p className="stars" aria-label={`별점 ${r.rating}점`}>{'★'.repeat(r.rating)}</p>
                <p className="quote">“{r.body}”</p>
                <div className="who"><img src={asset('avatar.svg')} alt="" width="40" height="40" /><p><b>{r.author_label}</b><small>{r.product_label}</small></p></div>
              </article>
            ))}
          </div>
        </div>
        <div className="wrap b2b-wrap">
          <div className="b2b">
            <div>
              <p className="eyebrow light">FOR BUSINESS</p>
              <h2>기업 · 단체 대량 제작은<br />전담 매니저가 맞춤 견적으로 도와드려요</h2>
              <p className="b2b-sub">세금계산서 발행 · 후불 결제 · 분할 배송 · 샘플 제작 지원</p>
            </div>
            <div className="b2b-btns">
              <Button variant="light" onClick={() => open('quote', { kind: 'bulk' })}>대량 견적 문의하기</Button>
              <Button variant="dark" arrow={false} onClick={() => open('quote', { kind: 'brochure', product: '회사 소개서' })}>회사 소개서 받기</Button>
            </div>
          </div>
        </div>
      </section>

      {/* NOTICE & CS */}
      <section className="wrap sec ncs" id="cs">
        <div>
          <div className="ncs-head"><h3>공지사항</h3><img src={asset('i-plus.svg')} alt="" width="18" height="18" /></div>
          <ul className="nlist">{notices.map((n) => <li key={n.id}><span>{n.title}</span><time>{md(n.published_at)}</time></li>)}</ul>
        </div>
        <div>
          <div className="ncs-head"><h3>이벤트</h3><img src={asset('i-plus.svg')} alt="" width="18" height="18" /></div>
          <ul className="elist">
            <li><img src={asset('p-sticker.webp')} alt="" /><p><b>첫 주문 10% 할인 쿠폰</b><small>~ 12.31</small></p></li>
            <li><img src={asset('p-postcard.webp')} alt="" /><p><b>리뷰 쓰고 적립금 3,000원</b><small>상시</small></p></li>
          </ul>
        </div>
        <div>
          <div className="ncs-head"><h3>고객센터</h3><img src={asset('i-plus.svg')} alt="" width="18" height="18" /></div>
          <p className="cs-tel">010-3127-0284</p>
          <p className="muted cs-hours">평일 09:00 – 18:00 (점심 12:00 – 13:00)<br />토 · 일 · 공휴일 휴무</p>
          <div className="cs-btns">
            <button className="kakao" onClick={() => open('quote', { kind: 'quick' })}>카카오톡 상담</button>
            <Link to="/mypage?tab=inquiry" className="ghost">1:1 문의</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
