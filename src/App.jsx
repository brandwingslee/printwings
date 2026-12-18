import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { UiProvider } from './components/ui'
import { Header, Footer, FloatingMenu } from './components/Layout'
import { ModalHost } from './components/Modals'
import Home from './pages/Home'
import { Login, Signup, ResetPassword } from './pages/Auth'
import Products from './pages/Products'
import Cart from './pages/Cart'
import MyPage from './pages/MyPage'
import { NewsList, NewsDetail } from './pages/News'
import { lazy, Suspense } from 'react'
const Admin = lazy(() => import('./pages/admin/Admin'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Floating() {
  const { pathname } = useLocation()
  return pathname.startsWith('/admin') ? null : <FloatingMenu />
}

function NotFound() {
  return (
    <main className="wrap sec empty-page">
      <h1>페이지를 찾을 수 없어요</h1>
      <p className="muted">주소가 바뀌었거나 삭제된 페이지예요.</p>
      <Link to="/" className="btn btn-primary"><span>홈으로</span></Link>
    </main>
  )
}

export default function App() {
  return (
    <UiProvider>
      <ScrollTop />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:cat" element={<Products />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/news" element={<NewsList />} />
        <Route path="/news/:slug" element={<NewsDetail />} />
        <Route path="/admin/*" element={<Suspense fallback={<main className="wrap sec"><div className="skeleton" style={{ height: 300 }} /></main>}><Admin /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <Floating />
      <ModalHost />
    </UiProvider>
  )
}
