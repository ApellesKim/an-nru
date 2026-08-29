# 안느루 (AN NRU) — 군산 독채 풀빌라 웹사이트

빌드 도구 없이 동작하는 정적 사이트입니다. HTML · CSS · JS 파일만 있으면 어디서든 그대로 올라갑니다.

```
an_nru/
├─ index.html          메인
├─ space.html          공간
├─ gallery.html        갤러리
├─ info.html           이용안내 (요금 · 예약 · 이용수칙)
├─ location.html       오시는 길
├─ robots.txt / sitemap.xml
└─ assets/
   ├─ css/style.css        전체 스타일 (색상 토큰 → 컴포넌트 → 섹션 → 반응형)
   ├─ js/site.config.js    ★ 전화번호 · 예약링크 · 지도키  ← 여기만 고치면 전 페이지 반영
   ├─ js/site.js           스크롤 애니메이션 · 메뉴 · 갤러리 · 지도
   ├─ favicon.svg
   └─ img/                 웹용으로 변환된 사진 (webp + jpg, 4가지 크기)
└─ _originals/           원본 사진 보관함 — 업로드하지 않아도 됩니다
   ├─ naver/                네이버 플레이스에 등록된 원본 (최대 4000×3000)
   └─ instagram/            인스타그램에서 가져온 사진 (640px)
```

## 1. 로컬에서 보기

```bash
npx serve -l 4173 .
```

브라우저에서 `http://localhost:4173` 을 엽니다. (파일을 더블클릭해서 열면 일부 기능이 제한됩니다.)

## 2. 배포

정적 호스팅이면 어디든 됩니다. 폴더 전체를 업로드하면 끝입니다.

- **Netlify / Vercel** — 폴더를 그대로 드래그 앤 드롭 (가장 간단, 무료 HTTPS)
- `_originals/` 와 `tools/` 는 사이트 동작에 필요 없으니 빼고 올려도 됩니다 (용량 약 60MB 절약)
- **카페24 · 가비아 등 웹호스팅** — FTP로 `public_html` 아래에 폴더 내용 전부 업로드
- 도메인을 연결한 뒤에는 `sitemap.xml`, `robots.txt`, 각 HTML 상단의 `canonical` / `og:url` 에 있는
  `https://an-nru.kr/` 를 실제 주소로 바꿔주세요.

## 3. 자주 바꾸는 것들

### 전화번호 · 예약 링크 · SNS

`assets/js/site.config.js` 한 곳만 수정하면 5개 페이지 전부에 반영됩니다.

### 색상 팔레트

각 HTML 파일 두 번째 줄 `<html lang="ko" data-palette="green">` 의 값만 바꾸면 전체 톤이 바뀝니다.

| 값 | 컨셉 |
|---|---|
| (기본값, 생략 가능) | 딥 그린 & 페이블 워터 — 저수지와 산의 고요함 |
| `stone` | 워시드 오프화이트 & 스톤 — 아침 안개 낀 정갈한 공간 |
| `terracotta` | 노을빛 테라코타 & 미스티 파인 — 볕이 드는 시골집의 온기 |

### 사진 교체 / 추가

`assets/img/` 안의 파일은 `이름-가로크기.webp` / `.jpg` 형식으로, 한 장당 4가지 크기가 들어 있습니다.
새 사진을 받으면 아래 스크립트로 같은 형식을 다시 만들면 됩니다. (Python + Pillow 필요)

```bash
python3 tools/build-images.py
```

### 네이버 지도

지금은 주소 + 바로가기 버튼 형태의 **대체 화면**이 나옵니다. 실제 지도를 넣으려면:

1. [네이버 클라우드 플랫폼 콘솔](https://console.ncloud.com) → **Maps** → Application 등록
2. Web 서비스 URL에 실제 도메인(+ `http://localhost:4173`)을 등록
3. 발급된 **Key ID** 를 `assets/js/site.config.js` 의 `naverMap.keyId` 에 붙여넣기

키를 넣는 순간 `index.html` 과 `location.html` 의 지도가 자동으로 실제 지도로 바뀝니다.

## 4. 확인 후 수정이 필요한 부분

HTML 안에 `<!-- ★ 확인 필요 -->` 주석으로 표시해 두었습니다.

- `info.html` — **취소 · 환불 규정** (현재는 “예약 채널 정책을 따릅니다”로만 안내)
- `info.html` — **반려동물 동반 가능 여부**
- `info.html` — 수영장 이용 가능 시간 / 물 온도 안내
- `location.html` — **픽업 서비스 제공 여부**
- `location.html` — 대야역 · 군산시외버스터미널에서의 실제 소요 시간

## 5. 접근성 · 성능 메모

- 모든 사진은 `webp` 우선 + `jpg` 대체, `srcset` 4단계로 기기에 맞는 크기만 내려받습니다.
- `prefers-reduced-motion` 설정 시 모든 애니메이션이 자동으로 꺼집니다.
- 키보드만으로 전체 탐색이 가능하며, 갤러리는 `←` `→` `Esc` 로 조작됩니다.
- 구조화 데이터(`LodgingBusiness` JSON-LD)가 각 페이지에 들어 있어 검색 노출에 유리합니다.
