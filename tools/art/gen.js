// PRINT WINGS 하위 메뉴용 오리지널 일러스트 (SVG) — 외부 이미지 없이 직접 그림
const C = { ink: '#1d2a5c', ink2: '#33458a', or: '#ff5b2e', or2: '#ff8f66', ye: '#f6b93b', cr: '#f7f1e7', wh: '#fffdf8', kr: '#c99d6e', kr2: '#a97e50', pe: '#f6d3c0', mint: '#a8d8c4', sky: '#c3d9ec', pink: '#f5bccb', sil: '#d9dde4' }
const T = (x, y, r = 0, s = 1) => `transform="translate(${x} ${y}) rotate(${r}) scale(${s})"`
const R = (x, y, w, h, rx, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`
const Ci = (x, y, r, f, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex}/>`
const Tx = (x, y, s, t, f = C.ink, w = 700, ex = '') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" font-family="'42dot Sans','Noto Sans KR',sans-serif" ${ex}>${t}</text>`
const lines = (x, y, w, n, f = '#d8d2c8', h = 7, gap = 15) => Array.from({ length: n }, (_, i) => R(x, y + i * gap, w * [1, .86, .94, .7, .9, .6][i % 6], h, h / 2, f)).join('')
const leaf = (c) => `<path d="M-50 22 C-52 -28 -4 -58 50 -50 C52 2 12 52 -50 22Z" fill="${c}"/>`
const blob = (c) => `<path d="M-40 -10 C-42 -46 8 -52 24 -26 C46 -32 58 4 36 20 C32 50 -8 52 -16 30 C-46 42 -58 14 -40 -10Z" fill="${c}"/>`
const sun = (c) => Ci(0, 0, 22, c) + Array.from({ length: 10 }, (_, i) => `<rect x="-4" y="-46" width="8" height="16" rx="4" fill="${c}" transform="rotate(${i * 36})"/>`).join('')
const wave = (c, w = 10) => `<path d="M-50 0 q12.5 -18 25 0 t25 0 t25 0 t25 0" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`
const mark = (c1 = C.or, c2 = C.ink) => `<g>${`<path d="M-26 8 C-26 -16 -2 -30 24 -26 C25 -2 6 22 -26 8Z" fill="${c1}"/>`}<circle cx="16" cy="16" r="9" fill="${c2}"/></g>`
const holo = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1e8"/><stop offset=".25" stop-color="#c7e8ff"/><stop offset=".5" stop-color="#fff4b8"/><stop offset=".75" stop-color="#d4c4ff"/><stop offset="1" stop-color="#b8ffe6"/></linearGradient>`
const gold = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e7a8"/><stop offset=".45" stop-color="#d4a640"/><stop offset=".6" stop-color="#fff1bf"/><stop offset="1" stop-color="#b8862a"/></linearGradient>`
const metal = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#eef0f4"/><stop offset=".4" stop-color="#b9bec8"/><stop offset=".55" stop-color="#f4f6f9"/><stop offset="1" stop-color="#9aa0ac"/></linearGradient>`

function bg(c, w, h) {
  return `<rect width="${w}" height="${h}" fill="${c}"/><rect width="${w}" height="${h}" fill="url(#vig)"/><rect width="${w}" height="${h}" filter="url(#noise)"/>`
}
const svg = (bgc, body, defs = '', w = 600, h = 600) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${bg(bgc, w, h)}${body}</svg>`
const card = (w, h, f, inner = '', rx = 6) => `<g filter="url(#sh)">${R(-w / 2, -h / 2, w, h, rx, f)}</g>${inner}`

const ART = {
  /* ---------------- 명함 ---------------- */
  'nc-basic': () => svg('#f3dccb',
    `<g ${T(220, 330, -14)}>${[16, 12, 8, 4].map((o) => R(-120 + o, -72 + o, 240, 144, 5, o % 8 ? '#efe6d8' : '#e4d8c6', 'filter="url(#sh2)"')).join('')}${card(240, 144, C.ink, `<g ${T(-78, -14, 0, 1.2)}>${mark()}</g>${Tx(-40, -8, 20, 'PRINT WINGS', C.wh)}${Tx(-40, 16, 11, 'Brand Designer', '#aeb6d6', 400)}`)}</g>
     <g ${T(390, 250, 10)}>${card(240, 144, C.wh, `${Tx(-96, -30, 18, '김윙스', C.ink)}${Tx(-96, -10, 10, 'Creative Director', C.or, 700)}${lines(-96, 18, 120, 3, '#d9d3ca', 5, 12)}<g ${T(78, 40, 0, .8)}>${mark()}</g>`)}</g>`),
  'nc-foil': () => svg('#e7ddd0',
    `<g ${T(230, 300, -10)}>${card(250, 150, C.ink, `<g ${T(-70, -10, 0, 1.5)}><path d="M-26 8 C-26 -16 -2 -30 24 -26 C25 -2 6 22 -26 8Z" fill="url(#gd)"/><circle cx="16" cy="16" r="9" fill="url(#gd)"/></g>${Tx(-20, 0, 20, 'WINGS', 'url(#gd)', 900, 'letter-spacing="3"')}${Tx(-20, 22, 10, 'Gold foil · 금박', '#c9b680', 400)}`)}</g>
     <g ${T(380, 330, 8)}>${card(250, 150, '#f4efe6', `<g ${T(0, -10, 0, 1.6)} opacity=".9"><path d="M-26 8 C-26 -16 -2 -30 24 -26 C25 -2 6 22 -26 8Z" fill="#f4efe6" stroke="#fff" stroke-width="2.5" transform="translate(-1 -1)"/><path d="M-26 8 C-26 -16 -2 -30 24 -26 C25 -2 6 22 -26 8Z" fill="none" stroke="#d6cbb8" stroke-width="2.5" transform="translate(1 1)"/></g>${Tx(-36, 52, 11, 'EMBOSSED · 형압', '#b7a98f', 700, 'letter-spacing="1"')}`)}</g>
     <g ${T(470, 140, 30)} filter="url(#sh2)">${R(-6, -60, 12, 120, 6, C.ink2)}${R(-6, 40, 12, 22, 3, 'url(#gd)')}</g>`,
    gold('gd')),
  'nc-clear': () => svg('#cfd8e6',
    `${[0, 1, 2, 3, 4].map((i) => `<g ${T(120 + i * 100, 120 + (i % 2) * 340, i * 20, .9)} opacity=".55">${[leaf(C.or), blob(C.ye), sun(C.or2), blob(C.ink2), leaf(C.ye)][i]}</g>`).join('')}
     <g ${T(230, 280, -12)}><g filter="url(#sh)"><rect x="-125" y="-75" width="250" height="150" rx="12" fill="#ffffff" fill-opacity=".38" stroke="#fff" stroke-width="2"/></g>${Tx(-100, -30, 20, 'CLEAR CARD', C.ink)}${Tx(-100, -10, 11, '투명 PET 명함', C.ink2, 400)}<g ${T(80, 40, 0, 1.2)}>${mark()}</g><rect x="-125" y="-75" width="250" height="40" rx="12" fill="#fff" opacity=".25"/></g>
     <g ${T(380, 360, 9)}>${card(250, 150, 'url(#mt)', `${Tx(-100, -26, 20, 'METAL', '#5d636e', 900, 'letter-spacing="4"')}${Tx(-100, -6, 10, 'Stainless · 메탈 명함', '#6e7480', 400)}${lines(-100, 30, 110, 2, '#8f96a2', 4, 12)}<g ${T(82, 36, 0, .9)} opacity=".7">${mark('#7c828e', '#5d636e')}</g>`, 12)}</g>`,
    metal('mt')),
  'nc-coupon': () => svg('#f8e2a8',
    `<g ${T(300, 300, -6)}>${card(380, 230, C.wh, `${R(-190, -115, 380, 56, 6, C.or)}${Tx(-170, -80, 22, 'COFFEE STAMP', C.wh, 900)}${Tx(80, -80, 12, '10잔 = 1잔 무료', C.wh, 500)}${Array.from({ length: 10 }, (_, i) => { const x = -140 + (i % 5) * 70, y = -18 + Math.floor(i / 5) * 72; return Ci(x, y, 26, 'none', `stroke="#e6ddd0" stroke-width="3" stroke-dasharray="5 5"`) + (i < 6 ? `<g ${T(x, y, i * 23, .55)}>${i % 2 ? sun(C.or) : leaf(C.ink)}</g>` : '') }).join('')}`)}</g>
     <g ${T(500, 470, 0)} filter="url(#sh)"><rect x="-26" y="-70" width="52" height="64" rx="18" fill="#7b4b2a"/><rect x="-42" y="-10" width="84" height="26" rx="6" fill="#3b2a1f"/><rect x="-38" y="14" width="76" height="10" rx="3" fill="${C.or}"/></g>`),

  /* ---------------- 스티커 ---------------- */
  'st-diecut': () => svg('#f9d9c7',
    [[170, 190, -12, 1.7, blob(C.ink)], [410, 200, 14, 1.5, sun(C.or)], [200, 420, 8, 1.6, leaf(C.or)], [420, 420, -10, 1.6, `<path d="M0 -48 L14 -14 L50 -12 L22 10 L32 46 L0 26 L-32 46 L-22 10 L-50 -12 L-14 -14Z" fill="${C.ye}"/>`]]
      .map(([x, y, r, s, m]) => `<g ${T(x, y, r, s)}><g filter="url(#sh2)"><g stroke="#fff" stroke-width="16" stroke-linejoin="round">${m.replace(/fill="[^"]+"/g, 'fill="#fff"')}</g></g>${m}<g stroke="#e7cfc0" stroke-width="1.4" stroke-dasharray="4 4" fill="none" transform="scale(1.18)">${m.replace(/fill="[^"]+"/g, 'fill="none"')}</g></g>`).join('')),
  'st-holo': () => svg('#ded6ef',
    `<g ${T(300, 300, -8)}><g filter="url(#sh)">${R(-200, -160, 400, 320, 12, '#ffffff', 'fill-opacity=".55" stroke="#fff" stroke-width="2"')}</g>
      ${[[-110, -70, 62], [30, -80, 48], [130, -40, 40], [-60, 60, 52], [80, 70, 64]].map(([x, y, r], i) => `<g filter="url(#sh2)">${Ci(x, y, r, 'url(#hl)')}</g>${Ci(x, y, r, '#fff', 'opacity=".25" clip-path="none"')}<g ${T(x, y, i * 30, r / 70)}>${[blob('#ffffffaa'), wave('#ffffffcc', 8), sun('#ffffffaa'), leaf('#ffffffaa'), blob('#ffffffaa')][i]}</g><path d="M${x - r * .6} ${y - r * .5} A ${r} ${r} 0 0 1 ${x + r * .2} ${y - r * .8}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}</g>`,
    holo('hl')),
  'st-roll': () => svg('#efe2cf',
    `<g filter="url(#sh)">${Ci(220, 300, 150, C.wh)}</g>${[140, 120, 100, 80, 60].map((r, i) => Ci(220, 300, r, 'none', `stroke="${i % 2 ? '#efe7da' : '#e6dccc'}" stroke-width="3"`)).join('')}${Ci(220, 300, 48, C.kr)}${Ci(220, 300, 34, '#efe2cf')}
     <g filter="url(#sh2)">${R(220, 150, 380, 120, 0, C.wh)}</g>${[0, 1, 2].map((i) => `<g ${T(300 + i * 115, 210)}>${R(-48, -46, 96, 92, 14, [C.or, C.ink, C.ye][i])}<g ${T(0, -6, 0, .55)}>${[leaf(C.wh), sun(C.ye), blob(C.ink)][i]}</g>${R(-30, 26, 60, 7, 3, '#ffffff88')}</g>`).join('')}`),
  'st-seal': () => svg('#f3ece1',
    `<g ${T(300, 310, -8)}>${card(340, 240, C.kr, `${R(-170, -120, 340, 240, 6, 'url(#kraftL)')}${R(-36, -120, 72, 240, 0, C.ink)}${R(-36, -120, 72, 240, 0, '#ffffff', 'opacity=".06"')}${Tx(-14, -30, 13, 'P', C.wh, 900)}${Tx(-14, -12, 13, 'W', C.wh, 900)}<g filter="url(#sh2)">${Ci(0, 60, 46, C.or)}</g>${Ci(0, 60, 38, 'none', 'stroke="#fff" stroke-width="2" stroke-dasharray="3 4"')}<g ${T(0, 60, 0, .9)}>${mark(C.wh, C.ink)}</g>`)}</g>
     <g ${T(480, 140, 20)} filter="url(#sh2)">${Ci(0, 0, 40, C.ye)}${Tx(-26, 6, 15, 'THANK', C.ink, 900)}</g>`,
    `<linearGradient id="kraftL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6ad80"/><stop offset="1" stop-color="#b98b5b"/></linearGradient>`),

  /* ---------------- 카드·엽서 ---------------- */
  'cd-invite': () => svg('#f6dfe2',
    `<g ${T(300, 360, -4)}><g filter="url(#sh)">${R(-200, -40, 400, 200, 6, '#efe5d6')}</g>
      <g ${T(0, -90, 3)}>${card(300, 230, C.wh, `${R(-130, -95, 260, 190, 2, 'none', 'stroke="#d9c49a" stroke-width="1.5"')}${Tx(-62, -40, 13, 'WEDDING INVITATION', '#b39257', 700, 'letter-spacing="2"')}${Tx(-48, 4, 30, '윙 &amp; 스', C.ink, 700, `font-family="'Noto Serif KR',serif"`)}${lines(-70, 28, 140, 2, '#e3dccf', 5, 12)}<g ${T(0, 72, 0, .35)}>${leaf('#d9b87a')}</g>`)}</g>
      <path d="M-200 -40 L0 90 L200 -40 L200 160 L-200 160Z" fill="#f4ecdf" filter="url(#sh2)"/><path d="M-200 160 L-40 50 M200 160 L40 50" stroke="#e3d6c3" stroke-width="2"/>
      <g ${T(0, 92)} filter="url(#sh2)"><path d="M0 -34 C20 -34 36 -18 34 0 C40 18 20 36 0 34 C-22 38 -36 18 -34 0 C-38 -20 -20 -36 0 -34Z" fill="#b8323a"/>${Ci(0, 0, 20, 'none', 'stroke="#d4545b" stroke-width="3"')}${Tx(-9, 7, 18, 'W', '#ffd6d6', 900)}</g></g>`),
  'cd-thanks': () => svg('#dbe6d8',
    `<g ${T(300, 300, -5)}><g filter="url(#sh)">${R(-210, -140, 210, 280, 4, '#fbf7ef')}${R(0, -140, 210, 280, 4, C.wh)}</g>${R(-2, -140, 4, 280, 0, '#e8e0d2')}
      <g ${T(-105, -20, 0, 1.3)}>${leaf(C.or)}</g><g ${T(-140, 70, 30, .6)}>${leaf('#7fb39a')}</g><g ${T(-60, 80, -20, .5)}>${sun(C.ye)}</g>
      ${Tx(40, -30, 38, 'Thank', C.ink, 700, `font-family="'Noto Serif KR',serif" font-style="italic"`)}${Tx(70, 14, 38, 'you!', C.or, 700, `font-family="'Noto Serif KR',serif" font-style="italic"`)}${lines(40, 50, 140, 3, '#e5ded2', 5, 14)}</g>
     <g ${T(470, 480, -25)} filter="url(#sh2)">${R(-60, -40, 120, 80, 4, '#f3e3c8')}<path d="M-60 -40 L0 8 L60 -40" stroke="#dcc8a6" stroke-width="2" fill="none"/></g>`),
  'cd-tag': () => svg('#f2e9dc',
    [[200, 300, -14, C.kr, 'SALE', C.wh], [320, 330, 4, C.ink, 'NEW', C.ye], [440, 290, 16, C.or, '30%', C.wh]].map(([x, y, r, f, t, tc]) => `<g ${T(x, y, r)}><path d="M0 -190 C-30 -150 30 -140 0 -110" stroke="#8a6a4a" stroke-width="2.5" fill="none"/><g filter="url(#sh)"><path d="M-55 -95 L-20 -125 L20 -125 L55 -95 L55 120 L-55 120Z" fill="${f}"/></g>${Ci(0, -100, 9, '#f2e9dc')}${Ci(0, -100, 9, 'none', 'stroke="#fff" stroke-opacity=".6" stroke-width="3"')}${Tx(-36, 10, 28, t, tc, 900)}${lines(-34, 40, 68, 3, '#ffffff55', 5, 13)}<g ${T(0, 98, 0, .3)}>${mark(tc, tc)}</g></g>`).join('')),
  'cd-calendar': () => svg('#efe4d4',
    `<g ${T(260, 300, -3)}>${card(320, 380, C.wh, `${R(-160, -190, 320, 120, 6, C.or)}<g ${T(90, -130, 0, 1.2)}>${sun(C.ye)}</g>${Tx(-130, -112, 64, '12', C.wh, 900)}${Tx(-130, -88, 13, 'DECEMBER 2027', C.wh, 700, 'letter-spacing="2"')}${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => Tx(-128 + i * 40, -40, 12, d, i ? C.ink : C.or, 700)).join('')}${Array.from({ length: 31 }, (_, i) => { const c = (i + 3) % 7, r = Math.floor((i + 3) / 7); return (i === 24 ? Ci(-123 + c * 40, -12 + r * 36, 14, C.or) : '') + Tx(-130 + c * 40 - (i > 8 ? 3 : 0), -7 + r * 36, 13, i + 1, i === 24 ? C.wh : c ? '#4a4f5c' : C.or, 500) }).join('')}`)}${Array.from({ length: 9 }, (_, i) => Ci(-128 + i * 32, -186, 6, '#3b3f4a')).join('')}</g>
     <g ${T(470, 400, 10)}>${card(150, 210, C.ink, `${R(52, -105, 14, 210, 0, C.or)}<g ${T(-12, -20, 0, .9)}>${blob(C.ye)}</g>${Tx(-50, 60, 16, 'DIARY', C.wh, 900, 'letter-spacing="2"')}${Tx(-50, 78, 11, '2027', '#aeb6d6', 500)}`, 8)}</g>`),

  /* ---------------- 포스터·전단 ---------------- */
  'ps-flyer': () => svg('#d9e2ec',
    [[-14, 210, 300, '#fff', C.ink], [6, 330, 290, C.ye, C.ink], [18, 420, 320, C.or, C.wh]].map(([r, x, y, f, t], i) => `<g ${T(x, y, r)}>${card(220, 310, f, `${R(-90, -135, 180, 120, 4, i === 2 ? C.ink : i === 1 ? C.or : C.pe)}<g ${T(i ? 30 : -20, -75, i * 40, 1.1)}>${[blob(C.or), sun(C.ye), leaf(C.or)][i]}</g>${Tx(-90, 22, 34, ['OPEN', 'SALE', 'EVENT'][i], t, 900)}${Tx(-90, 46, 13, ['신규 오픈 안내', '최대 50% 할인', '12.24 — 12.31'][i], t, 500)}${lines(-90, 70, 150, 4, i === 2 ? '#ffffff66' : '#00000018', 6, 14)}`, 2)}</g>`).join('')),
  'ps-book': () => svg('#ece3d6',
    `<g ${T(190, 260, -10)}>${card(210, 280, C.ink, `${R(-105, -140, 10, 280, 0, '#162048')}<g ${T(10, -40, 0, 1.6)}>${leaf(C.or)}</g><g ${T(50, 10, 0, .7)}>${sun(C.ye)}</g>${Tx(-80, 80, 24, 'CATALOG', C.wh, 900, 'letter-spacing="2"')}${Tx(-80, 102, 12, '2027 COLLECTION', '#aeb6d6', 500)}`, 4)}</g>
     <g ${T(390, 380, 6)}><g filter="url(#sh)"><path d="M-190 -120 Q-95 -134 0 -118 L0 132 Q-95 116 -190 130Z" fill="${C.wh}"/><path d="M190 -120 Q95 -134 0 -118 L0 132 Q95 116 190 130Z" fill="#fbf8f2"/></g>${R(-170, -100, 150, 110, 4, C.pe)}<g ${T(-95, -45, 0, 1)}>${blob(C.or)}</g>${lines(-170, 30, 150, 5, '#e2dbcf', 6, 14)}${Tx(18, -82, 20, 'Our Story', C.ink, 900)}${lines(18, -60, 150, 4, '#e2dbcf', 6, 14)}${R(18, 10, 150, 90, 4, C.sky)}<g ${T(93, 55, 0, .8)}>${wave(C.ink)}</g>${R(-2, -118, 4, 250, 0, '#00000010')}</g>`),
  'ps-menu': () => svg('#e9d3bd',
    `<g ${T(230, 300, -4)}>${card(270, 400, '#24304f', `${Tx(-60, -140, 40, 'MENU', C.ye, 900, 'letter-spacing="6"')}${R(-100, -122, 200, 2, 1, '#ffffff44')}${['아메리카노', '카페라떼', '바닐라라떼', '콜드브루', '말차라떼', '크로플'].map((m, i) => Tx(-100, -84 + i * 42, 15, m, C.wh, 500) + `<line x1="${-100 + m.length * 15 + 6}" y1="${-88 + i * 42}" x2="62" y2="${-88 + i * 42}" stroke="#ffffff44" stroke-dasharray="2 4"/>` + Tx(68, -84 + i * 42, 14, ['4.5', '5.0', '5.5', '5.0', '5.8', '6.5'][i], C.ye, 700)).join('')}<g ${T(70, 160, 0, .5)}>${leaf(C.or)}</g>`)}</g>
     <g ${T(460, 420)} filter="url(#sh)">${Ci(0, 0, 80, '#f8f5f0')}${Ci(0, 0, 58, '#7a4a2a')}${Ci(0, 0, 52, '#c69469')}<path d="M0 -30 C18 -10 18 10 0 30 C-18 10 -18 -10 0 -30Z" fill="#f3e2cc"/><path d="M0 -14 C8 -4 8 4 0 14 C-8 4 -8 -4 0 -14Z" fill="#c69469"/>${R(76, -12, 30, 24, 12, '#f8f5f0')}</g>
     <g ${T(470, 150, 18)} filter="url(#sh2)">${R(-60, -40, 120, 80, 6, C.or)}${Tx(-44, -4, 16, 'TODAY', C.wh, 900)}${Tx(-44, 18, 11, '오늘의 디저트', C.wh, 400)}</g>`),

  /* ---------------- 봉투·서식 ---------------- */
  'ev-envelope': () => svg('#e5e9ee',
    `<g ${T(260, 270, -8)}>${card(340, 240, '#d1a675', `<path d="M-170 -120 L0 10 L170 -120" fill="#c4975f" stroke="#b78852" stroke-width="2"/>${Ci(0, 10, 16, C.or)}${R(-140, 50, 120, 50, 4, '#fff8')}${lines(-130, 62, 90, 2, '#a9824f', 5, 14)}${Tx(60, 96, 14, 'A4 · 대봉투', '#7a5a33', 700)}`, 4)}</g>
     <g ${T(410, 410, 9)}>${card(240, 140, C.wh, `<path d="M-120 -70 L0 10 L120 -70" fill="none" stroke="#ece6dc" stroke-width="2"/><g ${T(-86, -40, 0, .7)}>${mark()}</g>${Tx(-60, -36, 13, 'PRINT WINGS', C.ink, 900)}${lines(10, 20, 90, 3, '#e3ddd3', 5, 12)}${R(80, -58, 28, 34, 2, C.or, 'opacity=".9"')}`, 3)}</g>`),
  'ev-letterhead': () => svg('#ece6dc',
    `<g ${T(270, 300, -6)}>${card(300, 420, C.wh, `${R(-150, -210, 300, 10, 0, C.or)}<g ${T(-110, -160, 0, 1)}>${mark()}</g>${Tx(-80, -156, 18, 'PRINT WINGS', C.ink, 900)}${Tx(-80, -138, 10, 'Seoul · printwings.kr', '#8b8f9c', 400)}${lines(-115, -100, 230, 6, '#e3ddd3', 6, 16)}${lines(-115, 10, 230, 6, '#e3ddd3', 6, 16)}<path d="M-110 140 C-90 118 -70 150 -50 128 S-20 140 0 132" stroke="${C.ink}" stroke-width="2.4" fill="none"/>${R(-150, 196, 300, 14, 0, C.ink)}`, 2)}</g>
     <g ${T(470, 380, 34)} filter="url(#sh2)">${R(-9, -140, 18, 230, 9, C.ink)}${R(-9, -140, 18, 40, 9, '#c9a24a')}<path d="M-9 90 L0 120 L9 90Z" fill="#c9a24a"/></g>`),
  'ev-ncr': () => svg('#dde4ea',
    `<g ${T(300, 310, -6)}>${[['#f6c9d2', 26], ['#fbe9a6', 13], [C.wh, 0]].map(([f, o]) => `<g ${T(o, -o)}>${card(320, 400, f, '', 2)}</g>`).join('')}
      ${Tx(-130, -150, 22, '거 래 명 세 서', C.ink, 900)}${R(-130, -138, 260, 2, 0, C.ink)}${Array.from({ length: 9 }, (_, i) => R(-130, -110 + i * 28, 260, 1.5, 0, '#c9ced8')).join('')}${[-60, 20, 80].map((x) => R(x, -110, 1.5, 224, 0, '#c9ced8')).join('')}${Array.from({ length: 6 }, (_, i) => R(-124, -100 + i * 28, 40 + (i % 3) * 14, 7, 3, '#7d8aa8') + R(26, -100 + i * 28, 30, 7, 3, '#7d8aa8')).join('')}${R(-130, 140, 260, 34, 2, '#eef1f6')}${Tx(-120, 163, 14, '합계', C.ink, 700)}${Tx(60, 163, 14, '₩ 128,000', C.or, 900)}</g>`),
  'ev-receipt': () => svg('#e9e2d8',
    `<g ${T(210, 300, -7)}>${card(290, 400, C.wh, `${Tx(-80, -150, 24, '계 약 서', C.ink, 900)}${lines(-115, -110, 230, 6, '#e3ddd3', 6, 16)}${lines(-115, -6, 230, 5, '#e3ddd3', 6, 16)}${Tx(-115, 118, 12, '(갑)', '#555', 500)}${Tx(30, 118, 12, '(을)', '#555', 500)}<path d="M-80 120 C-64 104 -50 128 -34 110" stroke="${C.ink}" stroke-width="2" fill="none"/><g ${T(90, 112)} opacity=".85">${Ci(0, 0, 26, 'none', 'stroke="#d33" stroke-width="4"')}${Tx(-14, 6, 16, '인', '#d33', 900)}</g>`, 2)}</g>
     <g ${T(430, 300, 8)} filter="url(#sh)"><path d="M-80 -200 L80 -200 L80 200 ${Array.from({ length: 10 }, (_, i) => `L${80 - i * 16 - 8} 190 L${80 - i * 16 - 16} 200`).join(' ')} Z" fill="#fdfcf8"/></g><g ${T(430, 300, 8)}>${Tx(-40, -160, 16, 'RECEIPT', C.ink, 900)}${Array.from({ length: 8 }, (_, i) => R(-60, -128 + i * 26, 70, 6, 3, '#cfd2d9') + R(30, -128 + i * 26, 30, 6, 3, '#cfd2d9')).join('')}${R(-60, 90, 120, 2, 0, '#333')}${Tx(-60, 118, 14, 'TOTAL', C.ink, 900)}${Tx(10, 118, 14, '45,000', C.or, 900)}${Array.from({ length: 22 }, (_, i) => R(-60 + i * 5.5, 140, i % 3 ? 2 : 3.5, 30, 0, '#222')).join('')}</g>`),

  /* ---------------- 패키지 ---------------- */
  'pk-bag': () => svg('#f1dfcf',
    `<g ${T(260, 330, -3)}><path d="M-50 -130 C-50 -210 50 -210 50 -130" stroke="#3a2a1f" stroke-width="7" fill="none"/><g filter="url(#sh)"><path d="M-130 -130 L130 -130 L140 170 L-140 170Z" fill="${C.or}"/></g><path d="M-130 -130 L130 -130 L131 -110 L-131 -110Z" fill="#00000014"/>${Ci(-50, -116, 5, '#3a2a1f')}${Ci(50, -116, 5, '#3a2a1f')}<g ${T(0, 10, 0, 2)}>${mark(C.wh, C.ink)}</g>${Tx(-62, 110, 22, 'PRINT WINGS', C.wh, 900)}</g>
     <g ${T(450, 380, 6)}><path d="M-30 -90 C-30 -140 30 -140 30 -90" stroke="#a98055" stroke-width="5" fill="none"/><g filter="url(#sh)"><path d="M-80 -90 L80 -90 L86 120 L-86 120Z" fill="${C.kr}"/></g>${Ci(-30, -78, 4, '#6b4a2a')}${Ci(30, -78, 4, '#6b4a2a')}<g ${T(0, 10, 0, 1)}>${sun(C.wh)}</g></g>`),
  'pk-mailer': () => svg(C.or,
    `<g ${T(300, 320)}><g filter="url(#sh)">${R(-210, -170, 420, 330, 6, '#c69a68')}</g>${R(-210, -230, 420, 70, 4, '#d4aa7b')}${R(-196, -156, 392, 302, 4, '#b98a58')}
      <path d="M-190 -150 L-60 -150 L-20 140 L-190 140Z" fill="#fff6ea"/><path d="M-60 -150 L190 -150 L190 140 L-20 140Z" fill="#fbeedd"/><path d="M-120 -150 L-40 140" stroke="#efe0cb" stroke-width="2"/>
      <g ${T(60, -10, -8)}>${card(170, 120, C.ink, `<g ${T(-40, 0, 0, 1.2)}>${mark()}</g>${Tx(-10, 8, 16, 'HELLO', C.wh, 900)}`, 4)}</g><g ${T(-110, 60, 10)} filter="url(#sh2)">${Ci(0, 0, 44, C.ye)}<g ${T(0, 0, 0, .7)}>${blob(C.ink)}</g></g>
      ${R(-50, -230, 100, 70, 0, '#e2c094', 'opacity=".7"')}</g>`),
  'pk-pouch': () => svg('#e3ecdf',
    `<g ${T(240, 330, -4)}><g filter="url(#sh)"><path d="M-110 -170 L110 -170 L118 140 C80 170 -80 170 -118 140Z" fill="${C.ink}"/></g>${R(-110, -170, 220, 24, 2, '#2a3973')}${R(-110, -142, 220, 4, 2, '#ffffff33')}<g ${T(0, -30, 0, 1.8)}>${leaf(C.or)}</g>${Tx(-58, 70, 22, 'GRANOLA', C.wh, 900)}${Tx(-28, 92, 12, 'NET 300g', '#aeb6d6', 500)}${R(-60, 108, 120, 22, 11, C.ye)}${Tx(-38, 124, 12, 'ORGANIC', C.ink, 900)}</g>
     <g ${T(450, 300, 8)}><g filter="url(#sh)">${R(-70, -200, 140, 400, 4, C.wh)}</g>${Array.from({ length: 12 }, (_, i) => `<g ${T(-35 + (i % 2) * 70, -170 + Math.floor(i / 2) * 68, i * 30, .42)}>${i % 3 ? leaf(i % 2 ? C.or : C.ink) : sun(C.ye)}</g>`).join('')}</g>
     <g ${T(450, 520)} filter="url(#sh2)"><ellipse cx="0" cy="0" rx="82" ry="34" fill="#f7f1e7"/><ellipse cx="0" cy="0" rx="20" ry="9" fill="#d8cdbb"/></g>`),

  /* ---------------- 굿즈 ---------------- */
  'gd-keyring': () => svg('#cfe0ef',
    `<g ${T(220, 290, -12)}>${Ci(0, -150, 26, 'none', 'stroke="#aab1bd" stroke-width="6"')}${[0, 1, 2].map((i) => `<ellipse cx="0" cy="${-112 + i * 18}" rx="6" ry="10" fill="none" stroke="#9aa1ad" stroke-width="4"/>`).join('')}<g filter="url(#sh)"><path d="M-80 -40 C-100 -90 -20 -110 10 -80 C60 -110 110 -60 80 -10 C110 40 50 110 0 80 C-50 120 -110 50 -80 -40Z" fill="#ffffff" fill-opacity=".6" stroke="#fff" stroke-width="3"/></g><g ${T(0, 0, 0, 1.4)}>${blob(C.or)}</g>${Ci(0, -74, 8, '#cfe0ef', 'stroke="#fff" stroke-width="3"')}<path d="M-60 -50 C-50 -70 -30 -80 -10 -80" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9"/></g>
     ${[[420, 190, C.ink, sun(C.ye)], [470, 380, C.ye, leaf(C.or)], [330, 470, C.or, blob(C.wh)]].map(([x, y, f, m], i) => `<g ${T(x, y, i * 15)}><g filter="url(#sh)">${Ci(0, 0, 66, f)}</g>${Ci(0, 0, 66, 'url(#pinShine)')}<g ${T(0, 0, 0, .8)}>${m}</g></g>`).join('')}`,
    `<radialGradient id="pinShine" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></radialGradient>`),
  'gd-note': () => svg('#f2e6d3',
    `<g ${T(250, 300, -8)}>${card(260, 360, C.or, `${R(-130, -180, 260, 360, 8, 'none')}${Array.from({ length: 11 }, (_, i) => Ci(-130, -160 + i * 32, 7, '#f2e6d3') + R(-142, -163 + i * 32, 26, 6, 3, '#9aa1ad')).join('')}<g ${T(10, -40, 0, 2)}>${blob(C.ink)}</g>${Tx(-80, 120, 26, 'NOTEBOOK', C.wh, 900)}${Tx(-80, 144, 12, 'A5 · 80P', '#ffe1d6', 500)}`, 8)}</g>
     <g ${T(440, 200, 12)}>${card(140, 140, C.ye, `${lines(-50, -36, 100, 4, '#d9a22888', 6, 18)}`, 2)}</g><g ${T(470, 300, -6)}>${card(140, 140, C.pink, `${lines(-50, -36, 100, 3, '#d8899c88', 6, 18)}`, 2)}</g>
     ${[[420, 470, -60, C.ink], [450, 500, -54, C.or], [480, 520, -48, '#3a8f6e']].map(([x, y, r, c]) => `<g ${T(x, y, r)} filter="url(#sh2)">${R(-8, -110, 16, 190, 3, c)}<path d="M-8 80 L0 104 L8 80Z" fill="#f1d3a8"/><path d="M-3 96 L0 104 L3 96Z" fill="#333"/>${R(-8, -110, 16, 18, 3, '#e7a4a4')}</g>`).join('')}`),
  'gd-phone': () => svg('#f6d7c4',
    `<g ${T(240, 300, -8)}><g filter="url(#sh)">${R(-110, -220, 220, 440, 38, C.ink)}</g>${R(-90, -200, 80, 90, 22, '#2b3a75')}${Ci(-68, -177, 16, '#0f1630')}${Ci(-32, -177, 16, '#0f1630')}${Ci(-68, -137, 16, '#0f1630')}${Ci(-68, -177, 8, '#36446f')}${Ci(-32, -177, 8, '#36446f')}${Ci(-68, -137, 8, '#36446f')}<g ${T(20, 30, 0, 2)}>${leaf(C.or)}</g><g ${T(-40, 120, 0, 1)}>${sun(C.ye)}</g>${Tx(-50, 190, 14, 'PRINT WINGS', '#aeb6d6', 900, 'letter-spacing="2"')}</g>
     <g ${T(450, 360, 0)}><g filter="url(#sh)">${Ci(0, 0, 78, C.ye)}</g>${Ci(0, 0, 78, 'url(#pinShine2)')}<g ${T(0, 0, 0, 1)}>${blob(C.or)}</g></g><g ${T(450, 200, 0)} filter="url(#sh2)">${Ci(0, 0, 40, C.ink)}${Ci(0, 0, 30, '#2b3a75')}</g>`,
    `<radialGradient id="pinShine2" cx=".3" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient>`),
  'gd-gift': () => svg('#1d2a5c',
    `<g ${T(240, 340, -4)}><g filter="url(#sh)">${R(-150, -110, 300, 240, 8, C.or)}</g>${R(-160, -130, 320, 50, 8, '#ff7346', 'filter="url(#sh2)"')}${R(-20, -130, 40, 260, 0, C.ye)}${R(-160, -14, 320, 0, 0, C.ye)}<path d="M0 -130 C-60 -210 -110 -150 -40 -130 Z M0 -130 C60 -210 110 -150 40 -130Z" fill="${C.ye}" filter="url(#sh2)"/>${Ci(0, -130, 14, '#e8a72b')}<g ${T(-80, 50, 0, .8)}>${mark(C.wh, C.ink)}</g></g>
     <g ${T(460, 260, 6)}>${card(160, 140, C.wh, `${R(-80, -70, 160, 40, 6, C.or)}${Tx(-62, -42, 16, '2027', C.wh, 900)}${Array.from({ length: 15 }, (_, i) => R(-64 + (i % 5) * 26, -20 + Math.floor(i / 5) * 26, 14, 14, 3, i === 7 ? C.or : '#e6e0d6')).join('')}`, 6)}</g>
     <g ${T(470, 470, 0)} filter="url(#sh)">${R(-40, -90, 80, 170, 20, '#eef0f4')}${R(-40, -90, 80, 40, 14, '#c6ccd6')}<g ${T(0, 20, 0, .6)}>${leaf(C.or)}</g></g>`),

  /* ---------------- 의류·패브릭 ---------------- */
  'ap-tshirt': () => svg('#efe6da',
    `<g ${T(250, 310, -4)} filter="url(#sh)"><path d="M-70 -190 C-40 -170 40 -170 70 -190 L170 -140 L130 -60 L95 -80 L100 200 L-100 200 L-95 -80 L-130 -60 L-170 -140Z" fill="${C.wh}"/></g><g ${T(250, 310, -4)}><path d="M-70 -190 C-40 -150 40 -150 70 -190" fill="none" stroke="#e6ded2" stroke-width="6"/><g ${T(0, -30, 0, 2.2)}>${blob(C.or)}</g>${Tx(-62, 70, 20, 'PRINT WINGS', C.ink, 900)}</g>
     <g ${T(470, 430, 8)}><g filter="url(#sh)">${R(-100, -90, 200, 180, 18, C.ink)}</g>${R(-100, 60, 200, 30, 0, '#16224d')}<path d="M-30 -90 C-10 -70 10 -70 30 -90" stroke="#16224d" stroke-width="10" fill="none"/><g ${T(0, -10, 0, .8)}>${sun(C.ye)}</g></g>`),
  'ap-apron': () => svg('#dbe9e1',
    `<g ${T(270, 330, -3)}><path d="M-60 -210 C-60 -260 60 -260 60 -210" stroke="#3a2a1f" stroke-width="8" fill="none"/><path d="M-120 -40 L-230 -10 M120 -40 L230 -20" stroke="#3a2a1f" stroke-width="8" stroke-linecap="round"/><g filter="url(#sh)"><path d="M-60 -210 L60 -210 L70 -60 C100 -50 120 -40 130 -20 L130 210 L-130 210 L-130 -20 C-120 -40 -100 -50 -70 -60Z" fill="#7b5b3f"/></g>${R(-80, 60, 160, 90, 6, '#6c4e35')}<line x1="0" y1="60" x2="0" y2="150" stroke="#5c412b" stroke-width="3" stroke-dasharray="6 5"/><g ${T(0, -80, 0, 1.5)}>${mark(C.ye, C.wh)}</g>${Tx(-58, -10, 18, 'CAFE WINGS', C.wh, 900)}</g>
     <g ${T(480, 140, 12)}>${card(110, 70, C.wh, `${Tx(-42, 4, 13, 'STAFF', C.ink, 900)}${R(-42, 14, 60, 5, 2, '#ddd')}`, 6)}</g>`),
  'ap-cushion': () => svg('#f2dcd6',
    `<g ${T(250, 300, -6)}><g filter="url(#sh)"><path d="M-170 -160 Q0 -140 170 -160 Q150 0 170 160 Q0 140 -170 160 Q-150 0 -170 -160Z" fill="${C.ye}"/></g>${Array.from({ length: 9 }, (_, i) => `<g ${T(-100 + (i % 3) * 100, -100 + Math.floor(i / 3) * 100, i * 40, .55)}>${i % 2 ? leaf(C.or) : blob(C.ink)}</g>`).join('')}<path d="M-170 -160 Q0 -140 170 -160 Q150 0 170 160 Q0 140 -170 160 Q-150 0 -170 -160Z" fill="url(#cushShade)"/></g>
     <g ${T(460, 450, 14)}><g filter="url(#sh)">${R(-90, -70, 180, 140, 4, C.wh)}</g>${R(-82, -62, 164, 124, 2, 'none', `stroke="${C.or}" stroke-width="3" stroke-dasharray="6 4"`)}<g ${T(50, 30, 0, .5)}>${sun(C.or)}</g></g>`,
    `<radialGradient id="cushShade" cx=".5" cy=".45" r=".65"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a4b10" stop-opacity=".28"/></radialGradient>`),

  /* ---------------- 현수막·사인 ---------------- */
  'sg-banner': () => svg('#c9d3dc',
    `${R(0, 380, 600, 220, 0, '#b4bfca')}${Array.from({ length: 6 }, (_, i) => R(i * 110 - 20, 380, 4, 220, 0, '#a7b2bf')).join('')}
     <path d="M30 150 L90 190 M570 150 L510 190 M30 290 L90 270 M570 290 L510 270" stroke="#6b6b6b" stroke-width="3"/>
     <g filter="url(#sh)">${R(80, 180, 440, 100, 2, C.or)}</g>${[90, 510].map((x) => Ci(x, 190, 5, '#eee') + Ci(x, 270, 5, '#eee')).join('')}${Tx(110, 246, 40, '오픈 기념 이벤트', C.wh, 900)}<g ${T(470, 230, 0, .7)}>${sun(C.ye)}</g>
     ${R(130, 380, 340, 220, 0, '#f6f1ea')}${R(150, 400, 140, 180, 0, '#cfe3ee')}${R(310, 400, 140, 180, 0, '#cfe3ee')}`),
  'sg-rollup': () => svg('#ece6df',
    `${R(0, 470, 600, 130, 0, '#ddd4c8')}<g ${T(220, 0)}><g filter="url(#sh)">${R(-100, 40, 200, 420, 2, C.ink)}</g><g ${T(0, 150, 0, 2)}>${leaf(C.or)}</g>${Tx(-80, 280, 28, 'WINGS', C.wh, 900, 'letter-spacing="3"')}${Tx(-80, 306, 13, '디자인 · 인쇄 · 굿즈', '#aeb6d6', 500)}${R(-80, 340, 160, 40, 20, C.or)}${Tx(-48, 366, 14, 'VISIT NOW', C.wh, 900)}${R(-115, 458, 230, 22, 6, '#9aa1ad', 'filter="url(#sh2)"')}</g>
     <g ${T(440, 0)}><path d="M0 460 L-60 500 M0 460 L60 500 M0 70 L0 470" stroke="#555" stroke-width="5"/><path d="M-80 60 L80 60 L80 440 L-80 440Z" fill="${C.or}" filter="url(#sh)"/><path d="M-80 60 L80 440 M80 60 L-80 440" stroke="#00000022" stroke-width="2"/><g ${T(0, 170, 0, 1.2)}>${sun(C.ye)}</g>${Tx(-50, 300, 28, 'SALE', C.wh, 900)}${Tx(-50, 328, 14, '최대 50%', C.wh, 500)}</g>`),
  'sg-window': () => svg('#3a3f4a',
    `${R(60, 70, 480, 470, 4, '#2a2e36')}${R(80, 90, 440, 430, 2, '#9fc0d4')}${R(80, 90, 440, 430, 2, 'url(#glass)')}${R(296, 90, 8, 430, 0, '#2a2e36')}
     <g ${T(190, 230)}>${Tx(-80, 0, 64, 'OPEN', C.wh, 900)}${Tx(-78, 40, 18, '10:00 — 21:00', C.wh, 500)}</g><g ${T(410, 220, 0, 1.4)}>${blob(C.or)}</g><g ${T(410, 360, 0, 1)}>${sun(C.ye)}</g>${R(100, 400, 180, 70, 8, C.ye)}${Tx(118, 444, 22, 'NEW 굿즈', C.ink, 900)}
     ${Ci(330, 310, 6, '#c9a24a')}<path d="M90 100 L200 100 L110 300Z" fill="#fff" opacity=".12"/>`,
    `<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1d2a5c" stop-opacity=".25"/></linearGradient>`),
  'sg-acrylic': () => svg('#e7e2dc',
    `${R(0, 440, 600, 160, 0, '#d4ccc2')}<g ${T(230, 0)}><g filter="url(#sh)"><path d="M-120 90 L120 90 L120 450 L-120 450Z" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="3"/></g>${R(-100, 110, 200, 260, 6, C.wh)}${R(-100, 110, 200, 90, 6, C.or)}<g ${T(0, 155, 0, 1)}>${mark(C.wh, C.ink)}</g>${Tx(-80, 240, 22, 'WI-FI', C.ink, 900)}${lines(-80, 256, 150, 3, '#ddd', 6, 16)}${R(-50, 320, 100, 40, 4, '#ececec')}${Array.from({ length: 16 }, (_, i) => R(-44 + (i % 8) * 11, 326 + Math.floor(i / 8) * 14, 8, 8, 1, i % 3 ? '#222' : '#fff')).join('')}${R(-130, 440, 260, 22, 4, '#ffffff99', 'filter="url(#sh2)"')}</g>
     <g ${T(460, 360, 0)}><g filter="url(#sh)">${R(-80, -60, 160, 120, 8, C.ye)}</g>${Tx(-60, -18, 14, '오늘의 추천', C.ink, 700)}${Tx(-60, 24, 30, '₩3,900', C.or, 900)}${R(-20, 60, 40, 60, 4, '#c9c0b4')}</g>`),

  /* ---------------- 디자인 의뢰 ---------------- */
  'ds-logo': () => svg('#f4efe7',
    `<g ${T(300, 280)}><g filter="url(#sh)">${R(-220, -200, 440, 340, 8, C.wh)}</g>${Array.from({ length: 11 }, (_, i) => R(-200 + i * 40, -190, 1, 320, 0, '#eee')).join('')}${Array.from({ length: 8 }, (_, i) => R(-210, -170 + i * 40, 420, 1, 0, '#eee')).join('')}
      ${Ci(-40, -40, 110, 'none', 'stroke="#ffb59c" stroke-width="1.5" stroke-dasharray="6 5"')}${Ci(30, 40, 50, 'none', 'stroke="#9fb2e6" stroke-width="1.5" stroke-dasharray="6 5"')}<line x1="-200" y1="-40" x2="200" y2="-40" stroke="#ffb59c" stroke-dasharray="4 4"/><line x1="-40" y1="-190" x2="-40" y2="130" stroke="#ffb59c" stroke-dasharray="4 4"/>
      <g ${T(-10, -10, 0, 4)}>${mark()}</g>${[-60, 40].map((x) => R(x - 4, -110, 8, 8, 0, '#fff', `stroke="${C.ink2}" stroke-width="1.5"`)).join('')}</g>
     ${[C.or, C.ink, C.ye, C.cr].map((c, i) => `<g ${T(130 + i * 105, 510)} filter="url(#sh2)">${R(-44, -34, 88, 68, 6, c, c === C.cr ? 'stroke="#e5dccd"' : '')}</g>`).join('')}`),
  'ds-print': () => svg('#dfe5ec',
    `<g ${T(300, 270)}><g filter="url(#sh)">${R(-240, -180, 480, 320, 16, '#22262f')}</g>${R(-226, -166, 452, 292, 6, '#f5f6f8')}${R(-226, -166, 452, 26, 6, '#e6e8ee')}${[C.or, C.ye, '#6dc37a'].map((c, i) => Ci(-210 + i * 16, -153, 5, c)).join('')}${R(-226, -140, 60, 266, 0, '#eceef3')}${Array.from({ length: 6 }, (_, i) => R(-214, -126 + i * 30, 36, 18, 4, '#d3d7e0')).join('')}
      <g ${T(40, -10, 0)} filter="url(#sh2)">${R(-110, -110, 220, 230, 2, C.ink)}</g><g ${T(40, -10)}><g ${T(30, -40, 0, 1.4)}>${blob(C.or)}</g><g ${T(-50, -60, 0, .6)}>${sun(C.ye)}</g>${Tx(-90, 60, 30, 'POSTER', C.wh, 900)}${lines(-90, 78, 140, 2, '#ffffff55', 5, 12)}<rect x="-110" y="-110" width="220" height="230" fill="none" stroke="#2f7cff" stroke-width="1.5"/>${[[-110, -110], [110, -110], [-110, 120], [110, 120]].map(([x, y]) => R(x - 4, y - 4, 8, 8, 0, '#fff', 'stroke="#2f7cff" stroke-width="1.5"')).join('')}</g>
      ${R(-30, 140, 60, 40, 0, '#3a3f4a')}${R(-90, 176, 180, 12, 6, '#3a3f4a')}</g>`),
  'ds-package': () => svg('#efe3d1',
    `<g ${T(270, 300, -4)}><g filter="url(#sh)"><path d="M-80 -200 L80 -200 L80 -130 L180 -130 L180 30 L80 30 L80 100 L120 100 L80 160 L-80 160 L-120 100 L-80 100 L-80 30 L-180 30 L-180 -130 L-80 -130Z" fill="${C.wh}"/></g>${[[-80, -130, 80, -130], [-80, 30, 80, 30], [-80, -130, -80, 30], [80, -130, 80, 30], [-80, 100, 80, 100]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${C.or}" stroke-width="2" stroke-dasharray="7 5"/>`).join('')}<g ${T(0, -50, 0, 1.3)}>${leaf(C.or)}</g>${Tx(-50, 10, 16, 'FRONT', '#9aa1ad', 700, 'letter-spacing="2"')}${Tx(-160, -40, 11, 'SIDE', '#b7bcc6', 700)}${Tx(110, -40, 11, 'SIDE', '#b7bcc6', 700)}</g>
     <g ${T(470, 430)}><g filter="url(#sh)"><path d="M-60 -40 L0 -70 L60 -40 L60 60 L0 90 L-60 60Z" fill="${C.ink}"/></g><path d="M-60 -40 L0 -10 L60 -40 L0 -70Z" fill="#2c3c78"/><path d="M0 -10 L0 90 L60 60 L60 -40Z" fill="#16224d"/><g ${T(-30, 30, 0, .5)}>${leaf(C.or)}</g></g>`),
  'ds-goods': () => svg('#fbe1d3',
    `<g ${T(260, 290, -4)}><g filter="url(#sh)">${R(-200, -200, 400, 400, 6, C.wh)}</g><g fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"><path d="M-150 -120 L-60 -120 L-66 20 C-66 40 -144 40 -144 20Z"/><path d="M-62 -90 C-20 -90 -20 -10 -64 -14"/><path d="M40 -130 C60 -116 100 -116 120 -130 L170 -100 L150 -60 L135 -70 L138 40 L22 40 L25 -70 L10 -60 L-10 -100Z"/></g><g ${T(-105, -55, 0, .5)}>${blob(C.or)}</g><g ${T(80, -30, 0, .6)}>${sun(C.or)}</g>${Tx(-150, 110, 16, 'GOODS DRAFT v2', '#9aa1ad', 700, 'letter-spacing="2"')}${[C.or, C.ink, C.ye].map((c, i) => Ci(-140 + i * 40, 150, 14, c)).join('')}${lines(10, 100, 150, 4, '#e5ded2', 6, 16)}</g>
     <g ${T(470, 470, -38)} filter="url(#sh2)">${R(-8, -120, 16, 200, 3, C.ye)}<path d="M-8 80 L0 104 L8 80Z" fill="#f1d3a8"/><path d="M-3 96 L0 104 L3 96Z" fill="#333"/>${R(-8, -120, 16, 18, 3, '#e7a4a4')}</g>`),
  'ds-detail': () => svg('#d7e3ef',
    `<g ${T(230, 300, -5)}><g filter="url(#sh)">${R(-120, -250, 240, 500, 36, '#22262f')}</g>${R(-108, -238, 216, 476, 26, C.wh)}${R(-40, -232, 80, 18, 9, '#22262f')}${R(-108, -206, 216, 150, 0, C.pe)}<g ${T(0, -130, 0, 1.4)}>${blob(C.or)}</g>${Tx(-90, -30, 18, '여름 한정 굿즈', C.ink, 900)}${lines(-90, -14, 180, 3, '#e6e0d6', 6, 14)}${R(-90, 40, 85, 85, 8, C.ye)}${R(5, 40, 85, 85, 8, C.ink)}<g ${T(-47, 82, 0, .5)}>${sun(C.or)}</g><g ${T(47, 82, 0, .5)}>${leaf(C.or)}</g>${R(-90, 140, 180, 40, 20, C.or)}${Tx(-38, 166, 14, '구매하기', C.wh, 900)}</g>
     ${[[440, 150, C.wh], [470, 300, C.wh], [440, 450, C.wh]].map(([x, y, f], i) => `<g ${T(x, y, 4)}>${card(170, 110, f, `${R(-70, -40, 60, 80, 6, [C.or, C.ink, C.ye][i])}${lines(0, -30, 70, 4, '#e3ddd3', 6, 16)}`, 10)}</g>`).join('')}`),

  /* ---------------- 메인 배너 ---------------- */
  'hero-sale': () => svg('#f7f4ef',
    `${Ci(330, 260, 230, C.or)}<g ${T(300, 270, -8)}><g filter="url(#sh)"><path d="M-220 -110 L220 -110 L220 -30 A30 30 0 0 0 220 30 L220 110 L-220 110 L-220 30 A30 30 0 0 0 -220 -30Z" fill="${C.ink}"/></g><line x1="80" y1="-100" x2="80" y2="100" stroke="#ffffff55" stroke-width="2" stroke-dasharray="8 8"/>${Tx(-190, 10, 92, '10%', C.wh, 900)}${Tx(-188, 60, 22, 'FIRST ORDER', C.ye, 900, 'letter-spacing="3"')}<g ${T(150, 0, -90)}>${Tx(-48, 10, 28, 'COUPON', '#aeb6d6', 900, 'letter-spacing="2"')}</g></g>
     <g ${T(470, 430, 14)}><g filter="url(#sh)">${R(-80, -70, 160, 140, 6, C.ye)}</g>${R(-12, -70, 24, 140, 0, C.or)}${R(-80, -10, 160, 20, 0, C.or)}<path d="M0 -70 C-40 -120 -80 -80 -20 -70Z M0 -70 C40 -120 80 -80 20 -70Z" fill="${C.or}"/></g>
     <g ${T(130, 460, -14)}>${card(170, 110, C.wh, `<g ${T(-40, 0, 0, 1)}>${mark()}</g>${Tx(-10, 6, 15, 'WELCOME', C.ink, 900)}`, 6)}</g>`, '', 620, 520),
  'hero-ship': () => svg('#f7f4ef',
    `${Ci(330, 250, 220, C.ink)}<g ${T(320, 330)}>${[[-110, 40, 200, 150, '#c99d6e'], [90, 60, 160, 130, '#b98b5b'], [-10, -90, 180, 130, '#d4aa7b']].map(([x, y, w, h, f]) => `<g ${T(x, y)}><g filter="url(#sh)">${R(-w / 2, -h / 2, w, h, 4, f)}</g>${R(-w / 2, -h / 2, w, h * .16, 2, '#ffffff22')}${R(-14, -h / 2, 28, h, 0, '#e8d2b4', 'opacity=".7"')}${R(-w / 2 + 14, h / 2 - 44, 60, 30, 3, C.wh)}${lines(-w / 2 + 20, h / 2 - 38, 40, 2, '#c9c0b4', 4, 9)}</g>`).join('')}</g>
     <g ${T(140, 110, -10)} filter="url(#sh)">${Ci(0, 0, 70, C.wh)}</g><g ${T(140, 110, -10)}>${Ci(0, 0, 62, 'none', `stroke="${C.or}" stroke-width="5"`)}<line x1="0" y1="0" x2="0" y2="-40" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/><line x1="0" y1="0" x2="34" y2="0" stroke="${C.or}" stroke-width="6" stroke-linecap="round"/>${Ci(0, 0, 7, C.ink)}${Tx(-26, 40, 14, '14:00', C.ink, 900)}</g>
     <g ${T(500, 120, 8)}>${card(170, 70, C.or, `${Tx(-66, 8, 24, 'TODAY', C.wh, 900, 'letter-spacing="2"')}`, 35)}</g>`, '', 620, 520),
}

module.exports = { ART }
