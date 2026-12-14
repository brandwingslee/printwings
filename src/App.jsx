import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { UiProvider } from './components/ui'
import { Header, Footer } from './components/Layout'
import { ModalHost } from './components/Modals'
import Home from './pages/Home'
import { Login, Signup, ResetPassword } from './pages/Auth'
import Products from './pages/Products'
import Cart from './pages/Cart'
import MyPage from './pages/MyPage'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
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
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
      <ModalHost />
    </UiProvider>
  )
}
