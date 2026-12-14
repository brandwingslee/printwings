import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { supabase, img, asset } from '../supabase'
import { useSettings, setPageMeta } from '../settings'
import { useAuth } from '../auth'
import { useUi } from '../components/ui'

export const POST_CATS = { notice: '공지', news: '뉴스', blog: '블로그', event: '이벤트' }
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\.$/, '') : '')

export function renderMarkdown(md) {
  const html = marked.parse(md || '', { breaks: true, gfm: true })
  return DOMPurify.sanitize(html, { ADD_ATTR: ['target', 'allow', 'allowfullscreen', 'frameborder'], ADD_TAGS: ['iframe'] })
}
// 유튜브 외 iframe 제거
DOMPurify.addHook('uponSanitizeElement', (node, data) => {
  if (data.tagName === 'iframe') {
    const src = node.getAttribute('src') || ''
    if (!/^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)\//.test(src)) node.parentNode?.removeChild(node)
  }
})
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && /^https?:/.test(node.getAttribute('href') || '') && !node.getAttribute('href').startsWith(location.origin)) {
    node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer')
  }
})

export function PostCard({ p }) {
  return (
    <Link to={`/news/${p.slug}`} className="post-card">
      <div className="post-thumb">
        {p.cover_image ? <img src={img(p.cover_image)} alt="" loading="lazy" /> : <div className="post-ph"><span>{POST_CATS[p.category]}</span></div>}
      </div>
      <div className="post-info">
        <p className="post-meta"><span className={`pcat c-${p.category}`}>{POST_CATS[p.category]}</span>{p.is_pinned && <em className="pin">필독</em>}<time>{fmtDate(p.published_at)}</time></p>
        <h3>{p.title}</h3>
        {p.excerpt && <p className="muted">{p.excerpt}</p>}
      </div>
    </Link>
  )
}

const PAGE = 9

export function NewsList() {
  const { s, loaded } = useSettings()
  const [sp, setSp] = useSearchParams()
  const cat = sp.get('c') || ''
  const tag = sp.get('tag') || ''
  const [posts, setPosts] = useState(null)
  const [more, setMore] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [cat, tag])
  useEffect(() => {
    let q = supabase.from('posts').select('id,slug,title,excerpt,cover_image,category,is_pinned,published_at,tags')
      .order('is_pinned', { ascending: false }).order('published_at', { ascending: false }).range(0, page * PAGE)
    if (cat) q = q.eq('category', cat)
    if (tag) q = q.contains('tags', [tag])
    q.then(({ data }) => { setMore((data || []).length > page * PAGE); setPosts((data || []).slice(0, page * PAGE)) })
  }, [cat, tag, page])

  useEffect(() => {
    if (loaded) setPageMeta(s, { title: cat ? `${POST_CATS[cat]}` : '소식 · 블로그', description: s.sections.news.desc })
  }, [loaded, s, cat])

  const pick = (c) => setSp(c ? { c } : {})
  return (
    <main className="wrap sec news-page">
      <div className="page-head">
        <p className="eyebrow">{s.sections.news.eyebrow}</p>
        <h1>{tag ? `#${tag}` : s.sections.news.title}</h1>
        {s.sections.news.desc && <p className="muted">{s.sections.news.desc}</p>}
      </div>
      <div className="chips" role="tablist">
        <button role="tab" aria-selected={!cat} className={!cat ? 'on' : ''} onClick={() => pick('')}>전체</button>
        {Object.entries(POST_CATS).map(([k, v]) => <button key={k} role="tab" aria-selected={cat === k} className={cat === k ? 'on' : ''} onClick={() => pick(k)}>{v}</button>)}
      </div>
      {posts === null ? <div className="post-grid">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="post-card skeleton" />)}</div>
        : posts.length === 0 ? <p className="empty">아직 등록된 글이 없어요.</p>
        : <div className="post-grid">{posts.map((p) => <PostCard key={p.id} p={p} />)}</div>}
      {more && <div className="center"><button className="btn btn-outline" onClick={() => setPage(page + 1)}><span>더 보기</span></button></div>}
    </main>
  )
}

export function ShareButtons({ title }) {
  const { toast } = useUi()
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const u = encodeURIComponent(url), t = encodeURIComponent(title)
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요.') } catch { toast(url) }
  }
  const native = async () => { try { await navigator.share({ title, url }) } catch { /* 취소 */ } }
  return (
    <div className="share">
      <span>공유하기</span>
      {typeof navigator !== 'undefined' && navigator.share && <button onClick={native} className="sh">공유</button>}
      <a className="sh" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">페이스북</a>
      <a className="sh" href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer">X</a>
      <a className="sh" href={`https://share.naver.com/web/shareView?url=${u}&title=${t}`} target="_blank" rel="noopener noreferrer">네이버</a>
      <button onClick={copy} className="sh">링크 복사</button>
    </div>
  )
}

export function NewsDetail() {
  const { slug } = useParams()
  const { s, loaded } = useSettings()
  const { profile } = useAuth()
  const [post, setPost] = useState(undefined)
  const [related, setRelated] = useState([])

  useEffect(() => {
    setPost(undefined)
    supabase.from('posts').select('*').eq('slug', slug).maybeSingle().then(({ data }) => {
      setPost(data || null)
      if (data && data.status === 'published') {
        supabase.rpc('bump_post_view', { p_slug: slug })
        supabase.from('posts').select('id,slug,title,excerpt,cover_image,category,is_pinned,published_at')
          .eq('category', data.category).neq('id', data.id).order('published_at', { ascending: false }).limit(3)
          .then(({ data: r }) => setRelated(r || []))
      }
    })
  }, [slug])

  useEffect(() => {
    if (loaded && post) setPageMeta(s, { title: post.seo_title || post.title, description: post.seo_description || post.excerpt, image: post.cover_image, type: 'article' })
  }, [loaded, s, post])

  const html = useMemo(() => renderMarkdown(post?.content), [post?.content])

  if (post === undefined) return <main className="wrap sec article"><div className="skeleton" style={{ height: 320, borderRadius: 16 }} /></main>
  if (post === null) return (
    <main className="wrap sec article empty-page">
      <h1>글을 찾을 수 없어요</h1><p className="muted">삭제되었거나 아직 공개되지 않은 글이에요.</p>
      <Link to="/news" className="btn btn-outline"><span>목록으로</span></Link>
    </main>
  )

  return (
    <main className="article-wrap">
      <article className="wrap article">
        {post.status !== 'published' && <p className="draft-note">임시저장 글이에요. 관리자에게만 보입니다.</p>}
        <Link to={`/news?c=${post.category}`} className={`pcat c-${post.category}`}>{POST_CATS[post.category]}</Link>
        <h1>{post.title}</h1>
        <p className="article-meta"><time dateTime={post.published_at}>{fmtDate(post.published_at || post.created_at)}</time><span>조회 {post.view_count.toLocaleString()}</span>
          {profile?.is_admin && <Link to={`/admin/posts/${post.id}`} className="edit-link">수정</Link>}</p>
        {post.cover_image && <img className="article-cover" src={img(post.cover_image)} alt="" />}
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        {post.tags?.length > 0 && <p className="tags">{post.tags.map((t) => <Link key={t} to={`/news?tag=${encodeURIComponent(t)}`}>#{t}</Link>)}</p>}
        <ShareButtons title={post.title} />
        <div className="article-foot"><Link to="/news" className="btn btn-outline"><img src={asset('i-prev.svg')} alt="" width="16" height="16" /><span>목록으로</span></Link></div>
      </article>
      {related.length > 0 && (
        <section className="wrap sec related">
          <h2>관련 글</h2>
          <div className="post-grid">{related.map((p) => <PostCard key={p.id} p={p} />)}</div>
        </section>
      )}
    </main>
  )
}
