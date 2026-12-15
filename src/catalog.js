// 전체 카테고리(메가 메뉴) — 하위 항목마다 이미지와 연결 상품(slug)
// 이미지: public/assets/ (sub/ 는 tools/art 로 직접 그린 일러스트)
const S = (name, slug, img) => ({ name, slug, img })
export const MEGA = [
  { title: '명함', cat: 'namecard', desc: '첫인상을 만드는 한 장', items: [
    S('일반 명함', 'basic-namecard', 'sub/nc-basic.webp'), S('고급지 명함', 'premium-namecard', 'p-card.webp'),
    S('후가공 명함(박·형압)', 'foil-namecard', 'sub/nc-foil.webp'), S('투명 · 메탈 명함', 'clear-metal-namecard', 'sub/nc-clear.webp'),
    S('쿠폰 · 도장 카드', 'coupon-card', 'sub/nc-coupon.webp')] },
  { title: '스티커·라벨', cat: 'sticker', desc: '브랜드를 어디든 붙이는 방법', items: [
    S('원형 · 사각 스티커', 'round-sticker', 'p-sticker.webp'), S('자유형 도무송', 'diecut-sticker', 'sub/st-diecut.webp'),
    S('투명 · 홀로그램', 'holo-sticker', 'sub/st-holo.webp'), S('롤 라벨', 'roll-label', 'sub/st-roll.webp'),
    S('띠지 · 씰링', 'seal-band', 'sub/st-seal.webp')] },
  { title: '카드·엽서', cat: 'card', desc: '마음을 전하는 종이', items: [
    S('엽서 · 포토카드', 'postcard', 'p-postcard.webp'), S('청첩장 · 초대장', 'invitation', 'sub/cd-invite.webp'),
    S('감사카드', 'thanks-card', 'sub/cd-thanks.webp'), S('상품 택', 'hang-tag', 'sub/cd-tag.webp'),
    S('다이어리 · 캘린더', 'diary-calendar', 'sub/cd-calendar.webp')] },
  { title: '포스터·전단', cat: 'poster', desc: '알리고 싶은 모든 것', items: [
    S('포스터', 'b2-poster', 'p-poster.webp'), S('전단지', 'flyer', 'sub/ps-flyer.webp'),
    S('리플렛 · 브로슈어', 'leaflet', 'p-leaflet.webp'), S('책자 · 카탈로그', 'catalog-book', 'sub/ps-book.webp'),
    S('메뉴판', 'menu-board', 'sub/ps-menu.webp')] },
  { title: '봉투·서식', cat: 'envelope', desc: '회사의 기본을 갖추는 인쇄물', items: [
    S('대봉투 · 소봉투', 'envelope', 'sub/ev-envelope.webp'), S('레터헤드', 'letterhead', 'sub/ev-letterhead.webp'),
    S('NCR 서식', 'ncr-form', 'sub/ev-ncr.webp'), S('영수증 · 계약서', 'receipt-contract', 'sub/ev-receipt.webp')] },
  { title: '패키지', cat: 'package', desc: '열어보고 싶은 첫 경험', items: [
    S('단상자', 'box-package', 'p-package.webp'), S('쇼핑백', 'shopping-bag', 'sub/pk-bag.webp'),
    S('박스 · 택배박스', 'mailer-box', 'sub/pk-mailer.webp'), S('파우치 · 포장지', 'pouch-wrap', 'sub/pk-pouch.webp')] },
  { title: '굿즈', cat: 'goods', desc: '매일 쓰는 브랜드 경험', items: [
    S('머그 · 텀블러', 'mug', 'p-mug.webp'), S('키링 · 뱃지', 'keyring-badge', 'sub/gd-keyring.webp'),
    S('노트 · 문구', 'notebook', 'sub/gd-note.webp'), S('폰케이스 · 그립톡', 'phone-case', 'sub/gd-phone.webp'),
    S('달력 · 기업 기념품', 'corporate-gift', 'sub/gd-gift.webp')] },
  { title: '의류·패브릭', cat: 'apparel', desc: '입고 들고 다니는 브랜드', items: [
    S('티셔츠 · 맨투맨', 'tshirt', 'sub/ap-tshirt.webp'), S('에코백', 'ecobag', 'p-ecobag.webp'),
    S('앞치마 · 유니폼', 'apron-uniform', 'sub/ap-apron.webp'), S('손수건 · 쿠션', 'cushion-towel', 'sub/ap-cushion.webp')] },
  { title: '현수막·사인', cat: 'sign', desc: '멀리서도 보이는 존재감', items: [
    S('현수막', 'banner', 'sub/sg-banner.webp'), S('X배너 · 롤업배너', 'rollup-banner', 'sub/sg-rollup.webp'),
    S('실사출력 · 시트지', 'window-sheet', 'sub/sg-window.webp'), S('POP · 아크릴 사인', 'acrylic-sign', 'sub/sg-acrylic.webp')] },
  { title: '디자인 의뢰', cat: null, desc: '전담 디자이너와 1:1로', items: [
    { name: '로고 · BI/CI', plan: 'logo', img: 'sub/ds-logo.webp' }, { name: '인쇄물 디자인', plan: 'print', img: 'sub/ds-print.webp' },
    { name: '패키지 디자인', plan: 'package', img: 'sub/ds-package.webp' }, { name: '굿즈 디자인', plan: 'package', img: 'sub/ds-goods.webp' },
    { name: '상세페이지 디자인', plan: 'print', img: 'sub/ds-detail.webp' }] },
]
