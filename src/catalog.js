// 전체 카테고리(메가 메뉴) — 하위 항목마다 이미지와 연결 상품(slug)
// 이미지: public/assets/ (photo/ 는 상품 실사 사진, sub/ds-* 는 디자인 의뢰 일러스트)
const S = (name, slug, img) => ({ name, slug, img })
export const MEGA = [
  { title: '명함', cat: 'namecard', desc: '첫인상을 만드는 한 장', items: [
    S('일반 명함', 'basic-namecard', 'photo/nc-basic.jpg'), S('고급지 명함', 'premium-namecard', 'photo/nc-premium.jpg'),
    S('후가공 명함(박·형압)', 'foil-namecard', 'photo/nc-foil.jpg'), S('투명 · 메탈 명함', 'clear-metal-namecard', 'photo/nc-clear.jpg'),
    S('쿠폰 · 도장 카드', 'coupon-card', 'photo/nc-coupon.jpg')] },
  { title: '스티커·라벨', cat: 'sticker', desc: '브랜드를 어디든 붙이는 방법', items: [
    S('원형 · 사각 스티커', 'round-sticker', 'photo/st-round.jpg'), S('자유형 도무송', 'diecut-sticker', 'photo/st-diecut.jpg'),
    S('투명 · 홀로그램', 'holo-sticker', 'photo/st-holo.jpg'), S('롤 라벨', 'roll-label', 'photo/st-roll.jpg'),
    S('띠지 · 씰링', 'seal-band', 'photo/st-seal.jpg')] },
  { title: '카드·엽서', cat: 'card', desc: '마음을 전하는 종이', items: [
    S('엽서 · 포토카드', 'postcard', 'photo/cd-postcard.jpg'), S('청첩장 · 초대장', 'invitation', 'photo/cd-invite.jpg'),
    S('감사카드', 'thanks-card', 'photo/cd-thanks.jpg'), S('상품 택', 'hang-tag', 'photo/cd-tag.jpg'),
    S('다이어리 · 캘린더', 'diary-calendar', 'photo/cd-calendar.jpg')] },
  { title: '포스터·전단', cat: 'poster', desc: '알리고 싶은 모든 것', items: [
    S('포스터', 'b2-poster', 'photo/ps-poster.jpg'), S('전단지', 'flyer', 'photo/ps-flyer.jpg'),
    S('리플렛 · 브로슈어', 'leaflet', 'photo/ps-leaflet.jpg'), S('책자 · 카탈로그', 'catalog-book', 'photo/ps-book.jpg'),
    S('메뉴판', 'menu-board', 'photo/ps-menu.jpg')] },
  { title: '봉투·서식', cat: 'envelope', desc: '회사의 기본을 갖추는 인쇄물', items: [
    S('대봉투 · 소봉투', 'envelope', 'photo/ev-envelope.jpg'), S('레터헤드', 'letterhead', 'photo/ev-letterhead.jpg'),
    S('NCR 서식', 'ncr-form', 'photo/ev-ncr.jpg'), S('영수증 · 계약서', 'receipt-contract', 'photo/ev-receipt.jpg')] },
  { title: '패키지', cat: 'package', desc: '열어보고 싶은 첫 경험', items: [
    S('단상자', 'box-package', 'photo/pk-box.jpg'), S('쇼핑백', 'shopping-bag', 'photo/pk-bag.jpg'),
    S('박스 · 택배박스', 'mailer-box', 'photo/pk-mailer.jpg'), S('파우치 · 포장지', 'pouch-wrap', 'photo/pk-pouch.jpg')] },
  { title: '굿즈', cat: 'goods', desc: '매일 쓰는 브랜드 경험', items: [
    S('머그 · 텀블러', 'mug', 'photo/gd-mug.jpg'), S('키링 · 뱃지', 'keyring-badge', 'photo/gd-keyring.jpg'),
    S('노트 · 문구', 'notebook', 'photo/gd-note.jpg'), S('폰케이스 · 그립톡', 'phone-case', 'photo/gd-phone.jpg'),
    S('달력 · 기업 기념품', 'corporate-gift', 'photo/gd-gift.jpg')] },
  { title: '의류·패브릭', cat: 'apparel', desc: '입고 들고 다니는 브랜드', items: [
    S('티셔츠 · 맨투맨', 'tshirt', 'photo/ap-tshirt.jpg'), S('에코백', 'ecobag', 'photo/ap-ecobag.jpg'),
    S('앞치마 · 유니폼', 'apron-uniform', 'photo/ap-apron.jpg'), S('손수건 · 쿠션', 'cushion-towel', 'photo/ap-cushion.jpg')] },
  { title: '현수막·사인', cat: 'sign', desc: '멀리서도 보이는 존재감', items: [
    S('현수막', 'banner', 'photo/sg-banner.jpg'), S('X배너 · 롤업배너', 'rollup-banner', 'photo/sg-rollup.jpg'),
    S('실사출력 · 시트지', 'window-sheet', 'photo/sg-window.jpg'), S('POP · 아크릴 사인', 'acrylic-sign', 'photo/sg-acrylic.jpg')] },
  { title: '디자인 의뢰', cat: null, desc: '전담 디자이너와 1:1로', items: [
    { name: '로고 · BI/CI', plan: 'logo', img: 'sub/ds-logo.webp' }, { name: '인쇄물 디자인', plan: 'print', img: 'sub/ds-print.webp' },
    { name: '패키지 디자인', plan: 'package', img: 'sub/ds-package.webp' }, { name: '굿즈 디자인', plan: 'package', img: 'sub/ds-goods.webp' },
    { name: '상세페이지 디자인', plan: 'print', img: 'sub/ds-detail.webp' }] },
]
