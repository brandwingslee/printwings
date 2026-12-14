import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
})

export const siteUrl = () => window.location.origin + window.location.pathname
export const asset = (name) => `./assets/${name}`
export const productImg = (p) => asset(`${p.image}.webp`)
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
  if (/check constraint|violates/i.test(m)) return '입력값을 다시 확인해 주세요. (전화번호 형식: 010-1234-5678)'
  if (/cart is empty/i.test(m)) return '장바구니가 비어 있어요.'
  if (/Failed to fetch|NetworkError/i.test(m)) return '서버에 연결할 수 없어요. 네트워크를 확인해 주세요.'
  return m || '알 수 없는 오류가 발생했어요.'
}
