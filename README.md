# BHJEON AI Blog

> **생성형 AI와 웹 기술의 만남, 창작과 코드의 기록**

`BHJEON AI Blog`는 생성형 AI 크리에이터 겸 개발자 **Aromia**가 실무에 바로 활용할 수 있는 프롬프트, 웹 개발 코드, AI 영상·음악 제작 실험 과정을 기록하고 공유하는 한국어 개인 블로그 및 포트폴리오 랜딩 페이지입니다.

---

## 1. 프로젝트 개요

- **블로그명**: BHJEON AI Blog
- **운영자**: Aromia (생성형 AI 크리에이터 & 개발자)
- **핵심 가치**: 이론에 그치지 않고 바로 실무에 쓸 수 있는 구체적인 프롬프트와 개발 코드
- **주요 섹션**:
  - `Header`: 브랜드 로고, 6대 메뉴 내비게이션, 라이트/다크 모드 토글, 모바일 드로어
  - `Hero`: 한 줄 정체성, 핵심 설명, `최신 프로젝트` 주 CTA, 경량 모션 그래픽
  - `Featured Posts`: 대표 글 3선 (`일반앱`, `업무`, `미디어`)
  - `Categories`: 4대 핵심 트랙 및 8대 분류 필터 + Chart.js 기반 인터랙티브 시각화
  - `Workflow`: `아이디어 → 실험 → 제작 → 기록` 스크롤 스토리텔링
  - `About`: 운영자 소개 및 프로필(`assets/bhjeon.jpg`)
  - `Footer`: 저작권 및 공개 채널 (GitHub, YouTube `@VaraStory`)

> 기획·디자인·작업 문서는 [`prd.md`](./prd.md), [`design.md`](./design.md), [`tasks.md`](./tasks.md), [`content-input.md`](./content-input.md)에서 확인할 수 있습니다.

---

## 2. 예상 기술 스택

| 구분 | 기술 | 비고 |
| :--- | :--- | :--- |
| **코어** | React 18+, TypeScript (`strict` 모드) | 컴포넌트 기반 UI 및 정적 타입 안정성 |
| **번들러** | Vite | 빠른 HMR 개발 서버 및 최적화된 정적 빌드 |
| **스타일링** | CSS Variables (Design Tokens) + 모듈형 CSS | 무거운 외부 UI 프레임워크 미사용, 라이트/다크 모드 지원 |
| **데이터 시각화** | Chart.js (`chart.js`) | 주제/역량 분포 인터랙티브 차트 |
| **모션/인터랙션** | IntersectionObserver + 경량 SVG/Canvas | `prefers-reduced-motion` 환경 완벽 준수 |
| **콘텐츠 관리** | 로컬 TypeScript / JSON (`src/data/`) | 외부 CMS/DB 없는 순수 정적 구조 |

---

## 3. 프로젝트 폴더 구조 (예정)

```text
Blog1/
├── assets/               # 원본 미디어 에셋 (bhjeon.jpg 등)
├── public/               # 정적 서빙 파일 (빌드 시 루트로 복사)
├── src/
│   ├── components/       # 섹션별 UI 컴포넌트 (Header, Hero, FeaturedPosts 등)
│   ├── data/             # 로컬 블로그/포트폴리오 데이터 (SSOT 기반)
│   ├── hooks/            # useTheme, useScrollReveal, usePrefersReducedMotion
│   ├── styles/           # 디자인 토큰(tokens.css) 및 전역 스타일(global.css)
│   ├── types/            # TypeScript 인터페이스 정의
│   └── utils/            # 유틸리티 함수
├── content-input.md      # 블로그 콘텐츠 단일 진실 공급원(SSOT)
├── prd.md                # 제품 요구사항 문서
├── design.md             # UI/UX 및 접근성 설계 명세
├── tasks.md              # 단계별 구현 체크리스트
└── README.md             # 프로젝트 안내서
```

---

## 4. 로컬 실행 및 빌드 명령 (구현 단계 적용 예정)

> 현재 단계는 기획·설계 및 폴더 구조 구성 단계입니다. 코드 구현 이후 아래 명령으로 로컬 실행 및 빌드를 수행합니다.

```bash
# 1. 의존성 설치
npm install

# 2. 로컬 개발 서버 실행
npm run dev

# 3. TypeScript 타입 체크
npx tsc --noEmit

# 4. 프로덕션 정적 빌드 (dist/ 생성)
npm run build

# 5. 빌드 결과물 로컬 미리보기
npm run preview
```

---

## 5. GitHub Pages 배포 계획

1. **Vite `base` 경로 설정**:
   - 저장소(`https://github.com/aromia115-bhjeon/blog`) 경로에 맞춰 `vite.config.ts`에 `base: '/blog/'` 설정 (커스텀 도메인 사용 시 `'/'`).
2. **Supabase 환경 변수 및 GitHub Repository Secrets 설정**:
   - 로컬 개발 시 루트에 `.env` 파일을 만들고 `.env.example`을 참고해 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 입력합니다.
   - GitHub 저장소 `Settings → Secrets and variables → Actions → New repository secret`에 아래 2개 시크릿을 등록합니다:
     - `VITE_SUPABASE_URL`: Supabase Project URL
     - `VITE_SUPABASE_ANON_KEY`: Supabase `anon` public key
   - Supabase SQL Editor에서 `supabase/schema.sql`을 실행해 `blog_items` 테이블, `blog-media` 버킷, 공개 읽기/관리자 쓰기 RLS 정책을 생성하고, 필요 시 `node --experimental-strip-types scripts/seed-supabase.ts`로 초기 시드 데이터를 업로드합니다.
3. **GitHub Actions 자동 배포**:
   - `.github/workflows/deploy.yml`을 구성하여 `main` 브랜치 푸시 시 `npm ci` → `npm run typecheck && npm run build` → `actions/deploy-pages`로 `dist/` 정적 파일을 자동 배포.
3. **정적 에셋 경로 검증**:
   - 프로필 이미지(`assets/bhjeon.jpg`) 등 정적 리소스는 `import.meta.env.BASE_URL` 또는 ES 모듈 임포트를 사용해 서브패스 환경에서도 404 없이 로드되도록 처리.
4. *(대안)* Vercel 또는 Netlify 연동 시에도 동일한 `npm run build` (`dist/`) 출력물로 무설정 자동 배포 가능.

---

## 6. 공개 채널

- **GitHub**: [https://github.com/aromia115-bhjeon/blog](https://github.com/aromia115-bhjeon/blog)
- **YouTube**: [@VaraStory](https://youtube.com/@VaraStory)
