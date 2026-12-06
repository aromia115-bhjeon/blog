# Design Specification (`design.md`) — BHJEON AI Blog

> **기준 문서**: [`content-input.md`](./content-input.md), [`prd.md`](./prd.md)  
> **디자인 벤치마크**: [Jaspreet Singh Portfolio](https://www.awwwards.com/sites/jaspreet-singh) · 에디토리얼 미니멀리즘

---

## 1. 디자인 원칙 (Design Principles)

1. **에디토리얼 여백과 볼드한 타이포그래피**
   - 장식적 요소보다 넉넉한 여백(Whitespace)과 명확한 타이포그래피 위계로 콘텐츠의 신뢰감을 전달한다.
   - 인쇄 매거진과 기술 노트의 중간 지점처럼, 전문적이면서도 차갑지 않은 실험·제작의 온도를 유지한다.
2. **가벼운 표면과 절제된 깊이감**
   - 카드 UI는 얇은 보더(`1px solid`)와 미세한 배경 톤 차이로 구분하며, 과도한 `box-shadow`, 네온 컬러, 넓은 면적의 그라데이션을 배제한다.
3. **정보 우선순위의 일관성**
   - 모바일(1열)에서 데스크톱(다열)으로 확장될 때도 `정체성(Hero) → 대표 결과물(Featured) → 주제 탐색(Categories) → 제작 방식(Workflow) → 운영자(About)`의 시선 흐름이 깨지지 않는다.
4. **의미 있는 모션과 정숙한 접근성**
   - 모든 데이터 시각화·스크롤 전환·모션 그래픽은 콘텐츠 이해를 돕는 수준으로 절제하며, `prefers-reduced-motion: reduce` 환경에서는 즉시 정적 레이아웃으로 전환한다.

---

## 2. 컬러 및 타이포그래피 방향 (Color & Typography)

### 2.1 컬러 시스템 (Neutral / Slate + Blue Accent)
`content-input.md` 가이드에 따라 **중립색(Neutral/Slate/Gray)**을 기본 배경과 본문에 사용하고, **파란색(Blue Accent)**을 버튼·링크·활성 상태 강조색으로 사용한다. 형광색 및 고채도 배경은 금지한다.

| 토큰명 | Light Mode | Dark Mode | 용도 |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#F8FAFC` (Slate 50) | `#0B1120` (Deep Slate) | 페이지 기본 배경 |
| `--bg-surface` | `#FFFFFF` | `#111827` (Gray 900) | 카드, 헤더, 드로어 표면 |
| `--bg-subtle` | `#F1F5F9` (Slate 100) | `#1E293B` (Slate 800) | 배지, 코드 블록, 호버 배경 |
| `--border-subtle` | `#E2E8F0` (Slate 200) | `#1F2937` (Gray 800) | 카드 및 섹션 구분선 |
| `--text-primary` | `#0F172A` (Slate 900) | `#F8FAFC` (Slate 50) | 제목, 핵심 본문 |
| `--text-secondary` | `#475569` (Slate 600) | `#94A3B8` (Slate 400) | 요약문, 메타데이터, 보조 설명 |
| `--accent-primary` | `#2563EB` (Blue 600) | `#3B82F6` (Blue 500) | 주 CTA 버튼, 활성 링크, 포커스 링 |
| `--accent-hover` | `#1D4ED8` (Blue 700) | `#60A5FA` (Blue 400) | 버튼/링크 호버 상태 |
| `--accent-soft` | `rgba(37, 99, 235, 0.08)` | `rgba(59, 130, 246, 0.14)` | 선택된 카테고리, 하이라이트 배경 |

### 2.2 타이포그래피 (Typography)
- **기본 본문/제목 폰트**: `'Pretendard Variable', 'Pretendard', 'Noto Sans KR', -apple-system, BlinkMacSystemFont, sans-serif`
- **코드/프롬프트/라벨 모노 폰트**: `'JetBrains Mono', 'Fira Code', monospace`
- **행간 및 가독 너비**:
  - 본문 최대 너비: `65ch` ~ `72ch` (긴 글 및 소개문 가독성 보장)
  - 한국어 본문 줄간격(`line-height`): `1.65` ~ `1.75`, 자간(`letter-spacing`): `-0.015em`
  - 제목(Hero `h1`): `clamp(2rem, 4.5vw, 3.5rem)`, `font-weight: 700`, `line-height: 1.2`
  - 섹션 제목(`h2`): `clamp(1.5rem, 2.5vw, 2.125rem)`, `font-weight: 700`

---

## 3. 레이아웃 규칙 & 반응형 기준 (Layout & Responsive Rules)

### 3.1 컨테이너 및 여백
- **최대 콘텐츠 너비**: `1120px` (좌우 패딩: 모바일 `20px`, 태블릿 `32px`, 데스크톱 `40px`)
- **섹션 수직 간격**: 모바일 `64px`, 태블릿 `88px`, 데스크톱 `112px`
- **카드 그리드 갭**: `20px` ~ `24px`

### 3.2 모바일 우선 브레이크포인트 (Mobile-First Breakpoints)
| 구분 | 기준 너비 | 그리드 및 레이아웃 변화 |
| :--- | :--- | :--- |
| **Mobile (Base)** | `360px ~ 639px` | 단일 컬럼(`1fr`), 햄버거 메뉴, Hero 스택 배치, 차트 세로 축소 대응 |
| **Small Tablet** | `min-width: 640px` | 카테고리 칩/카드 2열 배치, Footer 링크 가로 정렬 |
| **Tablet** | `min-width: 768px` | Featured Posts 2열, About 프로필 이미지+텍스트 2열 분할 |
| **Desktop** | `min-width: 1024px` | 데스크톱 상단 내비게이션 노출, Featured Posts 3열 균등 배치, Workflow 2열 스크롤 스토리텔링 |
| **Wide** | `min-width: 1280px` | `1120px` 중앙 고정 컨테이너 및 좌우 여백 확장 |

---

## 4. 접근성 기준 (Accessibility — WCAG 2.1 AA)

1. **시맨틱 HTML 구조**: `<header>`, `<nav aria-label="주 메뉴">`, `<main>`, `<section aria-labelledby="...">`, `<article>`, `<footer>` 엄격 사용.
2. **스킵 링크**: 페이지 최상단에 `본문으로 건너뛰기` 링크 제공 (포커스 시 노출).
3. **키보드 내비게이션**: 모든 버튼, 링크, 테마 토글, 카테고리 필터, 모바일 드로어가 `Tab`/`Shift+Tab`/`Enter`/`Space`/`Esc`로 완전 조작 가능.
4. **포커스 표시**: `:focus-visible`에 `2px solid var(--accent-primary)` + `offset: 2px` 적용.
5. **색상 대비**: 라이트/다크 모드 모두 본문 텍스트 `4.5:1` 이상, 큰 제목 및 UI 컨트롤 `3:1` 이상 유지.
6. **미디어 및 차트 대체 텍스트**:
   - 프로필 이미지(`assets/bhjeon.jpg`) 및 카드 썸네일에 맥락에 맞는 `alt` 제공.
   - Chart.js `<canvas>` 요소에 `role="img"` 및 `aria-label` 부여, 스크린 리더용 요약 텍스트(`sr-only` 테이블 또는 설명) 병행 제공.
7. **모션 감소 존중**: `@media (prefers-reduced-motion: reduce)`에서 CSS 트랜지션·패럴랙스·모션 그래픽 비활성화.

---

## 5. 레퍼런스 기반 인터랙션·시각화·모션 명세

### 5.1 데이터 시각화 (Chart.js)
- **참고 주소**: `https://www.chartjs.org/docs/latest/samples/information.html`
- **적용 섹션**: **Categories & Tech Overview** 섹션
- **선정 차트 및 구성**:
  1. **Doughnut / Polar Area 차트**: 블로그 4대 핵심 트랙 및 8대 카테고리 비중 시각화 (중앙 또는 툴팁에 항목별 설명 표시).
  2. **Radar 또는 Horizontal Bar 차트** (선택 탭 전환): 운영자의 AI 도구·웹 개발 역량 영역(`생성형 AI`, `프롬프트/에이전트`, `React/TS`, `AI 영상·음악`, `클라우드 배포`) 시각화.
- **구현 규칙**: `chart.js` 경량 트리셰이킹(`Chart.register(...)`) 적용, 라이트/다크 모드 전환 시 그리드선·라벨 컬러 동적 업데이트.

### 5.2 화면 전환 및 스크롤 인터랙션 (Scrollytelling)
- **참고 주소**: `https://seoul-one-day-many-stories.pegeechmco.chatgpt.site/`
- **적용 섹션**: **Workflow (`아이디어 → 실험 → 제작 → 기록`)** 및 섹션 진입부
- **구현 방식**:
  - `IntersectionObserver` 기반 단계별 활성화: 스크롤 위치에 따라 현재 Workflow 단계(`01 아이디어` ~ `04 기록`)가 하이라이트되고, 연결된 상세 카드가 부드럽게 페이드인(`opacity` + 미세 `translateY`) 전환된다.
  - 은은한 스크롤 패럴랙스 및 핵심 키워드 텍스트 하이라이트(밑줄/배경 톤 채움 애니메이션) 적용.

### 5.3 동적 모션 그래픽
- **참고 주소**: `https://jasonzhu.ai/en/prompts/claude-opus-5-5`
- **적용 섹션**: **Hero** 배경 포인트 및 **Prompt / Code 프리뷰 카드**
- **구현 방식**:
  - 과도한 3D/비디오 없이 경량 SVG/Canvas 또는 CSS 기반의 노드-라인/그리드 모션 그래픽과 프롬프트-코드 전환 마이크로 인터랙션을 구현한다.
  - 마우스 포인터 또는 스크롤에 미세하게 반응하되, 텍스트 가독성을 절대 방해하지 않는 낮은 대비(`opacity <= 0.25`)로 유지한다.

---

## 6. 페이지 섹션별 UI 명세

| 섹션 | 구성 요소 | UI/UX 세부 명세 |
| :--- | :--- | :--- |
| **1. Header** | 로고(`BHJEON AI Blog`), 메뉴(`Profile`, `App & Tool`, `Portfolio`, `Blog`, `Recent Works`, `Contacts`), **테마 토글**, 모바일 메뉴 | Sticky 상단 바(반투명 블러), `aria-expanded` 모바일 드로어, 라이트/다크 아이콘 토글 |
| **2. Hero** | 키워드 배지(`AI · 강의 · 클라우드`), `h1` 헤드라인, 설명문, **주 CTA(`최신 프로젝트`)**, 모션 그래픽 | 좌측(또는 중앙) 볼드 타이포그래피 + 우측 경량 모션 그래픽/프롬프트 프리뷰 |
| **3. Featured Posts** | 대표 글 3개 카드 (`일반앱`, `업무`, `미디어`) | 16:9 썸네일 슬롯, 카테고리 배지, 상태(`작성 중`), 제목, 한 줄 요약, 발행일/링크 슬롯 |
| **4. Categories** | 4대 핵심 트랙 + 8대 분류 필터 칩 + **Chart.js 차트** | 필터 클릭 시 활성 상태(Blue Accent) 전환 및 차트 데이터/설명 연동 |
| **5. Workflow** | `아이디어 → 실험 → 제작 → 기록` 4단계 스텝 | 스크롤 스토리텔링(좌측 Sticky 스텝 인디케이터 + 우측 단계별 카드 전환) |
| **6. About** | 프로필 사진(`assets/bhjeon.jpg`), 이름(`Aromia`), 직무, 소개글, CTA | 원형/라운딩 프로필 프레임, 읽기 편한 `65ch` 소개문, GitHub/YouTube 또는 프로필 CTA |
| **7. Footer** | 저작권 표기, GitHub, YouTube(`@VaraStory`), 확장 슬롯 | 2열(브랜드 요약 / 외부 링크) 심플 푸터. 비공개 이메일(`aromia115@gmail.com`) 미노출 |
