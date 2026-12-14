// /sitemap.xml — 공개된 글과 상품 카테고리를 자동으로 담습니다.
import { sb } from '../lib/supabase.js'

export default async (request) => {
  const origin = new URL(request.url).origin
  const urls = [
    { loc: '/', pri: '1.0', freq: 'daily' },
    { loc: '/products', pri: '0.9', freq: 'weekly' },
    { loc: '/news', pri: '0.8', freq: 'daily' },
  ]
  try {
    const [cats, posts] = await Promise.all([
      sb('categories?select=slug&order=sort'),
      sb('posts?select=slug,updated_at&order=published_at.desc&limit=1000'),
    ])
    cats.forEach((c) => urls.push({ loc: `/products/${c.slug}`, pri: '0.8', freq: 'weekly' }))
    posts.forEach((p) => urls.push({ loc: `/news/${p.slug}`, pri: '0.7', freq: 'monthly', mod: p.updated_at?.slice(0, 10) }))
  } catch (e) { console.error('sitemap', e) }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${origin}${u.loc}</loc>${u.mod ? `<lastmod>${u.mod}</lastmod>` : ''}<changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>`
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=600' } })
}

export const config = { path: '/sitemap.xml' }
