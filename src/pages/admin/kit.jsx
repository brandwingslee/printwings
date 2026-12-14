import { useRef, useState } from 'react'
import { img, uploadImage, errMsg } from '../../supabase'
import { useUi } from '../../components/ui'

// 이미지: 업로드 또는 URL/파일명 입력
export function ImageInput({ value, onChange, folder = 'uploads', label = '이미지' }) {
  const { toast } = useUi()
  const ref = useRef()
  const [busy, setBusy] = useState(false)
  const pick = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    setBusy(true)
    try { onChange(await uploadImage(f, folder)); toast('이미지를 올렸어요.') } catch (err) { toast(errMsg(err)) }
    setBusy(false)
  }
  return (
    <div className="img-input">
      <div className="img-prev">{value ? <img src={img(value)} alt="" /> : <span>{label} 없음</span>}</div>
      <div className="img-ctl">
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="이미지 URL 또는 업로드" aria-label={`${label} 주소`} />
        <div className="row-btns">
          <button type="button" className="abtn" onClick={() => ref.current.click()} disabled={busy}>{busy ? '올리는 중…' : '업로드'}</button>
          {value && <button type="button" className="abtn ghost" onClick={() => onChange('')}>지우기</button>}
        </div>
        <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
      </div>
    </div>
  )
}

// 반복 항목 편집 (슬라이드, 단계, 통계 등)
export function ListEditor({ items, onChange, fields, newItem, fixed, max = 12, title = (x, i) => `${i + 1}` }) {
  const set = (i, k, v) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const move = (i, d) => { const a = [...items]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a) }
  return (
    <div className="list-ed">
      {items.map((it, i) => (
        <div key={i} className="list-item">
          <div className="list-item-head">
            <b>{title(it, i)}</b>
            {!fixed && <span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="위로">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="아래로">↓</button>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="삭제">삭제</button>
            </span>}
          </div>
          <div className="list-fields">
            {fields.map((f) => (
              <label key={f.k} className={`af ${f.wide ? 'wide' : ''}`}>
                <span>{f.label}</span>
                {f.type === 'image' ? <ImageInput value={it[f.k]} onChange={(v) => set(i, f.k, v)} />
                  : f.type === 'textarea' ? <textarea rows={f.rows || 2} value={it[f.k] || ''} onChange={(e) => set(i, f.k, e.target.value)} />
                  : f.type === 'select' ? <select value={it[f.k] || ''} onChange={(e) => set(i, f.k, e.target.value)}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  : <input value={it[f.k] || ''} onChange={(e) => set(i, f.k, e.target.value)} />}
              </label>
            ))}
          </div>
        </div>
      ))}
      {!fixed && items.length < max && <button type="button" className="abtn ghost" onClick={() => onChange([...items, { ...newItem }])}>+ 항목 추가</button>}
    </div>
  )
}

export function Pill({ children, tone = '' }) { return <span className={`apill ${tone}`}>{children}</span> }

export function Empty({ children = '아직 데이터가 없어요.' }) { return <p className="aempty">{children}</p> }

export const dt = (d) => (d ? new Date(d).toLocaleString('ko-KR', { year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-')

export function Counter({ value = '', max }) {
  const n = (value || '').length
  return <small className={`counter ${n > max ? 'over' : ''}`}>{n}/{max}</small>
}
