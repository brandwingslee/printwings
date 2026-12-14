import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, img } from './supabase'
import { DEFAULTS, FONTS, deepMerge } from './defaults'

const SettingsCtx = createContext(null)
export const useSettings = () => useContext(SettingsCtx)

const SHAPES = { pill: '100px', round: '12px', square: '0px' }

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v) => Math.max(0, Math.min(255, v + amt))
  return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('')
}

export function loadFont(name) {
  if (!name || !FONTS[name]) return
  const id = 'font-' + name.replace(/\s+/g, '-')
  if (document.getElementById(id)) return
  const l = document.createElement('link')
  l.id = id; l.rel = 'stylesheet'
  l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@${FONTS[name]}&display=swap`
  document.head.appendChild(l)
}

export function applyTheme(t) {
  const r = document.documentElement.style
  const hex = (v) => /^#[0-9a-f]{6}$/i.test(v || '')
  if (hex(t.accent)) r.setProperty('--accent', t.accent)
  if (hex(t.ink)) { r.setProperty('--ink', t.ink); r.setProperty('--ink-line', shade(t.ink, 26)) }
  if (hex(t.beige)) r.setProperty('--beige', t.beige)
  loadFont(t.bodyFont); loadFont(t.displayFont)
  r.setProperty('--sans', `'${t.bodyFont}', 'Noto Sans KR', system-ui, sans-serif`)
  r.setProperty('--display', `'${t.displayFont}', '${t.bodyFont}', 'Noto Sans KR', sans-serif`)
  r.setProperty('--btn-r', SHAPES[t.shape] || SHAPES.pill)
}

function setMetaTag(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!content) { el?.remove(); return }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

// 페이지별 메타 태그 (검색 · SNS 공유 미리보기)
export function setPageMeta(s, { title, description, image, type = 'website' } = {}) {
  const seo = s.seo
  const t = title ? `${title} | ${s.brand.name}` : seo.title
  const d = description || seo.description
  const i = img(image || seo.ogImage)
  const abs = i && i.startsWith('/') ? location.origin + i : i
  document.title = t
  setMetaTag('name', 'description', d)
  setMetaTag('name', 'keywords', seo.keywords)
  setMetaTag('property', 'og:title', t)
  setMetaTag('property', 'og:description', d)
  setMetaTag('property', 'og:type', type)
  setMetaTag('property', 'og:url', location.origin + location.pathname)
  setMetaTag('property', 'og:site_name', s.brand.name)
  setMetaTag('property', 'og:image', abs)
  setMetaTag('name', 'twitter:card', abs ? 'summary_large_image' : 'summary')
  setMetaTag('name', 'theme-color', s.theme.ink)
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
  link.href = location.origin + location.pathname
}

export function SettingsProvider({ children }) {
  const [saved, setSaved] = useState(DEFAULTS)
  const [raw, setRaw] = useState({})
  const [preview, setPreview] = useState(null) // 관리자 편집 중 미리보기
  const [loaded, setLoaded] = useState(false)

  const reload = useCallback(async () => {
    const { data } = await supabase.from('site_settings').select('data').eq('id', 1).maybeSingle()
    const d = data?.data || {}
    setRaw(d); setSaved(deepMerge(DEFAULTS, d)); setLoaded(true)
  }, [])
  useEffect(() => { reload() }, [reload])

  const s = preview || saved
  useEffect(() => { applyTheme(s.theme) }, [s.theme])

  const value = useMemo(() => ({ s, saved, raw, loaded, reload, setPreview }), [s, saved, raw, loaded, reload])
  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>
}
