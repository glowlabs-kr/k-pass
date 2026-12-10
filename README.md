# K-Pass — 공개용 PWA (Seoul bookings without a Korean number)

외국인 노인증 서울 예약 미니앱(`work/apps/k-pass/index.html`)을 **아무 브라우저에서나 열리고 홈 화면에 설치되는 정적 PWA**로 다시 만든 배포본입니다.
빌드 도구 없이 이 폴더 하나를 그대로 올리면 됩니다(순수 HTML/CSS/JS + 정적 파일).

## 폴더 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 전체(스팟 목록·예약 흐름·My Pass·약관). 외부 JS/CSS 번들 없음 |
| `manifest.json` | PWA 매니페스트 — `K-Pass`, `display: standalone`, `theme_color`, `background_color`, 아이콘 192·512(+maskable) |
| `sw.js` | 서비스워커 — 앱 셸 프리캐시, 오프라인 폴백, 폰트 CDN 런타임 캐시 |
| `icon-192.png` · `icon-512.png` | 홈 화면 아이콘(둥근 모서리, `purpose: any`) |
| `icon-192-maskable.png` · `icon-512-maskable.png` | Android maskable |
| `apple-touch-icon.png` | iOS 홈 화면 아이콘 180×180 |
| `favicon.ico` | 탭 아이콘 |
| `og.png` | 공유 카드 1200×630 |
| `vercel.json` | Vercel 정적 배포 설정 — `sw.js` 무캐시, 매니페스트·아이콘 캐시 헤더 |
| `_headers` | Cloudflare Pages용 같은 헤더 |

## 로컬 미리보기

```bash
cd work/public-apps/k-pass
python3 -m http.server 8001
# http://localhost:8001
```

## 배포

```bash
cd work/public-apps/k-pass
npx vercel deploy --prod          # Vercel
# Cloudflare Pages: Direct Upload로 이 폴더 업로드(빌드 명령 없음)
```

서비스워커·설치 배너는 HTTPS(또는 localhost)에서만 켜집니다.

### 배포 후 한 번만 손볼 것

1. `og:image`·`twitter:image`가 상대 경로 `og.png`입니다. 배포 주소가 정해지면 `https://<도메인>/og.png`로 바꾸고 `og:url`을 추가하세요.
2. `concierge@example.com` 두 곳(`index.html`의 mailto 링크, 법적 고지 문의처)과 `sw.js`는 그대로 두고, 실제 컨시어지 메일함이 생기면 **플레이스홀더만** 교체하세요. 개인 Gmail 주소는 공개 페이지에 절대 넣지 않습니다.
3. 다시 배포할 때 `sw.js`의 `VERSION`(`kpass-v1`)을 올려야 기존 설치 사용자에게 새 화면이 갑니다.

## 공개용으로 바꾼 것 (원본 미니앱 대비)

- **웹폰트 연결** — Pretendard(jsDelivr 가변), Bodoni Moda·JetBrains Mono(Google Fonts), `display=swap`, `preconnect`.
- **메타데이터** — `<title>`, `description`, `theme-color`(라이트/다크), `apple-mobile-web-app-*`, OG/Twitter 카드(`en_US` + `ko_KR` 대체 로케일).
- **PWA** — 매니페스트·서비스워커·아이콘 세트(192/512 + maskable + apple touch + favicon), 설치 배너
  (iOS는 공유 → 홈 화면에 추가 안내, Android/Chrome은 실제 설치 프롬프트, 14일 닫기 기억). 배너는 하단 탭바 위에 뜹니다.
- **`prompt:` 링크 3개 제거 → `mailto:`** — 스팟 추가 요청, 저장한 예약 대행 요청, 예약 완료 화면의 요청 전송을 모두 `mailto:concierge@example.com`(플레이스홀더)로 바꿨습니다. 완료·상세 화면의 메일은 **해당 예약 내용(Ref·스팟·날짜·인원·이름·회신처)이 본문에 미리 채워진** 초안이며, 사용자가 자기 메일 앱에서 보내야만 전송됩니다.
- **결제는 "연결 예정" 배지로만** — 수수료 화면·완료 화면·My Pass 상세에서 `PayPal checkout — coming soon`으로 표기. 카드 결제·실결제 없음.
- **개인정보 제거** — 예약 이름 입력 예시가 실명처럼 보이던 placeholder를 `e.g. Alex Kim`으로 교체. 원본에 있던 개인 이메일은 어디에도 남기지 않았습니다.
- **내부용 Revenue 화면 제거** — 단위경제(수수료·인건비·CAC·PayPal 수수료 가정) 대시보드는 사업 내부 자료라 공개 빌드에서 마크업·CSS·스크립트를 모두 삭제했습니다(상단 Revenue 토글도 제거, `?` 파라미터로도 열리지 않음).
- **법적 고지** — 푸터의 Terms of Use·Privacy Policy(모달, 영어 본문 + 한국어 요약). 베타 고지, 예약·결제 없음, 플레이스홀더 연락처, localStorage 보관 항목(`kpass_booking_*`)과 삭제 방법, CDN 폰트 IP 전달, PayPal 미연결을 명시.

## 남은 플레이스홀더

- `concierge@example.com` — 컨시어지 문의/요청 수신(출시 전 임시 주소).
