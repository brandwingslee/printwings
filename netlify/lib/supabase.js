// Supabase 공개 API (publishable key, RLS로 공개 데이터만 읽힘)
export const SB_URL = 'https://jaurslonikyoitfgisog.supabase.co'
export const SB_KEY = 'sb_publishable_5M1_jsoUpJuXWcIGecaIMw_vzzWupIi'

export async function sb(path) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: { apikey: SB_KEY, Accept: 'application/json' } })
  if (!r.ok) throw new Error(`supabase ${r.status}`)
  return r.json()
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
