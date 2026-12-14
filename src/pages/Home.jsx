import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, asset, img, lines } from '../supabase'
import { Button, SectionHead, useUi } from '../components/ui'
import { useSettings, setPageMeta } from '../settings'
import ProductCard from '../components/ProductCard'
import { PostCard } from './News'

const CATS = [
  ['명함', 'namecard'], ['스티커', 'sticker'], ['카드·엽서', 'card'], ['포스터', 'poster'], ['전단·리플렛', 'poster'],
  ['패키지', 'package'], ['티셔츠·에코백', 'apparel'], ['현수막·배너', 'sign'], ['디자인 의뢰', null],
]
const TABS = [['전체', null], ['명함', ['namecard']], ['스티커', ['sticker']], ['카드·엽서', ['card']], ['굿즈', ['goods', 'apparel', 'package']]]
const postsQ = () => supabase.from('posts').select('id,slug,title,excerpt,cover_image,category,is_pinned,published_at,tags')
const head = (x) => ({ eyebrow: x.eyebrow, title: lines(x.title), desc: x.desc })

export default function Home() {
  const { open } = useUi()
  const { s: st, loaded } = useSettings()
  const SLIDES = st.hero.slides.length ? st.hero.slides : [{ title: '', desc: '' }]
  const sec = st.sections
  const [slide, setSlide] = useState(0)
  const [products, setProducts] = useState([])
  const [tab, setTab] = useState(0)
  const [reviews, setReviews] = useState([])
  const [notices, setNotices] = useState([])
  const [events, setEvents] = useState([])
  const [news, setNews] = useState([])
  const [loadErr, setLoadErr] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    const id = loc.state?.scroll
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50)
  }, [loc])

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('*').eq('is_active', true).order('sort'),
      supabase.from('reviews').select('*').eq('is_featured', true).order('id').limit(3),
      postsQ().eq('category', 'notice').order('is_pinned', { ascending: false }).order('published_at', { ascending: false }).limit(4),
      postsQ().eq('category', 'event').order('published_at', { ascending: false }).limit(2),
      postsQ().in('category', ['news', 'blog']).order('is_pinned', { ascending: false }).order('published_at', { ascending: false }).limit(3),
    ]).then(([p, r, n, e, b]) => {
      if (p.error) setLoadErr(true)
      setProducts(p.data || []); setReviews(r.data || []); setNotices(n.data || []); setEvents(e.data || []); setNews(b.data || [])
    })
  }, [])

  useEffect(() => { if (loaded) setPageMeta(st) }, [loaded, st])

  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000)
    return () => clearInterval(id)
  }, [slide])

  const cats = TABS[tab][1]
  const shown = products.filter((p) => !cats || cats.includes(p.category)).slice(0, 8)
  const s = SLIDES[slide % SLIDES.length]
  const md = (d) => { const x = new Date(d); return `${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getDate()).padStart(2, '0')}` }

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <p className="eyebrow line">{st.hero.eyebrow}</p>
            <h1 key={slide} className="fade">{lines(s.title)}</h1>
            <p className="hero-desc">{lines(s.desc)}</p>
            <div className="row-btns">
              <Button onClick={() => open('design', {})}>{st.hero.primaryCta}</Button>
              <Link to="/products" className="btn btn-outline"><span>{st.hero.secondaryCta}</span></Link>
            </div>
            <div className="hero-stats">
              {st.hero.stats.map((x, i) => <div key={i}><b>{x.value}</b><span>{x.label}</span></div>)}
            </div>
          </div>
          {s.image || st.hero.image ? (
            <div className="hero-photo"><img key={slide} className="fade" src={img(s.image || st.hero.image)} alt="" /></div>
          ) : (
          <div className="hero-visual" aria-hidden="true">
            <div className="hv-bg" />
            <div className="hv-poster"><p>MAKE<br />IT<br />REAL.</p><img src={asset('hero-ellipse.svg')} alt="" /></div>
            <div className="hv-card"><b>PRINT WINGS</b><p>Brand Designer<br />hello@printwings.kr</p><img src={asset('hero-dot.svg')} alt="" /></div>
            <div className="hv-cream"><p>Hello,<br />World.</p></div>
            <div className="hv-sticker"><img src={asset('hero-sticker.svg')} alt="" /><p>NEW<br />GOODS</p></div>
          </div>
          )}
        </div>
        <div className="wrap slider-ind">
          <b>{String((slide % SLIDES.length) + 1).padStart(2, '0')}</b>
          <span className="bar"><i style={{ width: `${(((slide % SLIDES.length) + 1) / SLIDES.length) * 100}%` }} /></span>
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
        <SectionHead {...head(sec.best)}>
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
          <SectionHead {...head(sec.process)} />
          <ol className="steps">
            {st.steps.map((x, i) => (
              <li key={i} className={i === 1 ? 'dark' : ''}>
                <div className="step-top"><b>{String(i + 1).padStart(2, '0')}</b><img src={asset(`step-${(i % 5) + 1}.svg`)} alt="" width="26" height="26" /></div>
                <h3>{x.title}</h3><p>{x.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DESIGN REQUEST */}
      <section className="band ink">
        <div className="wrap sec">
          <SectionHead dark {...head(sec.design)}>
            <Button onClick={() => open('design', {})}>1:1 디자인 의뢰하기</Button>
          </SectionHead>
          <div className="works">
            {st.works.map((w, i) => (
              <figure key={i}><img src={img(w.image)} alt={w.title} loading="lazy" /><figcaption><b>{w.title}</b><span>{w.desc}</span></figcaption></figure>
            ))}
          </div>
          <div className="plans">
            {st.plans.map((p) => (
              <button key={p.id} onClick={() => open('design', { plan: p.id })}>
                <span><b>{p.name}</b><small>{p.desc}</small></span><em>{p.price}</em>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="wrap sec trust">
        <SectionHead {...head(sec.trust)} />
        <div className="stats">{st.stats.map((x, i) => <div key={i}><b>{x.value}</b><span>{x.label}</span></div>)}</div>
        <div className="guar">
          {st.guarantees.map((x, i) => (
            <div key={i}><span className="g-ic"><img src={asset(`g-${(i % 4) + 1}.svg`)} alt="" width="22" height="22" /></span><p><b>{x.title}</b><small>{x.desc}</small></p></div>
          ))}
        </div>
        {st.brands.length > 0 && <div className="brands"><span>함께한 브랜드</span>{st.brands.map((b, i) => <b key={i} className={b.style}>{b.name}</b>)}</div>}
      </section>

      {/* REVIEWS + B2B */}
      <section className="band beige">
        <div className="wrap sec">
          <SectionHead {...head(sec.reviews)}>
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
              <p className="eyebrow light">{st.b2b.eyebrow}</p>
              <h2>{lines(st.b2b.title)}</h2>
              <p className="b2b-sub">{st.b2b.sub}</p>
            </div>
            <div className="b2b-btns">
              <Button variant="light" onClick={() => open('quote', { kind: 'bulk' })}>대량 견적 문의하기</Button>
              <Button variant="dark" arrow={false} onClick={() => open('quote', { kind: 'brochure', product: '회사 소개서' })}>회사 소개서 받기</Button>
            </div>
          </div>
        </div>
      </section>

      {/* NEWS */}
      {news.length > 0 && (
        <section className="wrap sec">
          <SectionHead {...head(sec.news)}>
            <Link to="/news" className="more">전체 보기 <img src={asset('i-arrow-right.svg')} alt="" width="16" height="16" /></Link>
          </SectionHead>
          <div className="post-grid">{news.map((p) => <PostCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* NOTICE & CS */}
      <section className="wrap sec ncs" id="cs">
        <div>
          <Link to="/news?c=notice" className="ncs-head"><h3>공지사항</h3><img src={asset('i-plus.svg')} alt="더보기" width="18" height="18" /></Link>
          <ul className="nlist">{notices.map((n) => <li key={n.id}><Link to={`/news/${n.slug}`}>{n.is_pinned && <em className="pin">필독</em>}{n.title}</Link><time>{md(n.published_at)}</time></li>)}</ul>
        </div>
        <div>
          <Link to="/news?c=event" className="ncs-head"><h3>이벤트</h3><img src={asset('i-plus.svg')} alt="더보기" width="18" height="18" /></Link>
          <ul className="elist">
            {events.map((e) => (
              <li key={e.id}><Link to={`/news/${e.slug}`}><img src={img(e.cover_image) || asset('p-sticker.webp')} alt="" /><p><b>{e.title}</b><small>{e.excerpt}</small></p></Link></li>
            ))}
          </ul>
        </div>
        <div>
          <div className="ncs-head"><h3>고객센터</h3></div>
          <a className="cs-tel" href={`tel:${st.cs.phone.replace(/[^0-9+]/g, '')}`}>{st.cs.phone}</a>
          <p className="muted cs-hours">{lines(st.cs.hours)}</p>
          <div className="cs-btns">
            {st.social.kakao ? <a className="kakao" href={st.social.kakao} target="_blank" rel="noopener noreferrer">카카오톡 상담</a>
              : <button className="kakao" onClick={() => open('quote', { kind: 'quick' })}>카카오톡 상담</button>}
            <Link to="/mypage?tab=inquiry" className="ghost">1:1 문의</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
