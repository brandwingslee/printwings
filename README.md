# PRINT WINGS — 웹사이트 (React + Supabase)

**사이트:** https://printwings.netlify.app — `main` 에 push하면 Netlify가 자동 배포합니다.

Figma `01. Home (Desktop)` 디자인을 구현하고 Supabase(PRINTWINGS 프로젝트)에 연결한 쇼핑몰입니다.
관리자 대시보드(`/admin`)에서 글 · 상품 · 주문 · 문의와 사이트 문구 · 이미지 · 색상 · 폰트 · SEO · SNS를 코드 없이 바꿀 수 있습니다.

## 관리자
- **관리자 계정**: `admin_emails` 테이블에 있는 이메일(현재 1개)로 가입하면 자동으로 관리자가 됩니다. 다른 회원은 관리자 › 회원에서 지정할 수 있어요.
- 로그인하면 상단 바에 **관리자** 버튼이 생깁니다 → `/admin`

| 메뉴 | 할 수 있는 일 |
|---|---|
| 대시보드 | 매출 · 주문 · 새 견적 · 답변 대기 문의 · 글 · 회원 수, 최근 주문과 글 |
| 게시글 | 공지 · 뉴스 · 블로그 · 이벤트 작성 (마크다운 + 버튼 도구, 이미지 업로드, 미리보기, 예약 공개, 상단 고정, 태그, 글별 SEO 제목 · 설명) |
| 사이트 편집 | 테마(색상 프리셋, 폰트 12종, 버튼 모양), 로고, 상단 안내 문구, 메인 배너 슬라이드, 섹션 제목, 진행 단계, 포트폴리오, 요금, 신뢰 지표, 고객센터, 푸터, SEO, 소셜 링크 — 바꾸는 즉시 미리보기, 저장하면 반영 |
| 상품 | 등록 · 수정 · 숨김 · 삭제, 이미지 업로드, 노출 순서 |
| 주문 | 상태 변경(입금 대기 → 결제 완료 → … → 배송 완료), 주문 상품 · 배송지 확인 |
| 견적 · 의뢰 / 1:1 문의 | 진행 상태 변경, 답변 등록(고객 마이페이지에 표시) |
| 리뷰 | 홈 노출 선택, 수정 · 삭제 · 추가 |
| 회원 | 회원 목록 · 검색, 관리자 지정 / 해제 |

업로드 이미지는 Supabase Storage `site-media` 버킷(공개, 5MB 이하)에 저장됩니다.

## SEO · 소셜
- 주소는 `#` 없는 실제 경로(`/news/글주소`)를 씁니다. 예전 `#/…` 주소는 자동으로 옮겨집니다.
- `netlify/edge-functions/seo.js`: 페이지를 내보내기 전에 제목 · 설명 · Open Graph · Twitter 카드 · JSON-LD를 HTML에 넣어 줍니다(카카오톡 · 페이스북 미리보기, 검색 로봇용).
- `netlify/edge-functions/sitemap.js`: `/sitemap.xml` 을 공개 글 · 카테고리로 자동 생성. `public/robots.txt` 포함.
- 네이버 서치어드바이저 · 구글 서치 콘솔 확인 코드는 관리자 › 사이트 편집 › SEO 에 넣으면 됩니다.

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
| `/` | 홈 (히어로 슬라이더, 카테고리, 베스트 상품, 진행 과정, 디자인 의뢰, 신뢰 지표, 리뷰, B2B, 소식, 공지 · 이벤트 · 고객센터) |
| `/news`, `/news?c=notice\|news\|blog\|event`, `/news?tag=` | 소식 · 블로그 목록 |
| `/news/:slug` | 글 상세 (공유 버튼, 관련 글) |
| `/login` `/signup` `/reset` | 로그인 · 회원가입 · 비밀번호 재설정 |
| `/products/:카테고리`, `/products?q=` | 상품 목록 · 검색 |
| `/cart` | 장바구니 · 주문 (배송 정보 입력) |
| `/mypage?tab=` | 주문·배송 / 찜 / 견적 문의 / 디자인 의뢰 / 1:1 문의 / 회원 정보 |
| `/admin/*` | 관리자 대시보드 |
| 모달 | 상품 옵션 선택, 빠른 견적 · 대량 견적 · 소개서 요청, 1:1 디자인 의뢰 |

## 백엔드 (Supabase `public` 스키마)
| 테이블 | 용도 | 권한 (RLS) |
|---|---|---|
| `profiles` | 회원 정보 (가입 시 트리거로 자동 생성, `is_admin`) | 본인만 조회 · 수정, 관리자 조회 |
| `site_settings` | 사이트 편집 설정(JSON 1행). 비어 있으면 `src/defaults.js` 기본값 사용 | 누구나 조회, 관리자 수정 |
| `posts` | 공지 · 뉴스 · 블로그 · 이벤트 글 | 공개 글은 누구나, 관리자는 전체 |
| `categories`, `products` | 카테고리 · 상품 | 누구나 조회 (숨김 상품 제외), 관리자 수정 |
| `reviews` | 리뷰 (`is_featured` 리뷰가 홈에 노출) | 누구나 조회, 리뷰 작성은 로그인 회원 |
| `wishlists`, `cart_items` | 찜 · 장바구니 | 본인만 |
| `orders`, `order_items` | 주문 | 본인만 조회. 생성은 `place_order()` RPC로만 |
| `quote_requests` | 빠른 · 대량 견적, 소개서 요청 | 비회원도 접수, 회원은 본인 것 조회 |
| `design_requests` | 디자인 의뢰 | 비회원도 접수, 회원은 본인 것 조회 |
| `inquiries` | 1:1 문의 | 로그인 회원, 본인 것만 |

- `place_order(recipient, phone, address, memo)`: 장바구니 금액을 **서버에서** 계산 (5만원 이상 무료배송, 첫 주문 10% 할인), 주문 생성 후 장바구니 비움
- `cancel_order(order_id)`: 본인의 `입금 대기` 주문만 취소
- 주문 · 견적 · 의뢰 · 문의는 모두 관리자 대시보드에서 처리합니다. 관리자 쓰기 권한은 RLS 정책(`is_admin()`)으로 제한됩니다.

## 이미지
`public/assets/` — Figma에서 내려받은 아이콘(SVG)과 상품 · 포트폴리오 이미지(WebP로 압축).
새 이미지는 관리자 화면에서 업로드하면 됩니다. (`products.image` 에는 업로드 URL 또는 `public/assets/` 파일 이름이 들어갑니다)

### 하위 메뉴 샘플 이미지
- 메가 메뉴 / 모바일 메뉴의 하위 항목 목록은 `src/catalog.js` 에 있습니다. (`slug` 는 상품, `plan` 은 디자인 의뢰 플랜과 연결)
- `public/assets/sub/*.webp` 와 `hero-sale.webp`, `hero-ship.webp` 는 **코드로 직접 그린 오리지널 일러스트**라 저작권 걱정 없이 쓸 수 있습니다.
- 다시 만들거나 고칠 때: `tools/art/gen.js` 의 SVG 를 수정한 뒤
  ```bash
  node tools/art/render.cjs            # 전체 (또는 키 지정: node tools/art/render.cjs nc-foil st-holo)
  for f in tools/art/out/*.png; do n=$(basename "$f" .png); convert "$f" -resize 600x600 -quality 80 "public/assets/sub/$n.webp"; done
  ```
  (`hero-*` 는 `-resize 1240x1040` 으로 `public/assets/` 에 저장)

## 메인 슬라이드
- 자동 재생(6초, 진행 바), 마우스 올리면 일시정지, 좌우 화살표 키 · 스와이프 지원, 슬라이드 전환 시 이미지 패럴럭스 · 켄번스 효과.
- 관리자 › 사이트 편집 › 홈 화면에서 슬라이드별 문구 · 이미지 · 배지를 바꿀 수 있습니다. (이미지가 없으면 기본 일러스트)
- 움직임 줄이기(reduced motion) 설정 사용자에게는 애니메이션이 꺼집니다.
