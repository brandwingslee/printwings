# PRINT WINGS — 웹사이트 (React + Supabase)

**사이트:** https://printwings.netlify.app — `main` 에 push하면 Netlify가 자동 배포합니다.

Figma `01. Home (Desktop)` 디자인을 구현하고 Supabase(PRINTWINGS 프로젝트)에 연결한 쇼핑몰입니다.

## 실행
```bash
npm install
npm run dev      # 개발 서버 http://localhost:5173
npm run build    # 배포용 정적 파일 → dist/
```
`.env`에 Supabase URL과 Publishable key가 들어 있습니다 (브라우저용 공개 키라 노출돼도 괜찮고, 데이터는 RLS로 보호됩니다).

## 배포 (Vercel / Netlify / Cloudflare Pages 등)
- 빌드 명령 `npm run build`, 출력 폴더 `dist`
- 환경 변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
- **배포 후 꼭 할 일**: Supabase 대시보드 › Authentication › URL Configuration 에서
  *Site URL* 과 *Redirect URLs* 에 배포 주소를 넣어 주세요. (가입 인증 메일 · 비밀번호 재설정 링크가 그 주소로 돌아옵니다)
- 현재 이메일 인증이 켜져 있어 가입 후 메일 링크를 눌러야 로그인됩니다. 끄려면 Authentication › Providers › Email › *Confirm email* 해제.
- 기본 메일 발송은 시간당 몇 통으로 제한됩니다. 실제 운영 전에는 Authentication › SMTP Settings 에 자체 SMTP를 연결하세요.

## 화면
| 경로 | 내용 |
|---|---|
| `#/` | 홈 (히어로 슬라이더, 카테고리, 베스트 상품, 진행 과정, 디자인 의뢰, 신뢰 지표, 리뷰, B2B, 공지 · 고객센터) |
| `#/login` `#/signup` `#/reset` | 로그인 · 회원가입 · 비밀번호 재설정 |
| `#/products/:카테고리`, `#/products?q=` | 상품 목록 · 검색 |
| `#/cart` | 장바구니 · 주문 (배송 정보 입력) |
| `#/mypage?tab=` | 주문·배송 / 찜 / 견적 문의 / 디자인 의뢰 / 1:1 문의 / 회원 정보 |
| 모달 | 상품 옵션 선택, 빠른 견적 · 대량 견적 · 소개서 요청, 1:1 디자인 의뢰 |

## 백엔드 (Supabase `public` 스키마)
| 테이블 | 용도 | 권한 (RLS) |
|---|---|---|
| `profiles` | 회원 정보 (가입 시 트리거로 자동 생성) | 본인만 조회 · 수정 |
| `categories`, `products` | 카테고리 · 상품 | 누구나 조회 |
| `notices`, `reviews` | 공지 · 리뷰 (`is_featured` 리뷰가 홈에 노출) | 누구나 조회, 리뷰 작성은 로그인 회원 |
| `wishlists`, `cart_items` | 찜 · 장바구니 | 본인만 |
| `orders`, `order_items` | 주문 | 본인만 조회. 생성은 `place_order()` RPC로만 |
| `quote_requests` | 빠른 · 대량 견적, 소개서 요청 | 비회원도 접수, 회원은 본인 것 조회 |
| `design_requests` | 디자인 의뢰 | 비회원도 접수, 회원은 본인 것 조회 |
| `inquiries` | 1:1 문의 | 로그인 회원, 본인 것만 |

- `place_order(recipient, phone, address, memo)`: 장바구니 금액을 **서버에서** 계산 (5만원 이상 무료배송, 첫 주문 10% 할인), 주문 생성 후 장바구니 비움
- `cancel_order(order_id)`: 본인의 `입금 대기` 주문만 취소
- 주문 상태(`paid`, `printing`, `shipped`…), 견적 · 문의 답변은 Supabase 대시보드 Table Editor에서 관리자가 변경합니다.

## 이미지
`public/assets/` — Figma에서 내려받은 아이콘(SVG)과 상품 · 포트폴리오 이미지(WebP로 압축).
상품 이미지를 추가하려면 `public/assets/<이름>.webp` 를 넣고 `products.image` 에 `<이름>` 을 적으면 됩니다.
