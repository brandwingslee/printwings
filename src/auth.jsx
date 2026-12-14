import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from './supabase'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [ready, setReady] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [wish, setWish] = useState(new Set())

  const user = session?.user ?? null
  const nav = useNavigate()

  const refreshCart = useCallback(async () => {
    if (!user) { setCartCount(0); return }
    const { count } = await supabase.from('cart_items').select('id', { count: 'exact', head: true })
    setCartCount(count || 0)
  }, [user])

  const refreshWish = useCallback(async () => {
    if (!user) { setWish(new Set()); return }
    const { data } = await supabase.from('wishlists').select('product_id')
    setWish(new Set((data || []).map((r) => r.product_id)))
  }, [user])

  const refreshProfile = useCallback(async () => {
    if (!user) { setProfile(null); return }
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
    setProfile(data)
  }, [user])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session); setReady(true)
      // 메일 인증 링크(?code=)로 들어온 뒤: 주소 정리, 다른 기기라 자동 로그인이 안 됐으면 로그인 화면으로 안내
      const url = new URL(window.location.href)
      if (url.searchParams.has('code') || url.searchParams.has('error_description')) {
        const failed = url.searchParams.has('error_description')
        nav(data.session ? url.pathname : `/login?${failed ? 'linkerror' : 'verified'}=1`, { replace: true })
      }
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      // 비밀번호 재설정 메일 링크로 들어온 경우
      if (event === 'PASSWORD_RECOVERY') nav('/reset', { replace: true })
    })
    return () => sub.subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { refreshProfile(); refreshCart(); refreshWish() }, [refreshProfile, refreshCart, refreshWish])

  const toggleWish = async (productId) => {
    if (!user) return false
    if (wish.has(productId)) {
      await supabase.from('wishlists').delete().eq('product_id', productId)
    } else {
      await supabase.from('wishlists').insert({ product_id: productId })
    }
    await refreshWish()
    return true
  }

  const signOut = () => supabase.auth.signOut()

  return (
    <AuthCtx.Provider value={{ session, user, profile, ready, cartCount, wish, refreshCart, refreshWish, refreshProfile, toggleWish, signOut }}>
      {children}
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
