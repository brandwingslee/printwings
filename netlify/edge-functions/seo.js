// 검색엔진 · SNS 미리보기용 메타 태그를 HTML에 직접 넣어 줍니다.
import { sb, esc } from '../lib/supabase.js'

const DEF = {
  brand: 'PRINT WINGS',
  title: 'PRINT WINGS · 디자인 · 인쇄 · 굿즈',
  description: '명함, 스티커, 포스터, 패키지, 굿즈까지. 디자인부터 인쇄, 배송까지 한 번에 — 프린트윙스.',
  keywords: '',
  ink: '#141720',
}
const CATS = { namecard: '명함', sticker: '스티커·라벨', card: '카드·엽서', poster: '포스터·전단', envelope: '봉투·서식', package: '패키지', goods: '굿즈', apparel: '의류·패브릭', sign: '현수막·사인' }
const PCATS = { notice: '공지', news: '뉴스', blog: '블로그', event: '이벤트' }

export default async (request, context) => {
  const res = await context.next()
  const type = res.headers.get('content-type') || ''
  if (!type.includes('text/html')) return res

  const url = new URL(request.url)
  const path = decodeURIComponent(url.pathname)
  let html = await res.text()

  try {
    const [row] = await sb('site_settings?select=data&id=eq.1')
    const d = row?.data || {}
    const seo = { ...DEF, ...(d.seo || {}) }
    const brand = d.brand?.name || DEF.brand
    const ink = d.theme?.ink || DEF.ink
    let title = seo.title, description = seo.description, image = seo.ogImage || '', ogType = 'website', jsonld = null
    let status = res.status

    const m = path.match(/^\/news\/([a-z0-9-]+)\/?$/)
    if (m) {
      const [p] = await sb(`posts?select=title,excerpt,seo_title,seo_description,cover_image,published_at,updated_at,category&slug=eq.${m[1]}`)
      if (p) {
        title = `${p.seo_title || p.title} | ${brand}`
        description = p.seo_description || p.excerpt || description
        image = p.cover_image || image
        ogType = 'article'
        jsonld = { '@context': 'https://schema.org', '@type': p.category === 'blog' ? 'BlogPosting' : 'NewsArticle', headline: p.title, description, datePublished: p.published_at, dateModified: p.updated_at, image: image ? [abs(image, url)] : undefined, author: { '@type': 'Organization', name: brand }, publisher: { '@type': 'Organization', name: brand }, mainEntityOfPage: url.origin + path }
      } else { title = `글을 찾을 수 없어요 | ${brand}`; status = 404 }
    } else if (path === '/news' || path === '/news/') {
      const c = url.searchParams.get('c')
      title = `${c && PCATS[c] ? PCATS[c] : '소식 · 블로그'} | ${brand}`
      description = d.sections?.news?.desc || description
    } else if (path.startsWith('/products')) {
      const cat = path.split('/')[2]
      title = `${cat && CATS[cat] ? CATS[cat] : '전체 상품'} | ${brand}`
    } else if (path === '/') {
      jsonld = { '@context': 'https://schema.org', '@type': 'Organization', name: brand, url: url.origin, logo: url.origin + '/assets/logo-wing.svg', sameAs: Object.values(d.social || {}).filter((v) => /^https?:/.test(v)), contactPoint: d.cs?.phone ? { '@type': 'ContactPoint', telephone: d.cs.phone, contactType: 'customer service', areaServed: 'KR', availableLanguage: 'Korean' } : undefined }
    }

    const img = image ? abs(image, url) : ''
    const tags = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(description)}" />`,
      seo.keywords && `<meta name="keywords" content="${esc(seo.keywords)}" />`,
      `<link rel="canonical" href="${esc(url.origin + path)}" />`,
      `<meta property="og:type" content="${ogType}" />`,
      `<meta property="og:site_name" content="${esc(brand)}" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(description)}" />`,
      `<meta property="og:url" content="${esc(url.origin + path)}" />`,
      `<meta property="og:locale" content="ko_KR" />`,
      img && `<meta property="og:image" content="${esc(img)}" />`,
      `<meta name="twitter:card" content="${img ? 'summary_large_image' : 'summary'}" />`,
      `<meta name="twitter:title" content="${esc(title)}" />`,
      `<meta name="twitter:description" content="${esc(description)}" />`,
      img && `<meta name="twitter:image" content="${esc(img)}" />`,
      `<meta name="theme-color" content="${esc(ink)}" />`,
      seo.naverVerification && `<meta name="naver-site-verification" content="${esc(seo.naverVerification)}" />`,
      seo.googleVerification && `<meta name="google-site-verification" content="${esc(seo.googleVerification)}" />`,
      path.startsWith('/admin') || path.startsWith('/mypage') || path.startsWith('/cart') ? '<meta name="robots" content="noindex" />' : '',
      jsonld && `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>`,
    ].filter(Boolean).join('\n    ')

    html = html.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, tags)
    const headers = new Headers(res.headers)
    headers.delete('content-length')
    headers.set('cache-control', 'public, max-age=0, must-revalidate')
    return new Response(html, { status, headers })
  } catch (e) {
    console.error('seo', e)
    return new Response(html, { status: res.status, headers: res.headers })
  }
}

function abs(u, url) { return /^https?:/.test(u) ? u : url.origin + (u.startsWith('/') ? u : '/assets/' + u) }

export const config = {
  path: ['/', '/news', '/news/*', '/products', '/products/*', '/login', '/signup', '/cart', '/mypage', '/admin', '/admin/*'],
}
