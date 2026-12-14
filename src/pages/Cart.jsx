import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, productImg, won, errMsg } from '../supabase'
import { useAuth } from '../auth'
import { Field, Button, useUi } from '../components/ui'

export default function Cart() {
  const { user, profile, refreshCart } = useAuth()
  const { toast } = useUi()
  const nav = useNavigate()
  const [rows, setRows] = useState(null)
  const [firstOrder, setFirstOrder] = useState(false)
  const [f, setF] = useState({ recipient: '', phone: '', address: '', memo: '' })
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [{ data }, { count }] = await Promise.all([
      supabase.from('cart_items').select('id, quantity, options, products(*)').order('id'),
      supabase.from('orders').select('id', { count: 'exact', head: true }).neq('status', 'cancelled'),
    ])
    setFirstOrder((count || 0) === 0)
    setRows(data || [])
  }, [])

  useEffect(() => { if (user) load() }, [user, load])
  useEffect(() => { if (profile) setF((v) => ({ ...v, recipient: v.recipient || profile.name || '', phone: v.phone || profile.phone || '' })) }, [profile])

  if (!user) return (
    <main className="wrap sec empty">
      <p>로그인 후 장바구니를 이용할 수 있어요.</p>
      <Link to="/login" state={{ from: '/cart' }} className="btn btn-primary"><span>로그인</span></Link>
    </main>
  )

  const line = (r) => Math.floor((r.products.base_price * r.quantity) / r.products.min_qty)
  const items = (rows || []).reduce((s, r) => s + line(r), 0)
  const ship = items === 0 || items >= 50000 ? 0 : 3000
  const disc = firstOrder ? Math.floor(items * 0.1) : 0
  const total = items + ship - disc

  const changeQty = async (r, dir) => {
    const q = r.quantity + dir * r.products.min_qty
    if (q < r.products.min_qty) return
    await supabase.from('cart_items').update({ quantity: q }).eq('id', r.id)
    load()
  }
  const remove = async (r) => { await supabase.from('cart_items').delete().eq('id', r.id); await load(); refreshCart() }

  const order = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { data, error } = await supabase.rpc('place_order', { p_recipient: f.recipient.trim(), p_phone: f.phone.trim(), p_address: f.address.trim(), p_memo: f.memo.trim() })
    setBusy(false)
    if (error) return toast(errMsg(error))
    await refreshCart()
    toast(`주문이 접수되었어요. (${data.order_no})`)
    nav('/mypage?tab=orders')
  }

  return (
    <main className="wrap sec">
      <div className="section-head"><div><p className="eyebrow">CART</p><h2>장바구니</h2></div></div>
      {rows === null ? <p className="muted">불러오는 중…</p> : rows.length === 0 ? (
        <div className="empty"><p>장바구니가 비어 있어요.</p><Link to="/products" className="btn btn-outline"><span>상품 보러 가기</span></Link></div>
      ) : (
        <div className="cart">
          <ul className="cart-list">
            {rows.map((r) => (
              <li key={r.id}>
                <img src={productImg(r.products)} alt="" />
                <div className="cart-info">
                  <b>{r.products.name}</b>
                  <small className="muted">{[r.options?.paper, r.options?.finish].filter(Boolean).join(' · ')}</small>
                  <div className="qty">
                    <button onClick={() => changeQty(r, -1)} aria-label="수량 줄이기">−</button>
                    <span>{r.quantity.toLocaleString()}</span>
                    <button onClick={() => changeQty(r, 1)} aria-label="수량 늘리기">+</button>
                  </div>
                </div>
                <div className="cart-right"><strong>{won(line(r))}</strong><button className="link" onClick={() => remove(r)}>삭제</button></div>
              </li>
            ))}
          </ul>
          <form className="checkout" onSubmit={order}>
            <h3>배송 정보</h3>
            <Field label="받는 분" required><input required maxLength={50} value={f.recipient} onChange={(e) => setF({ ...f, recipient: e.target.value })} /></Field>
            <Field label="연락처" required><input required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="010-1234-5678" inputMode="tel" pattern="0\d{1,2}-?\d{3,4}-?\d{4}" /></Field>
            <Field label="주소" required><input required minLength={5} maxLength={300} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} placeholder="도로명 주소 + 상세 주소" /></Field>
            <Field label="배송 메모"><input maxLength={300} value={f.memo} onChange={(e) => setF({ ...f, memo: e.target.value })} /></Field>
            <dl className="sum">
              <div><dt>상품 금액</dt><dd>{won(items)}</dd></div>
              <div><dt>배송비</dt><dd>{ship ? won(ship) : '무료'}</dd></div>
              {disc > 0 && <div className="accent"><dt>첫 주문 10% 할인</dt><dd>−{won(disc)}</dd></div>}
              <div className="total"><dt>결제 예정 금액</dt><dd>{won(total)}</dd></div>
            </dl>
            <Button disabled={busy} className="full">{busy ? '주문 중…' : `${won(total)} 주문하기`}</Button>
            <p className="field-hint">주문 후 안내드리는 계좌로 입금하시면 결제 완료로 바뀌고 제작이 시작돼요.</p>
          </form>
        </div>
      )}
    </main>
  )
}
