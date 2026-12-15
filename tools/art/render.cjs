const { chromium } = require('playwright')
const { ART } = require('./gen.js')
const only = process.argv.slice(2)
const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#3a2410" flood-opacity=".24"/></filter>
<filter id="sh2" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#3a2410" flood-opacity=".22"/></filter>
<filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .07 0"/></filter>
<radialGradient id="vig" cx=".45" cy=".35" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient>
</defs></svg>`
require('fs').mkdirSync(`${__dirname}/out`, { recursive: true })
;(async () => {
  const b = await chromium.launch()
  const page = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 700, height: 700 } })
  await page.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=42dot+Sans:wght@400;700;900&family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Serif+KR:wght@700&display=block" rel="stylesheet"><style>body{margin:0}svg{display:block}</style></head><body>${DEFS}<div id="c"></div><div style="font-family:'42dot Sans';font-weight:900">가A</div><div style="font-family:'Noto Sans KR';font-weight:900">가A</div><div style="font-family:'Noto Serif KR';font-weight:700">가A</div></body></html>`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  for (const k of Object.keys(ART)) {
    if (only.length && !only.includes(k)) continue
    await page.evaluate((h) => { document.getElementById('c').innerHTML = h }, ART[k]())
    await page.evaluate(() => document.fonts.ready)
    await page.locator('#c svg').screenshot({ path: `${__dirname}/out/${k}.png` })
  }
  await b.close()
})()
