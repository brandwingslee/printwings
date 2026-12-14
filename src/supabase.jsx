import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
})

export const siteUrl = (path = '/') => window.location.origin + path
export const asset = (name) => `/assets/${name}`
// 업로드 이미지(전체 URL)와 기본 이미지 파일명 둘 다 지원
export const img = (v) => (!v ? '' : /^(https?:|\/|data:)/.test(v) ? v : asset(v))
export const productImg = (p) => (!p.image ? asset('p-card.webp') : /^(https?:|\/)/.test(p.image) ? p.image : asset(/\.\w+$/.test(p.image) ? p.image : `${p.image}.webp`))
export const lines = (t) => String(t || '').split('\n').flatMap((l, i) => (i ? [<br key={i} />, l] : [l]))

// 이미지 업로드 (관리자 전용, site-media 버킷)
export async function uploadImage(file, folder = 'uploads') {
  if (!file) return null
  if (file.size > 5 * 1024 * 1024) throw new Error('이미지는 5MB 이하만 올릴 수 있어요.')
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from('site-media').upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (error) throw error
  return supabase.storage.from('site-media').getPublicUrl(path).data.publicUrl
}
export const won = (n) => `${Number(n || 0).toLocaleString('ko-KR')}원`

// Supabase 오류 메시지를 한국어로
export function errMsg(error) {
  const m = error?.message || String(error || '')
  if (/Invalid login credentials/i.test(m)) return '이메일 또는 비밀번호가 올바르지 않아요.'
  if (/Email not confirmed/i.test(m)) return '이메일 인증이 아직 완료되지 않았어요. 받은 메일함을 확인해 주세요.'
  if (/Email address .* is invalid|email_address_invalid/i.test(m)) return '사용할 수 없는 이메일 주소예요. 다른 주소를 입력해 주세요.'
  if (/User already registered/i.test(m)) return '이미 가입된 이메일이에요. 로그인해 주세요.'
  if (/Password should be at least/i.test(m)) return '비밀번호는 6자 이상이어야 해요.'
  if (/rate limit/i.test(m)) return '요청이 너무 잦아요. 잠시 후 다시 시도해 주세요.'
  if (/check constraint/i.test(m)) return '입력값을 다시 확인해 주세요. (전화번호 형식: 010-1234-5678)'
  if (/duplicate key.*slug|posts_slug_key|products_slug_key/i.test(m)) return '이미 사용 중인 주소(slug)예요. 다른 값을 입력해 주세요.'
  if (/posts_slug_check|products_slug_check/i.test(m)) return '주소(slug)는 영문 소문자, 숫자, 하이픈(-)만 쓸 수 있어요.'
  if (/admin only|permission denied|row-level security/i.test(m)) return '권한이 없어요. 관리자 계정으로 로그인해 주세요.'
  if (/cannot remove your own admin/i.test(m)) return '자기 자신의 관리자 권한은 해제할 수 없어요.'
  if (/cart is empty/i.test(m)) return '장바구니가 비어 있어요.'
  if (/Failed to fetch|NetworkError/i.test(m)) return '서버에 연결할 수 없어요. 네트워크를 확인해 주세요.'
  return m || '알 수 없는 오류가 발생했어요.'
}
