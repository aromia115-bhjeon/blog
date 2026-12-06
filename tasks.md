# Implementation Tasks (`tasks.md`) — BHJEON AI Blog

> **목적**: `prd.md`와 `design.md`를 바탕으로 React + TypeScript + Vite 랜딩 페이지 MVP를 구현하기 위한 단계별 작업 체크리스트 및 완료 조건

---

## 권장 구현 순서 (Recommended Order)

`Phase 1 (초기화 및 토큰)` → `Phase 2 (데이터 모델 및 훅)` → `Phase 3 (기본 레이아웃 및 섹션)` → `Phase 4 (차트·모션·스크롤 인터랙션)` → `Phase 5 (접근성·반응형 검증)` → `Phase 6 (빌드 및 GitHub Pages 배포)`

---

## Phase 1: 프로젝트 초기화 및 디자인 토큰 구축

- [ ] **1.1 Vite + React + TypeScript 프로젝트 세팅**
  - `package.json`, `tsconfig.json`(`strict: true`), `vite.config.ts`(GitHub Pages `base` 설정 포함) 구성
  - **완료 조건**: `npm install` 후 `npm run dev` 및 `npm run typecheck`가 에러 없이 실행됨
- [ ] **1.2 에셋 및 HTML 기본 메타데이터 구성**
  - `assets/bhjeon.jpg`를 Vite 정적 경로(`public/assets/bhjeon.jpg` 또는 `src/assets/`)에 배치
  - `index.html`에 `<html lang="ko">`, SEO 메타 태그, Pretendard 웹폰트 로드 및 FOUC(테마 깜빡임) 방지 스크립트 추가
  - **완료 조건**: 한국어 문서 언어 지정 및 초기 로드 시 테마 깜빡임 없음
- [ ] **1.3 CSS 디자인 토큰 및 다크/라이트 테마 변수 정의**
  - `src/styles/tokens.css`, `src/styles/global.css` 작성 (Neutral/Slate, Blue Accent, 타이포그래피 스케일, `@media (prefers-reduced-motion: reduce)`)
  - **완료 조건**: `[data-theme="light"]` / `[data-theme="dark"]` 전환 시 모든 색상 토큰이 일관되게 변경됨

---

## Phase 2: 타입 정의, 로컬 데이터 및 커스텀 훅 구현

- [ ] **2.1 TypeScript 타입 정의 (`src/types/blog.ts`)**
  - `FeaturedPost`, `CategoryItem`, `WorkflowStep`, `OperatorProfile`, `NavItem`, `ExternalLink` 인터페이스 정의
  - **완료 조건**: `any` 타입 없이 `strict` 모드 컴파일 통과
- [ ] **2.2 `content-input.md` 기반 로컬 데이터 구축 (`src/data/blogData.ts`)**
  - 블로그 기본 정보, 6대 내비게이션, 대표 글 3선(`일반앱`, `업무`, `미디어`), 4대 핵심 트랙 + 8대 카테고리, Workflow 4단계, 운영자 Aromia 정보, 공개 링크(GitHub, YouTube `@VaraStory`) 입력
  - 비공개 이메일(`aromia115@gmail.com`) 미포함 검증
  - **완료 조건**: `content-input.md`의 SSOT 정보와 100% 일치
- [ ] **2.3 테마 및 스크롤/모션 훅 구현 (`src/hooks/`)**
  - `useTheme.ts`: 시스템 설정 감지 + `localStorage` 저장 + 토글 함수
  - `usePrefersReducedMotion.ts`: 미디어 쿼리 감지 훅
  - `useScrollReveal.ts`: `IntersectionObserver` 기반 가시성/활성 섹션 감지 훅
  - **완료 조건**: 훅 단독 테스트 또는 컴포넌트 연동 시 상태 전환 및 클린업(`disconnect`) 정상 동작

---

## Phase 3: 핵심 섹션 UI 컴포넌트 구현

- [ ] **3.1 SkipLink & Header (`src/components/Header.tsx`)**
  - 브랜드 로고(`BHJEON AI Blog`), 데스크톱 내비게이션, 라이트/다크 모드 토글 버튼, 모바일 햄버거 드로어 구현
  - **완료 조건**: 모바일(`360px`)과 데스크톱(`1280px`)에서 내비게이션 및 테마 전환 정상 작동, `Esc`로 모바일 메뉴 닫힘
- [ ] **3.2 Hero (`src/components/Hero.tsx`)**
  - `h1` 헤드라인(`생성형 AI와 웹 기술의 만남, 창작과 코드의 기록`), 핵심 가치 설명, 주 CTA 버튼(`최신 프로젝트`) 배치
  - **완료 조건**: 첫 화면(`100vh` 이내)에 헤드라인·설명·주 CTA가 모두 노출됨
- [ ] **3.3 Featured Posts (`src/components/FeaturedPosts.tsx`)**
  - 대표 글 3선 카드 그리드(모바일 1열, 태블릿 2열, 데스크톱 3열), 썸네일 슬롯, 카테고리/상태 배지, 요약, 링크 처리
  - **완료 조건**: 3개 카드 높이가 균형 있게 정렬되고, 링크 미입력(`작성 중`) 상태가 명확히 안내됨
- [ ] **3.4 Categories (`src/components/Categories.tsx`)**
  - 4대 핵심 트랙 카드 + 8대 아카이브 태그 필터 UI 구현
  - **완료 조건**: 카테고리 선택 시 활성 스타일(Blue Accent) 및 연계 설명이 즉시 갱신됨
- [ ] **3.5 About (`src/components/About.tsx`)**
  - `assets/bhjeon.jpg` 프로필 이미지(`alt` 포함), 이름(`Aromia`), 직무, 소개글(`65ch` 제한), 외부 프로필 CTA 구현
  - **완료 조건**: 이미지 깨짐 없이 로드되며, 모바일/데스크톱 반응형 배치 정상 동작
- [ ] **3.6 Footer (`src/components/Footer.tsx`)**
  - 저작권 표기, GitHub 및 YouTube(`@VaraStory`) 링크(새 탭 `rel="noopener noreferrer"`), 확장용 소셜 슬롯 배치
  - **완료 조건**: 비공개 연락처가 노출되지 않으며 외부 링크 보안 속성 적용 완료

---

## Phase 4: 데이터 시각화, 스크롤 스토리텔링 및 모션 그래픽

- [ ] **4.1 Chart.js 인터랙티브 차트 구현 (`src/components/TopicChart.tsx`)**
  - `chart.js` 설치 및 트리셰이킹 등록
  - Categories 섹션 내 주제/역량 분포 차트(Doughnut 또는 Radar/Bar) 구현
  - 라이트/다크 모드 전환 시 차트 컬러/그리드 동적 업데이트 및 `aria-label`·대체 요약 텍스트 제공
  - **완료 조건**: 테마 전환 및 반응형 리사이즈 시 차트가 깨지지 않고 툴팁이 정상 동작함
- [ ] **4.2 Workflow 스크롤 스토리텔링 (`src/components/Workflow.tsx`)**
  - `아이디어 → 실험 → 제작 → 기록` 4단계 Sticky 인디케이터 + 스크롤 연동 단계 하이라이트 및 페이드인 전환
  - **완료 조건**: 스크롤에 따라 현재 단계가 자연스럽게 전환되며 `prefers-reduced-motion` 시 정적 표시
- [ ] **4.3 Hero 동적 모션 그래픽 (`src/components/HeroMotion.tsx`)**
  - 경량 SVG/Canvas 노드·그리드 또는 프롬프트-코드 인터랙티브 프리뷰 모션 구현
  - **완료 조건**: `60fps` 수준 경량 렌더링 유지, 텍스트 대비 저해 없음, 모션 감소 모드 시 정지

---

## Phase 5: 접근성·반응형·품질 검증

- [ ] **5.1 키보드 내비게이션 및 스크린 리더 점검**
  - `Tab` 순서, `:focus-visible` 링, ARIA 속성(`aria-expanded`, `aria-controls`, `aria-pressed`, `role="img"`) 점검
  - **완료 조건**: 마우스 없이 전체 페이지 탐색 및 테마/필터/메뉴 조작 가능
- [ ] **5.2 반응형 및 브라우저 검증**
  - `360px`, `768px`, `1024px`, `1280px` 뷰포트에서 가로 스크롤(`overflow-x`) 및 레이아웃 깨짐 여부 확인
  - **완료 조건**: 모든 브레이크포인트에서 가로 스크롤 `0px` 및 정보 위계 유지
- [ ] **5.3 정적 분석 및 타입 체크**
  - `npx tsc --noEmit` 및 린트 실행
  - **완료 조건**: 경고/에러 `0`건

---

## Phase 6: 빌드 및 배포 준비

- [ ] **6.1 프로덕션 빌드 테스트**
  - `npm run build` 및 `npm run preview` 실행 후 정적 에셋(`bhjeon.jpg`, CSS, JS) 경로 검증
  - **완료 조건**: 콘솔 에러 및 404 리소스 `0`건
- [ ] **6.2 GitHub Pages 배포 워크플로 구성**
  - `.github/workflows/deploy.yml` 작성 (push 시 `dist/` 자동 빌드 및 GitHub Pages 배포)
  - **완료 조건**: `main` 브랜치 푸시 기준 배포 파이프라인 문서화 및 설정 완료
