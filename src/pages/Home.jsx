import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase, asset, img, lines } from '../supabase'
import { Button, SectionHead, useUi } from '../components/ui'
import { useSettings, setPageMeta } from '../settings'
import ProductCard from '../components/ProductCard'
import { PostCard } from './News'
import { BankInfo } from '../components/Layout'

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

  const [dir, setDir] = useState(1)
  const [prev, setPrev] = useState(-1)
  const [paused, setPaused] = useState(false)
  const heroRef = useRef(null)
  const drag = useRef(null)
  const N = SLIDES.length
  const cur = slide % N
  const go = (to, d) => { const n = ((to % N) + N) % N; if (n === cur) return; setDir(d ?? (n > cur ? 1 : -1)); setPrev(cur); setSlide(n) }
  const next = () => go(cur + 1, 1)
  const back = () => go(cur - 1, -1)
  const onMove = (e) => {
    const r = heroRef.current?.getBoundingClientRect(); if (!r) return
    heroRef.current.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3))
    heroRef.current.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3))
  }

  const cats = TABS[tab][1]
  const shown = products.filter((p) => !cats || cats.includes(p.category)).slice(0, 8)
  const s = SLIDES[cur]
  const md = (d) => { const x = new Date(d); return `${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getDate()).padStart(2, '0')}` }

  return (
    <main>
      {/* HERO */}
      <section className={`hero ${paused ? 'paused' : ''}`} ref={heroRef} aria-roledescription="carousel" aria-label="메인 배너"
        onMouseMove={onMove} onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)} onPointerLeave={(e) => { if (e.pointerType !== 'mouse') return; setPaused(false); heroRef.current?.style.setProperty('--mx', 0); heroRef.current?.style.setProperty('--my', 0) }}
        onFocus={() => setPaused(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') back() }}
        onDragStart={(e) => e.preventDefault()} onPointerCancel={() => { drag.current = null }}
        onPointerDown={(e) => { drag.current = e.clientX }} onPointerUp={(e) => { if (drag.current == null) return; const dx = e.clientX - drag.current; drag.current = null; if (Math.abs(dx) > 50) (dx < 0 ? next() : back()) }}>
        <div className="hero-orb" style={{ '--i': cur }} aria-hidden="true" />
        <div className="wrap hero-in">
          <div className="hero-copy" aria-live="polite">
            <p className="eyebrow line">{st.hero.eyebrow}</p>
            <div className="hero-text" key={cur}>
              <h1>{String(s.title || '').split('\n').map((l, i) => <span key={i} className="ln"><span style={{ animationDelay: `${.08 + i * .12}s` }}>{l}</span></span>)}</h1>
              <p className="hero-desc rise" style={{ animationDelay: '.32s' }}>{lines(s.desc)}</p>
            </div>
            <div className="row-btns">
              <Button onClick={() => open('design', {})}>{st.hero.primaryCta}</Button>
              <Link to="/products" className="btn btn-outline"><span>{st.hero.secondaryCta}</span></Link>
            </div>
            <div className="hero-stats">
              {st.hero.stats.map((x, i) => <div key={i}><b>{x.value}</b><span>{x.label}</span></div>)}
            </div>
          </div>
          <div className="hero-stage" style={{ '--dir': dir }} aria-hidden="true">
            {SLIDES.map((sl, i) => {
              const photo = sl.image || st.hero.image
              return (
                <div key={i} className={`hero-slide ${i === cur ? 'is-active' : i === prev ? 'is-prev' : ''}`}>
                  <div className="hero-par">
                    {photo ? (
                      <div className="hero-photo"><span className="hp-ring" /><span className="hp-dot" /><div className="hp-frame"><img src={img(photo)} alt="" draggable="false" /></div></div>
                    ) : (
                      <div className="hero-visual">
                        <div className="hv-bg" />
                        <div className="hv-poster hv-a"><p>MAKE<br />IT<br />REAL.</p><img src={asset('hero-ellipse.svg')} alt="" /></div>
                        <div className="hv-card hv-b"><b>PRINT WINGS</b><p>Brand Designer<br />hello@printwings.kr</p><img src={asset('hero-dot.svg')} alt="" /></div>
                        <div className="hv-cream hv-c"><p>Hello,<br />World.</p></div>
                        <div className="hv-sticker hv-d"><img src={asset('hero-sticker.svg')} alt="" /><p>NEW<br />GOODS</p></div>
                      </div>
                    )}
                  </div>
                  {sl.badge && <span className="hero-badge">{sl.badge}</span>}
                </div>
              )
            })}
          </div>
        </div>
        <div className="wrap slider-ind">
          <b>{String(cur + 1).padStart(2, '0')}</b>
          <span className="hero-dots">
            {SLIDES.map((_, i) => (
              <button key={i} className={i === cur ? 'on' : i < cur ? 'done' : ''} onClick={() => go(i)} aria-label={`${i + 1}번 슬라이드`} aria-current={i === cur}>
                <i key={`${cur}-${i}`} onAnimationEnd={i === cur && N > 1 ? next : undefined} />
              </button>
            ))}
          </span>
          <span>{String(N).padStart(2, '0')}</span>
          <button className="arrow" onClick={back} aria-label="이전 슬라이드"><img src={asset('i-prev.svg')} alt="" /></button>
          <button className="arrow" onClick={next} aria-label="다음 슬라이드"><img src={asset('i-next.svg')} alt="" /></button>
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
          {st.cs.bankAccount && <BankInfo cs={st.cs} />}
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
