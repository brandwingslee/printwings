import { useEffect, useState } from 'react'
import { supabase, errMsg, img, lines } from '../../supabase'
import { useUi } from '../../components/ui'
import { useSettings, loadFont } from '../../settings'
import { DEFAULTS, FONTS } from '../../defaults'
import { ImageInput, ListEditor, Counter } from './kit'

const TABS = [['theme', '테마 · 브랜드'], ['home', '홈 화면'], ['sections', '섹션 문구'], ['cs', '고객센터 · 푸터'], ['seo', 'SEO'], ['social', '소셜 미디어']]
const PRESETS = [
  ['기본 (오렌지)', { accent: '#ff5b2e', ink: '#141720', beige: '#f7f4ef' }],
  ['네이비 블루', { accent: '#2f6bff', ink: '#0f1b33', beige: '#f2f5fb' }],
  ['포레스트', { accent: '#1f9d6b', ink: '#13231c', beige: '#f2f6f1' }],
  ['로즈', { accent: '#e5487a', ink: '#24151c', beige: '#fbf3f5' }],
  ['모노', { accent: '#111111', ink: '#111111', beige: '#f4f4f4' }],
  ['퍼플', { accent: '#7a4dff', ink: '#1a1433', beige: '#f5f3fc' }],
]

export default function SiteEditor() {
  const { saved, reload, setPreview } = useSettings()
  const { toast } = useUi()
  const [d, setD] = useState(saved)
  const [tab, setTab] = useState('theme')
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => { if (!dirty) setD(saved) }, [saved]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPreview(dirty ? d : null) }, [d, dirty, setPreview])
  useEffect(() => () => setPreview(null), [setPreview])
  useEffect(() => { Object.keys(FONTS).forEach(loadFont) }, [])

  const up = (path, v) => {
    setDirty(true)
    setD((x) => {
      const keys = path.split('.'); const out = structuredClone(x); let o = out
      keys.slice(0, -1).forEach((k) => { o = o[k] })
      o[keys.at(-1)] = v
      return out
    })
  }
  const save = async () => {
    setBusy(true)
    const { error } = await supabase.from('site_settings').update({ data: d, updated_at: new Date().toISOString() }).eq('id', 1)
    setBusy(false)
    if (error) return toast(errMsg(error))
    await reload(); setDirty(false); toast('저장했어요. 방문자에게 바로 반영돼요.')
  }
  const revert = () => { setD(saved); setDirty(false); toast('저장 전 상태로 되돌렸어요.') }
  const resetAll = () => {
    if (!confirm('모든 사이트 설정을 처음 기본값으로 되돌릴까요? (저장을 눌러야 반영돼요)')) return
    setD(structuredClone(DEFAULTS)); setDirty(true)
  }

  const T = (path, label, opts = {}) => <Txt key={path} label={label} value={get(d, path)} onChange={(v) => up(path, v)} {...opts} />

  return (
    <>
      <div className="ahead">
        <div><h1>사이트 편집</h1><p className="muted">바꾸는 즉시 이 화면과 사이트 전체에 미리보기로 적용돼요. <b>저장</b>해야 방문자에게 보여요.</p></div>
        <div className="row-btns">
          {dirty && <button className="abtn ghost" onClick={revert}>되돌리기</button>}
          <a className="abtn ghost" href="/" target="_blank" rel="noreferrer">사이트 보기 ↗</a>
          <button className="abtn primary" onClick={save} disabled={busy || !dirty}>{busy ? '저장 중…' : dirty ? '저장' : '저장됨'}</button>
        </div>
      </div>
      <div className="chips sm" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'theme' && (
        <div className="agrid2">
          <div className="acard">
            <h2>색상</h2>
            <div className="presets">{PRESETS.map(([n, c]) => (
              <button key={n} onClick={() => { setDirty(true); setD((x) => ({ ...x, theme: { ...x.theme, ...c } })) }} title={n}>
                <span style={{ background: c.ink }} /><span style={{ background: c.accent }} /><span style={{ background: c.beige }} /><small>{n}</small>
              </button>))}</div>
            <Color label="포인트 색 (버튼 · 강조)" value={d.theme.accent} onChange={(v) => up('theme.accent', v)} />
            <Color label="기본 진한 색 (글자 · 어두운 배경)" value={d.theme.ink} onChange={(v) => up('theme.ink', v)} />
            <Color label="연한 배경 색" value={d.theme.beige} onChange={(v) => up('theme.beige', v)} />
            <h2>폰트</h2>
            <FontPick label="본문 폰트" value={d.theme.bodyFont} onChange={(v) => up('theme.bodyFont', v)} />
            <FontPick label="제목 폰트" value={d.theme.displayFont} onChange={(v) => up('theme.displayFont', v)} />
            <h2>버튼 모양</h2>
            <div className="seg">{[['pill', '알약형'], ['round', '둥근 사각'], ['square', '각진 사각']].map(([k, l]) => (
              <button key={k} className={d.theme.shape === k ? 'on' : ''} onClick={() => up('theme.shape', k)}>{l}</button>))}</div>
          </div>
          <div>
            <div className="acard">
              <h2>미리보기</h2>
              <div className="theme-prev">
                <div className="tp-top"><span className="tp-logo"><b>{d.brand.logoBold}</b> {d.brand.logoLight}</span><span>소식 · 마이페이지</span></div>
                <div className="tp-body">
                  <p className="eyebrow">{d.hero.eyebrow}</p>
                  <h3>{lines(d.hero.slides[0]?.title)}</h3>
                  <p>{lines(d.hero.slides[0]?.desc)}</p>
                  <div className="row-btns"><span className="btn btn-primary btn-sm"><span>{d.hero.primaryCta}</span></span><span className="btn btn-outline btn-sm"><span>{d.hero.secondaryCta}</span></span></div>
                </div>
                <div className="tp-band">{d.stats.slice(0, 3).map((s, i) => <span key={i}><b>{s.value}</b>{s.label}</span>)}</div>
              </div>
            </div>
            <div className="acard">
              <h2>브랜드</h2>
              {T('brand.name', '사이트 이름')}
              <div className="af2">{T('brand.logoBold', '로고 글자 (굵게)')}{T('brand.logoLight', '로고 글자 (얇게)')}</div>
              <div className="af"><span>로고 이미지 (선택 · 넣으면 기본 마크 대신 표시)</span><ImageInput value={d.brand.logoImage} onChange={(v) => up('brand.logoImage', v)} folder="brand" label="로고" /></div>
              {T('announce', '상단 안내 문구')}
            </div>
          </div>
        </div>
      )}

      {tab === 'home' && (
        <div className="stack">
          <div className="acard">
            <h2>메인 배너 (슬라이드)</h2>
            <div className="af2">{T('hero.eyebrow', '작은 머리글')}{T('hero.primaryCta', '주 버튼 글자')}{T('hero.secondaryCta', '보조 버튼 글자')}</div>
            <div className="af"><span>모든 슬라이드 공통 이미지 (선택 · 슬라이드 이미지가 없을 때 사용)</span><ImageInput value={d.hero.image} onChange={(v) => up('hero.image', v)} folder="hero" /></div>
            <ListEditor items={d.hero.slides} onChange={(v) => up('hero.slides', v)} max={8} newItem={{ title: '새 슬라이드 제목\n두 번째 줄', desc: '설명 문구', badge: '', image: '' }} title={(x, i) => `슬라이드 ${i + 1}`}
              fields={[{ k: 'title', label: '제목 (엔터로 줄바꿈)', type: 'textarea', wide: true }, { k: 'desc', label: '설명', type: 'textarea', wide: true }, { k: 'badge', label: '강조 배지 (선택, 예: 오늘 출고)' }, { k: 'image', label: '이 슬라이드 이미지 (비우면 기본 일러스트)', type: 'image', wide: true }]} />
            <h3>배너 아래 숫자</h3>
            <ListEditor items={d.hero.stats} onChange={(v) => up('hero.stats', v)} max={4} newItem={{ value: '0', label: '항목' }} title={(x) => x.label}
              fields={[{ k: 'value', label: '숫자' }, { k: 'label', label: '설명' }]} />
          </div>
          <div className="acard"><h2>진행 단계</h2>
            <ListEditor items={d.steps} onChange={(v) => up('steps', v)} max={6} newItem={{ title: '단계', desc: '설명' }} title={(x, i) => `${i + 1}. ${x.title}`}
              fields={[{ k: 'title', label: '제목' }, { k: 'desc', label: '설명', type: 'textarea', wide: true }]} /></div>
          <div className="acard"><h2>디자인 포트폴리오</h2>
            <ListEditor items={d.works} onChange={(v) => up('works', v)} max={6} newItem={{ image: '', title: '작업 이름', desc: '설명' }} title={(x) => x.title}
              fields={[{ k: 'title', label: '제목' }, { k: 'desc', label: '설명' }, { k: 'image', label: '이미지', type: 'image', wide: true }]} /></div>
          <div className="acard"><h2>디자인 의뢰 요금</h2>
            <ListEditor fixed items={d.plans} onChange={(v) => up('plans', v)} title={(x) => x.name}
              fields={[{ k: 'name', label: '이름' }, { k: 'price', label: '가격 표시' }, { k: 'desc', label: '설명', wide: true }]} /></div>
          <div className="acard"><h2>신뢰 지표</h2>
            <ListEditor items={d.stats} onChange={(v) => up('stats', v)} max={4} newItem={{ value: '0', label: '항목' }} title={(x) => x.label} fields={[{ k: 'value', label: '숫자' }, { k: 'label', label: '설명' }]} />
            <h3>보장 항목</h3>
            <ListEditor items={d.guarantees} onChange={(v) => up('guarantees', v)} max={4} newItem={{ title: '보장', desc: '설명' }} title={(x) => x.title} fields={[{ k: 'title', label: '제목' }, { k: 'desc', label: '설명' }]} />
            <h3>함께한 브랜드</h3>
            <ListEditor items={d.brands} onChange={(v) => up('brands', v)} max={10} newItem={{ name: 'BRAND', style: 'b-black' }} title={(x) => x.name}
              fields={[{ k: 'name', label: '이름' }, { k: 'style', label: '글꼴 스타일', type: 'select', options: [['b-black', '굵은 대문자'], ['b-bold', '굵게'], ['b-serif', '명조']] }]} />
          </div>
          <div className="acard"><h2>기업 · 단체 배너</h2>{T('b2b.eyebrow', '머리글')}{T('b2b.title', '제목', { area: true })}{T('b2b.sub', '설명')}</div>
        </div>
      )}

      {tab === 'sections' && (
        <div className="agrid2">
          {[['best', '베스트 상품'], ['process', '진행 단계'], ['design', '디자인 서비스'], ['trust', '신뢰 지표'], ['reviews', '리뷰'], ['news', '소식 · 블로그']].map(([k, l]) => (
            <div key={k} className="acard"><h2>{l}</h2>{T(`sections.${k}.eyebrow`, '머리글 (영문)')}{T(`sections.${k}.title`, '제목', { area: true })}{T(`sections.${k}.desc`, '설명', { area: true })}</div>
          ))}
        </div>
      )}

      {tab === 'cs' && (
        <div className="agrid2">
          <div className="acard"><h2>고객센터</h2>{T('cs.phone', '전화번호')}{T('cs.quotePhone', '견적문의 전화번호')}{T('cs.email', '문의 이메일')}{T('cs.hours', '운영 시간', { area: true })}
            {T('cs.bankName', '입금 은행')}{T('cs.bankAccount', '계좌번호')}{T('cs.bankHolder', '예금주')}
            <p className="field-hint">카카오톡 상담 버튼 주소는 ‘소셜 미디어’ 탭의 카카오톡 채널에 넣어 주세요.</p></div>
          <div className="acard"><h2>푸터</h2>{T('brand.footerCopy', '소개 문구', { area: true })}{T('footer.company', '사업자 정보', { area: true, rows: 4 })}</div>
        </div>
      )}

      {tab === 'seo' && (
        <div className="agrid2">
          <div className="acard">
            <h2>기본 검색 정보</h2>
            {T('seo.title', '사이트 제목 (검색 결과 · 브라우저 탭)', { max: 60 })}
            {T('seo.description', '사이트 설명', { area: true, max: 160 })}
            {T('seo.keywords', '키워드 (쉼표로 구분)')}
            <div className="af"><span>공유 이미지 (카카오톡 · 페이스북 미리보기, 1200×630 권장)</span><ImageInput value={d.seo.ogImage} onChange={(v) => up('seo.ogImage', v)} folder="seo" /></div>
          </div>
          <div>
            <div className="acard">
              <h2>미리보기</h2>
              <div className="serp"><small>{location.host}</small><b>{d.seo.title}</b><p>{d.seo.description}</p></div>
              <div className="og-card">
                {d.seo.ogImage ? <img src={img(d.seo.ogImage)} alt="" /> : <div className="og-ph">공유 이미지 없음</div>}
                <div><small>{location.host}</small><b>{d.seo.title}</b><p>{d.seo.description}</p></div>
              </div>
            </div>
            <div className="acard">
              <h2>검색엔진 등록</h2>
              <p className="muted small">네이버 서치어드바이저 · 구글 서치 콘솔에서 ‘HTML 태그’ 방식으로 받은 content 값만 붙여 넣으세요.</p>
              {T('seo.naverVerification', '네이버 사이트 확인 코드')}
              {T('seo.googleVerification', '구글 사이트 확인 코드')}
              <p className="field-hint">사이트맵 주소: <code>{location.origin}/sitemap.xml</code> — 두 서비스에 이 주소를 제출하면 새 글이 자동으로 알려져요.</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'social' && (
        <div className="acard narrow">
          <h2>소셜 미디어 연결</h2>
          <p className="muted small">주소를 넣은 항목만 푸터에 아이콘으로 보여요. 글 상세 페이지에는 페이스북 · X · 네이버 공유 버튼과 링크 복사가 자동으로 붙어요.</p>
          {T('social.instagram', '인스타그램', { ph: 'https://instagram.com/계정' })}
          {T('social.youtube', '유튜브', { ph: 'https://youtube.com/@채널' })}
          {T('social.blog', '네이버 블로그', { ph: 'https://blog.naver.com/아이디' })}
          {T('social.facebook', '페이스북', { ph: 'https://facebook.com/페이지' })}
          {T('social.x', 'X (트위터)', { ph: 'https://x.com/계정' })}
          {T('social.kakao', '카카오톡 채널 (상담 버튼에도 연결)', { ph: 'https://pf.kakao.com/_xxxx/chat' })}
        </div>
      )}

      <div className="reset-row"><button className="abtn ghost danger-t" onClick={resetAll}>모든 설정을 기본값으로 되돌리기</button></div>
    </>
  )
}

const get = (o, path) => path.split('.').reduce((a, k) => a?.[k], o) ?? ''

function Txt({ label, value, onChange, area, rows = 2, max, ph }) {
  return (
    <label className="af">
      <span>{label}</span>
      {area ? <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} />
        : <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} />}
      {max && <Counter value={value} max={max} />}
    </label>
  )
}

function Color({ label, value, onChange }) {
  return (
    <label className="af color-f">
      <span>{label}</span>
      <div><input type="color" value={value} onChange={(e) => onChange(e.target.value)} /><input value={value} onChange={(e) => onChange(e.target.value)} maxLength={7} aria-label={`${label} 코드`} /></div>
    </label>
  )
}

function FontPick({ label, value, onChange }) {
  return (
    <label className="af">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: `'${value}'` }}>
        {Object.keys(FONTS).map((f) => <option key={f} value={f} style={{ fontFamily: `'${f}'` }}>{f}</option>)}
      </select>
      <p className="font-sample" style={{ fontFamily: `'${value}'` }}>프린트윙스 디자인 · 인쇄 · 굿즈 Aa 123</p>
    </label>
  )
}
