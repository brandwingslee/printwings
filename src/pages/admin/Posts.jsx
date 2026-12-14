import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase, errMsg, uploadImage, img } from '../../supabase'
import { useUi } from '../../components/ui'
import { useSettings } from '../../settings'
import { POST_CATS, fmtDate, renderMarkdown } from '../News'
import { ImageInput, Pill, Empty, Counter, dt } from './kit'

export function PostList() {
  const [rows, setRows] = useState(null)
  const [cat, setCat] = useState('')
  const [st, setSt] = useState('')
  const [q, setQ] = useState('')
  const { toast } = useUi()

  const load = () => {
    let x = supabase.from('posts').select('id,slug,title,category,status,is_pinned,published_at,updated_at,view_count,cover_image').order('updated_at', { ascending: false })
    if (cat) x = x.eq('category', cat)
    if (st) x = x.eq('status', st)
    x.then(({ data }) => setRows(data || []))
  }
  useEffect(load, [cat, st])

  const shown = (rows || []).filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase()))
  const del = async (r) => {
    if (!confirm(`'${r.title}' 글을 삭제할까요? 되돌릴 수 없어요.`)) return
    const { error } = await supabase.from('posts').delete().eq('id', r.id)
    if (error) return toast(errMsg(error))
    toast('삭제했어요.'); load()
  }
  const toggle = async (r, patch, msg) => {
    const { error } = await supabase.from('posts').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', r.id)
    if (error) return toast(errMsg(error))
    toast(msg); load()
  }

  return (
    <>
      <div className="ahead"><div><h1>게시글</h1><p className="muted">공지 · 뉴스 · 블로그 · 이벤트 글을 쓰고 관리해요.</p></div>
        <Link to="/admin/posts/new" className="abtn primary">+ 새 글 쓰기</Link></div>
      <div className="afilters">
        <input placeholder="제목 검색" value={q} onChange={(e) => setQ(e.target.value)} aria-label="제목 검색" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="분류"><option value="">전체 분류</option>{Object.entries(POST_CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={st} onChange={(e) => setSt(e.target.value)} aria-label="상태"><option value="">전체 상태</option><option value="published">공개</option><option value="draft">임시저장</option></select>
      </div>
      {rows === null ? <div className="skeleton" style={{ height: 200 }} /> : shown.length === 0 ? <Empty>글이 없어요. 첫 글을 써 보세요.</Empty> : (
        <div className="atable posts-table">
          {shown.map((r) => (
            <div key={r.id} className="arow">
              <div className="arow-thumb">{r.cover_image ? <img src={img(r.cover_image)} alt="" /> : <span>{POST_CATS[r.category]}</span>}</div>
              <div className="arow-main">
                <Link to={`/admin/posts/${r.id}`} className="arow-title">{r.is_pinned && <em className="pin">필독</em>}{r.title}</Link>
                <small className="muted">{POST_CATS[r.category]} · {r.status === 'published' ? `공개 ${fmtDate(r.published_at)}` : '임시저장'} · 조회 {r.view_count} · 수정 {dt(r.updated_at)}</small>
              </div>
              <div className="arow-act">
                <Pill tone={r.status === 'published' ? 'ok' : 'wait'}>{r.status === 'published' ? '공개' : '임시저장'}</Pill>
                <button className="abtn sm ghost" onClick={() => toggle(r, { is_pinned: !r.is_pinned }, r.is_pinned ? '고정을 풀었어요.' : '상단에 고정했어요.')}>{r.is_pinned ? '고정 해제' : '고정'}</button>
                {r.status === 'published'
                  ? <button className="abtn sm ghost" onClick={() => toggle(r, { status: 'draft' }, '비공개로 바꿨어요.')}>비공개</button>
                  : <button className="abtn sm ghost" onClick={() => toggle(r, { status: 'published', published_at: r.published_at || new Date().toISOString() }, '공개했어요.')}>공개</button>}
                <Link className="abtn sm ghost" to={`/news/${r.slug}`} target="_blank">보기</Link>
                <Link className="abtn sm" to={`/admin/posts/${r.id}`}>수정</Link>
                <button className="abtn sm danger" onClick={() => del(r)}>삭제</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

const newSlug = () => { const d = new Date(); return `post-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6)}` }
const toLocal = (iso) => { if (!iso) return ''; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16) }
const EMPTY = { title: '', slug: '', excerpt: '', content: '', cover_image: '', category: 'news', tags: [], status: 'draft', is_pinned: false, published_at: null, seo_title: '', seo_description: '' }

const TOOLS = [
  ['B', '굵게', '**', '**', '굵은 글씨'],
  ['I', '기울임', '*', '*', '기울임'],
  ['H2', '큰 제목', '\n## ', '\n', '소제목'],
  ['H3', '작은 제목', '\n### ', '\n', '작은 제목'],
  ['•', '목록', '\n- ', '', '항목'],
  ['1.', '번호 목록', '\n1. ', '', '항목'],
  ['❝', '인용', '\n> ', '\n', '인용문'],
  ['🔗', '링크', '[', '](https://)', '링크 글자'],
  ['—', '구분선', '\n\n---\n\n', '', ''],
]

export function PostEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const { toast } = useUi()
  const { s } = useSettings()
  const [f, setF] = useState(id ? null : { ...EMPTY, slug: newSlug() })
  const [tagText, setTagText] = useState('')
  const [tab, setTab] = useState('write')
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const ta = useRef()
  const fileRef = useRef()

  useEffect(() => {
    if (!id) return
    supabase.from('posts').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      if (!data) { toast('글을 찾을 수 없어요.'); nav('/admin/posts'); return }
      setF({ ...EMPTY, ...data, seo_title: data.seo_title || '', seo_description: data.seo_description || '', cover_image: data.cover_image || '' })
      setTagText((data.tags || []).join(', '))
    })
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dirty) return
    const h = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const html = useMemo(() => renderMarkdown(f?.content), [f?.content])
  if (!f) return <div className="skeleton" style={{ height: 400 }} />

  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setDirty(true) }

  const wrap = (before, after, ph) => {
    const el = ta.current
    const a = el.selectionStart, b = el.selectionEnd
    const sel = f.content.slice(a, b) || ph
    const next = f.content.slice(0, a) + before + sel + after + f.content.slice(b)
    set('content', next)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length) })
  }
  const insertImage = async (e) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    toast('이미지를 올리는 중…')
    try { const url = await uploadImage(file, 'posts'); wrap('\n![', `](${url})\n`, file.name.replace(/\.\w+$/, '')) ; toast('본문에 이미지를 넣었어요.') } catch (err) { toast(errMsg(err)) }
  }

  const save = async (status) => {
    if (!f.title.trim()) return toast('제목을 입력해 주세요.')
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug)) return toast('주소(slug)는 영문 소문자, 숫자, 하이픈(-)만 쓸 수 있어요.')
    setBusy(true)
    const tags = tagText.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean).slice(0, 10)
    const row = {
      title: f.title.trim(), slug: f.slug, excerpt: f.excerpt.trim().slice(0, 300), content: f.content, cover_image: f.cover_image || null,
      category: f.category, tags, status, is_pinned: f.is_pinned,
      published_at: status === 'published' ? (f.published_at || new Date().toISOString()) : f.published_at,
      seo_title: f.seo_title.trim() || null, seo_description: f.seo_description.trim() || null, updated_at: new Date().toISOString(),
    }
    const res = id ? await supabase.from('posts').update(row).eq('id', id).select('id').single()
      : await supabase.from('posts').insert(row).select('id').single()
    setBusy(false)
    if (res.error) return toast(errMsg(res.error))
    setDirty(false)
    setF((x) => ({ ...x, ...row, seo_title: row.seo_title || '', seo_description: row.seo_description || '', cover_image: row.cover_image || '' }))
    toast(status === 'published' ? '공개했어요. 사이트에 바로 보여요.' : '임시저장했어요.')
    if (!id) nav(`/admin/posts/${res.data.id}`, { replace: true })
  }

  const seoT = f.seo_title || f.title || '제목'
  const seoD = f.seo_description || f.excerpt || s.seo.description

  return (
    <>
      <div className="ahead">
        <div><Link to="/admin/posts" className="aback">← 게시글 목록</Link><h1>{id ? '글 수정' : '새 글 쓰기'}</h1></div>
        <div className="row-btns">
          {id && f.status === 'published' && <Link className="abtn ghost" to={`/news/${f.slug}`} target="_blank">사이트에서 보기 ↗</Link>}
          <button className="abtn" onClick={() => save('draft')} disabled={busy}>임시저장</button>
          <button className="abtn primary" onClick={() => save('published')} disabled={busy}>{f.status === 'published' ? '업데이트' : '공개하기'}</button>
        </div>
      </div>
      <div className="editor">
        <div className="editor-main">
          <input className="title-input" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="제목을 입력하세요" maxLength={150} aria-label="제목" />
          <label className="af"><span>요약 (목록 · 공유 미리보기에 표시)</span>
            <textarea rows={2} value={f.excerpt} onChange={(e) => set('excerpt', e.target.value)} maxLength={300} placeholder="한두 문장으로 글을 소개해 주세요." /><Counter value={f.excerpt} max={300} /></label>
          <div className="md-box">
            <div className="md-bar">
              <div className="md-tabs" role="tablist">
                <button role="tab" aria-selected={tab === 'write'} className={tab === 'write' ? 'on' : ''} onClick={() => setTab('write')}>작성</button>
                <button role="tab" aria-selected={tab === 'preview'} className={tab === 'preview' ? 'on' : ''} onClick={() => setTab('preview')}>미리보기</button>
              </div>
              {tab === 'write' && <div className="md-tools">
                {TOOLS.map(([l, t, b, a, ph]) => <button key={t} type="button" title={t} aria-label={t} onClick={() => wrap(b, a, ph)}>{l}</button>)}
                <button type="button" title="이미지 넣기" aria-label="이미지 넣기" onClick={() => fileRef.current.click()}>🖼 이미지</button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={insertImage} />
              </div>}
            </div>
            {tab === 'write'
              ? <textarea ref={ta} className="md-area" value={f.content} onChange={(e) => set('content', e.target.value)} placeholder={'본문을 입력하세요.\n\n위 버튼으로 굵게, 제목, 목록, 링크, 이미지를 넣을 수 있어요.'} aria-label="본문" />
              : <div className="prose md-preview" dangerouslySetInnerHTML={{ __html: html || '<p class="muted">내용이 없어요.</p>' }} />}
          </div>
          <p className="field-hint">마크다운 문법을 지원해요. 유튜브 영상은 공유 › 퍼가기의 &lt;iframe&gt; 코드를 그대로 붙여 넣으면 돼요.</p>
        </div>
        <aside className="editor-side">
          <div className="acard">
            <h3>발행 설정</h3>
            <label className="af"><span>분류</span><select value={f.category} onChange={(e) => set('category', e.target.value)}>{Object.entries(POST_CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            <label className="af"><span>공개 일시 (예약 가능)</span><input type="datetime-local" value={toLocal(f.published_at)} onChange={(e) => set('published_at', e.target.value ? new Date(e.target.value).toISOString() : null)} /></label>
            <label className="acheck"><input type="checkbox" checked={f.is_pinned} onChange={(e) => set('is_pinned', e.target.checked)} /> 목록 맨 위에 고정 (필독)</label>
            <p className="muted small">상태: <b>{f.status === 'published' ? '공개' : '임시저장'}</b>{f.published_at && new Date(f.published_at) > new Date() && ' · 예약됨'}</p>
          </div>
          <div className="acard">
            <h3>대표 이미지</h3>
            <ImageInput value={f.cover_image} onChange={(v) => set('cover_image', v)} folder="posts" label="대표 이미지" />
          </div>
          <div className="acard">
            <h3>태그</h3>
            <input value={tagText} onChange={(e) => { setTagText(e.target.value); setDirty(true) }} placeholder="명함, 인쇄팁, 이벤트" aria-label="태그" />
            <p className="field-hint">쉼표(,)로 구분해요.</p>
          </div>
          <div className="acard">
            <h3>SEO (검색 노출)</h3>
            <label className="af"><span>주소 (slug)</span><div className="slug-in"><small>/news/</small><input value={f.slug} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'))} maxLength={80} /></div></label>
            <label className="af"><span>검색용 제목</span><input value={f.seo_title} onChange={(e) => set('seo_title', e.target.value)} maxLength={70} placeholder={f.title} /><Counter value={f.seo_title} max={60} /></label>
            <label className="af"><span>검색용 설명</span><textarea rows={3} value={f.seo_description} onChange={(e) => set('seo_description', e.target.value)} maxLength={160} placeholder={f.excerpt} /><Counter value={f.seo_description} max={160} /></label>
            <div className="serp" aria-label="검색 결과 미리보기">
              <small>{location.host} › news › {f.slug}</small>
              <b>{seoT.length > 60 ? seoT.slice(0, 60) + '…' : seoT} | {s.brand.name}</b>
              <p>{seoD.length > 150 ? seoD.slice(0, 150) + '…' : seoD}</p>
            </div>
          </div>
          {id && <button className="abtn danger full" onClick={async () => {
            if (!confirm('이 글을 삭제할까요? 되돌릴 수 없어요.')) return
            const { error } = await supabase.from('posts').delete().eq('id', id)
            if (error) return toast(errMsg(error))
            setDirty(false); toast('삭제했어요.'); nav('/admin/posts')
          }}>글 삭제</button>}
        </aside>
      </div>
    </>
  )
}
