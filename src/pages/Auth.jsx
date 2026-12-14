import { useState } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { supabase, errMsg, asset, siteUrl } from '../supabase'
import { Field, Button, useUi } from '../components/ui'

function AuthShell({ title, sub, children }) {
  return (
    <main className="auth">
      <div className="auth-side" aria-hidden="true">
        <p className="eyebrow line">DESIGN · PRINT · GOODS</p>
        <h2>생각을 형태로,<br />브랜드를 손끝으로.</h2>
        <ul>
          <li>첫 주문 10% 자동 할인</li>
          <li>주문 · 견적 · 디자인 의뢰 진행 상황 한눈에</li>
          <li>찜 · 장바구니 어디서나 동기화</li>
        </ul>
        <img src={asset('work-kit.webp')} alt="" />
      </div>
      <div className="auth-card">
        <h1>{title}</h1>
        <p className="muted">{sub}</p>
        {children}
      </div>
    </main>
  )
}

export function Login() {
  const nav = useNavigate()
  const loc = useLocation()
  const { toast } = useUi()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [resetMode, setResetMode] = useState(false)
  const [sp] = useSearchParams()
  const verified = sp.has('verified')
  const linkError = sp.has('linkerror')

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    if (resetMode) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: siteUrl('/reset') })
      setBusy(false)
      if (error) return setErr(errMsg(error))
      toast('비밀번호 재설정 메일을 보냈어요.')
      return setResetMode(false)
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
    setBusy(false)
    if (error) return setErr(errMsg(error))
    toast('로그인되었어요.')
    nav(loc.state?.from || '/')
  }

  return (
    <AuthShell title={resetMode ? '비밀번호 찾기' : '로그인'} sub={resetMode ? '가입한 이메일로 재설정 링크를 보내드려요.' : 'PRINT WINGS 계정으로 로그인하세요.'}>
      {verified && !resetMode && <p className="form-ok" role="status">이메일 인증이 완료됐어요. 가입한 이메일과 비밀번호로 로그인해 주세요.</p>}
      {linkError && !resetMode && <p className="form-err" role="alert">링크가 만료되었거나 이미 사용됐어요. 로그인해 보시고, 안 되면 비밀번호 찾기를 이용해 주세요.</p>}
      <form className="form" onSubmit={submit}>
        <Field label="이메일"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
        {!resetMode && <Field label="비밀번호"><input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></Field>}
        {err && <p className="form-err" role="alert">{err}</p>}
        <Button disabled={busy} className="full">{busy ? '잠시만요…' : resetMode ? '재설정 메일 보내기' : '로그인'}</Button>
      </form>
      <div className="auth-links">
        <button onClick={() => { setResetMode(!resetMode); setErr('') }}>{resetMode ? '로그인으로 돌아가기' : '비밀번호를 잊으셨나요?'}</button>
        <Link to="/signup">회원가입</Link>
      </div>
    </AuthShell>
  )
}

export function Signup() {
  const nav = useNavigate()
  const { toast } = useUi()
  const [f, setF] = useState({ email: '', pw: '', pw2: '', name: '', phone: '', company: '', agree: false, marketing: false })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (f.pw.length < 6) return setErr('비밀번호는 6자 이상이어야 해요.')
    if (f.pw !== f.pw2) return setErr('비밀번호가 서로 달라요.')
    if (!f.agree) return setErr('이용약관 및 개인정보 수집에 동의해 주세요.')
    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: f.email, password: f.pw,
      options: {
        data: { name: f.name.trim(), phone: f.phone.trim(), company: f.company.trim(), marketing_opt_in: f.marketing },
        emailRedirectTo: siteUrl('/'),
      },
    })
    setBusy(false)
    if (error) return setErr(errMsg(error))
    if (data.session) { toast('가입을 환영해요! 첫 주문 10% 할인이 적용돼요.'); nav('/') }
    else setSent(true)
  }

  if (sent) return (
    <AuthShell title="메일을 확인해 주세요" sub="">
      <div className="done">
        <p><b>{f.email}</b> 로 인증 메일을 보냈어요.<br />메일의 링크를 누르면 가입이 완료돼요.</p>
        <Link to="/login" className="btn btn-primary"><span>로그인하러 가기</span></Link>
      </div>
    </AuthShell>
  )

  return (
    <AuthShell title="회원가입" sub="가입하고 첫 주문 10% 할인을 받으세요.">
      <form className="form" onSubmit={submit}>
        <Field label="이메일" required><input type="email" required value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <div className="grid2">
          <Field label="비밀번호" required hint="6자 이상"><input type="password" required minLength={6} value={f.pw} onChange={set('pw')} autoComplete="new-password" /></Field>
          <Field label="비밀번호 확인" required><input type="password" required value={f.pw2} onChange={set('pw2')} autoComplete="new-password" /></Field>
        </div>
        <div className="grid2">
          <Field label="이름" required><input required maxLength={50} value={f.name} onChange={set('name')} autoComplete="name" /></Field>
          <Field label="휴대폰"><input value={f.phone} onChange={set('phone')} placeholder="010-1234-5678" inputMode="tel" pattern="0\d{1,2}-?\d{3,4}-?\d{4}" /></Field>
        </div>
        <Field label="회사 · 단체명 (선택)"><input maxLength={100} value={f.company} onChange={set('company')} autoComplete="organization" /></Field>
        <label className="check"><input type="checkbox" checked={f.agree} onChange={set('agree')} /> [필수] 이용약관 및 개인정보 수집 · 이용에 동의합니다.</label>
        <label className="check"><input type="checkbox" checked={f.marketing} onChange={set('marketing')} /> [선택] 이벤트 · 할인 소식을 받아볼게요.</label>
        {err && <p className="form-err" role="alert">{err}</p>}
        <Button disabled={busy} className="full">{busy ? '가입 중…' : '가입하기'}</Button>
      </form>
      <div className="auth-links"><span>이미 계정이 있나요?</span><Link to="/login">로그인</Link></div>
    </AuthShell>
  )
}

export function ResetPassword() {
  const nav = useNavigate()
  const { toast } = useUi()
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: pw })
    if (error) return setErr(errMsg(error))
    toast('비밀번호를 변경했어요.'); nav('/')
  }
  return (
    <AuthShell title="새 비밀번호 설정" sub="메일 링크로 들어온 뒤 새 비밀번호를 입력하세요.">
      <form className="form" onSubmit={submit}>
        <Field label="새 비밀번호" hint="6자 이상"><input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
        {err && <p className="form-err" role="alert">{err}</p>}
        <Button className="full">변경하기</Button>
      </form>
    </AuthShell>
  )
}
