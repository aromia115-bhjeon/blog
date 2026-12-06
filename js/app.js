(() => {
  "use strict";

  const THEME_STORAGE_KEY = "cinemind-theme";
  const DATA_URL = "./data/posts.json";

  // file:// 환경이나 CORS 제한 시에도 정상 동작하도록 제공하는 내장 폴백 데이터
  const FALLBACK_POSTS = [
    {
      id: "post-001",
      slug: "ai-tools-directory-overview",
      category: "AI 모델 & 툴 허브",
      subCategory: "AI Tools 디렉터리",
      title: "AI 영상 제작을 위한 핵심 AI Tools 디렉터리",
      summary:
        "기획부터 이미지, 영상, 사운드, 편집까지 1인 AI 영화 제작 파이프라인을 구성하는 핵심 도구(Gemini, Google Flow, AI Studio, Whisk, Suno, Vrew, Midjourney) 총정리.",
      toolsUsed: ["Gemini", "Google Flow", "AI Studio", "Whisk", "Suno", "Vrew", "Midjourney"],
      mediaUrl: "",
      promptSnippet:
        "Role: 1인 AI 영화감독. Goal: 시나리오(Gemini) -> 컨셉 이미지(Whisk/Midjourney) -> 영상 생성(Google Flow/Veo 3) -> 영화음악(Suno) -> 컷편집 및 자막(Vrew)으로 이어지는 통합 워크플로우 설계.",
      updatedAt: "2026-12-04",
      content:
        "## 1인 AI 영화 제작 시대의 핵심 도구 디렉터리\n\n이제는 개인도 AI를 활용하여 영화를 제작하는 시대입니다. 본 디렉터리는 영상 제작의 각 단계별로 최적화된 AI 툴을 정리한 아카이브입니다.\n\n### 1. 기획 · 시나리오 · 프롬프트 엔지니어링\n- **Gemini**: 서사 구조 설계, 영상심리학적 캐릭터 분석, 장면별 프롬프트 구체화 및 맞춤형 Gem 제작.\n- **Google AI Studio**: 시스템 프롬프트 튜닝, 대량 시나리오 테스트 및 구조화된 출력(JSON/대본) 생성.\n\n### 2. 비주얼 컨셉 · 이미지 생성\n- **Whisk**: 피사체(Subject), 장면(Scene), 스타일(Style) 이미지를 조합하여 일관된 비주얼 레퍼런스 생성.\n- **Midjourney**: 높은 미학적 완성도와 시네마틱 톤앤매너를 갖춘 키프레임 및 컨셉 아트 제작.\n\n### 3. 영상 생성 · AI 디렉팅\n- **Google Flow**: Veo 기반의 시네마틱 영상 생성, 카메라 무빙 제어, 씬 연장 및 스토리보드 흐름 관리.\n\n### 4. 사운드 · 편집 · 후작업\n- **Suno**: 영화의 정서와 서사에 맞춘 오리지널 스코어(OST) 및 보컬/연주곡 작곡.\n- **Vrew**: AI 음성 합성(내레이션), 자동 자막 생성, 컷 편집을 통한 빠른 쇼츠 및 본편 완성."
    },
    {
      id: "post-002",
      slug: "google-ai-ecosystem-for-filmmakers",
      category: "AI 모델 & 툴 허브",
      subCategory: "플랫폼 가이드",
      title: "Google AI 영상 생태계: AI Studio, Whisk, Flow 연결 가이드",
      summary:
        "Google AI Studio에서 텍스트로 설계한 컨셉을 Whisk의 비주얼 믹스로 구체화하고, Google Flow에서 살아 움직이는 영상으로 연결하는 실전 가이드.",
      toolsUsed: ["Gemini", "AI Studio", "Whisk", "Google Flow"],
      mediaUrl: "",
      promptSnippet:
        "Analyze the psychological motif of the scene in AI Studio, extract 3 visual anchors (Subject, Scene, Style) for Whisk, and output a 5-second camera movement prompt for Google Flow.",
      updatedAt: "2026-12-04",
      content:
        "## Google AI 도구의 유기적 연결\n\n단일 툴의 성능을 넘어 도구 간의 데이터와 미감을 연결할 때 AI 영화의 완성도가 높아집니다.\n\n### 단계별 활용 포인트\n1. **AI Studio (설계실)**: 장면의 심리적 상징과 대사, 샷 리스트를 정교하게 다듬습니다.\n2. **Whisk (비주얼 믹서)**: 복잡한 텍스트 프롬프트 대신 레퍼런스 이미지를 조합해 캐릭터와 배경의 일관성을 확보합니다.\n3. **Google Flow (촬영장)**: Whisk에서 만든 키프레임을 시작 프레임으로 지정하고, 카메라 워크와 조명을 제어하여 최종 샷을 렌더링합니다."
    },
    {
      id: "post-003",
      slug: "google-flow-agent-basics",
      category: "프롬프트 & Gems 스튜디오",
      subCategory: "에이전트 워크플로우",
      title: "Google Flow Agent 기본 사용법",
      summary:
        "Google Flow 내 에이전트 기능을 활용해 씬 구상부터 프롬프트 최적화, 카메라 앵글 및 컷 연결까지 자연스럽게 제어하는 기본 매뉴얼.",
      toolsUsed: ["Google Flow", "Gemini", "Veo 3"],
      mediaUrl: "",
      promptSnippet:
        "Create a slow dolly-in shot of a solitary figure sitting by a rainy window, warm tungsten indoor light contrasting with cool blue twilight outside, 35mm film grain, shallow depth of field.",
      updatedAt: "2026-12-04",
      content:
        "## Google Flow Agent란?\n\nGoogle Flow Agent는 감독의 추상적인 연출 의도를 영상 생성 모델(Veo)이 이해할 수 있는 구체적인 시네마틱 언어로 번역해 주는 조감독 역할을 수행합니다.\n\n### 기본 사용 3단계\n1. **씬 의도 입력**: \"주인공이 내면의 고립감을 느끼는 장면\"처럼 정서와 서사적 맥락을 입력합니다.\n2. **카메라 & 조명 지시**: 에이전트에게 렌즈 화각(예: 35mm, 85mm), 카메라 무빙(Dolly-in, Pan, Handheld), 조명 대비를 제안받습니다.\n3. **연속성 유지 (Scene Builder)**: 이전 샷의 마지막 프레임을 이어받아 다음 샷을 생성하고, 어색한 전환을 자연스럽게 다듬습니다."
    },
    {
      id: "post-004",
      slug: "miniature-chef-video-gem",
      category: "프롬프트 & Gems 스튜디오",
      subCategory: "커스텀 Gem 제작",
      title: "미니어처 요리사 영상 Gem 만들기",
      summary:
        "작은 미니어처 요리사가 거대한 실제 식재료 위에서 요리하는 초현실적 ASMR 쇼츠 영상을 자동 기획·프롬프트화하는 전용 Gemini Gem 구축기.",
      toolsUsed: ["Gemini", "Google Flow", "Midjourney", "Whisk"],
      mediaUrl: "",
      promptSnippet:
        "You are a Miniature Culinary Film Director Gem. Given any dish name, generate: (1) 4 macro-photography keyframes featuring tiny 2-inch chefs cooking on life-sized ingredients, (2) tactile ASMR sound cues, and (3) Veo 3 motion prompts with tilt-shift lens aesthetics.",
      updatedAt: "2026-12-04",
      content:
        "## 미니어처 요리사 영상 Gem 설계 목적\n\n반복적으로 인기 있는 미니어처 요리 쇼츠 시리즈를 일관된 퀄리티로 제작하기 위해, 요리 이름만 입력하면 샷 리스트와 이미지/영상 프롬프트를 즉시 출력하는 맞춤형 Gem을 제작했습니다.\n\n### Gem 시스템 지침(System Instructions) 핵심 요소\n- **스케일 대비 강조**: 실제 크기의 식재료(거대한 달걀, 거대한 팬케이크 등)와 1:30 비율의 미니어처 요리사들의 협동 작업 묘사.\n- **광학 설정 고정**: Macro lens, Tilt-shift effect, f/2.8 shallow depth of field, warm studio lighting.\n- **출력 포맷**: 4컷 스토리보드(도입-조리-클라이맥스-완성)와 각 컷별 영문 프롬프트 및 ASMR 사운드 가이드 제공."
    },
    {
      id: "post-005",
      slug: "veo-3-cinematic-video-production",
      category: "AI 크리에이티브 제작실",
      subCategory: "AI 영상 생성",
      title: "Veo 3 활용 동영상 제작: 시네마틱 퀄리티 끌어올리기",
      summary:
        "Veo 3의 물리 엔진, 표정 연기, 오디오 동시 생성 특성을 활용해 단순 클립이 아닌 영화적 서사가 담긴 장면을 연출하는 실전 제작 노트.",
      toolsUsed: ["Veo 3", "Google Flow", "Gemini", "Vrew"],
      mediaUrl: "",
      promptSnippet:
        "Medium close-up, slow tracking shot. An elderly ceramicist carefully brushes gold lacquer onto a cracked porcelain bowl. Soft morning light through shoji screen, dust motes floating, quiet ambient room tone and gentle brush strokes.",
      updatedAt: "2026-12-04",
      content:
        "## Veo 3로 영화적 리얼리즘 구현하기\n\nVeo 3는 빛의 산란, 물체의 질감, 미세한 인물의 시선 처리와 사운드 동기화에서 한 단계 도약한 성능을 보여줍니다.\n\n### 실전 연출 팁\n- **동작과 감정의 결합**: 단순히 '걷는다'가 아니라 '무거운 마음을 안고 천천히 창가로 다가간다'처럼 심리 상태가 신체 움직임에 드러나도록 기술합니다.\n- **사운드 큐(Audio Cue) 명시**: 대사, 호흡 소리, 발걸음, 바람 소리 등 장면에 필요한 청각적 요소를 프롬프트에 함께 지정해 몰입감을 높입니다.\n- **빛의 방향성**: Backlight, Rim light, Chiaroscuro 등 구체적인 조명 용어를 사용해 영상심리학적 분위기를 구축합니다."
    },
    {
      id: "post-006",
      slug: "suno-film-score-composition",
      category: "AI 크리에이티브 제작실",
      subCategory: "AI 사운드 & 음악",
      title: "SUNO 영화음악 만들기: 장면의 심리를 울리는 오리지널 스코어",
      summary:
        "영상의 감정 곡선과 호흡에 맞춰 SUNO로 앰비언트, 첼로 솔로, 미니멀 피아노 등 맞춤형 영화음악(OST)을 작곡하는 프롬프트 전략.",
      toolsUsed: ["Suno", "Gemini", "Vrew"],
      mediaUrl: "",
      promptSnippet:
        "[Instrumental] Melancholic solo cello and sparse felt piano, slow tempo 68 BPM, cinematic film score, warm analog tape texture, emotional swell at 1:10, intimate and contemplative mood, no percussion.",
      updatedAt: "2026-12-04",
      content:
        "## 영화에서 음악은 보이지 않는 내면의 목소리다\n\nAI 영상 제작에서 시각적 완성도만큼 중요한 것이 청각적 정서입니다. SUNO를 활용하면 저작권 걱정 없이 작품의 테마에 꼭 맞는 오리지널 스코어를 제작할 수 있습니다.\n\n### 영화음악 프롬프트 구성 공식\n1. **악기 편성(Instrumentation)**: Solo cello, Felt piano, Ambient synth pad, String quartet 등 소편성 위주로 명확히 지정합니다.\n2. **템포와 다이내믹(Tempo & Dynamics)**: 60~75 BPM의 느린 호흡, Gradual crescendo(점진적 고조) 등을 명시합니다.\n3. **질감과 분위기(Texture & Mood)**: Intimate, Contemplative, Warm analog, Noir tension 등 영상심리학적 톤을 반영합니다.\n4. **Instrumental 태그 활용**: 대사나 내레이션과 겹치지 않도록 가사 없는 연주곡 설정을 명확히 합니다."
    },
    {
      id: "post-007",
      slug: "kintsugi-jar-film-psychology",
      category: "AI 영상 작품 & 강의자료",
      subCategory: "AI 단편 영화 & 심리 해석",
      title: "킨츠기 항아리: 상처와 회복의 영상심리학",
      summary:
        "깨진 도자기의 틈을 금으로 메우는 '킨츠기(Kintsugi)' 기법을 모티프로, 인간의 심리적 상처와 치유 과정을 시각화한 AI 단편 영상 및 심리학 분석.",
      toolsUsed: ["Gemini", "Midjourney", "Google Flow", "Veo 3", "Suno"],
      mediaUrl: "",
      promptSnippet:
        "Close-up of a fractured dark ceramic jar being delicately repaired with liquid gold (Kintsugi). Symbolic visual metaphor for psychological resilience and post-traumatic growth, warm golden glow illuminating the cracks.",
      updatedAt: "2026-12-04",
      content:
        "## 작품 개요: 《킨츠기 항아리》\n\n부서짐은 끝이 아니라 새로운 빛이 스며드는 틈입니다. 본 작품은 상실과 균열을 경험한 내면이 어떻게 자신의 상처를 숨기지 않고 금빛 서사로 승화시키는지를 시네마틱 은유로 그려냅니다.\n\n### 영상심리학적 관전 포인트\n- **균열의 미학**: 완벽하게 매끈한 과거로 돌아가는 것이 아니라, 깨진 흔적을 정직하게 마주하고 금으로 잇는 '외상 후 성장(Post-Traumatic Growth)'의 시각화.\n- **색채 대비**: 어둡고 거친 도자기 질감(상실과 고통)과 따뜻한 금빛(수용과 통합)의 시각적 대비를 통해 치유의 감정을 전달합니다."
    },
    {
      id: "post-008",
      slug: "empty-birdcage-film",
      category: "AI 영상 작품 & 강의자료",
      subCategory: "AI 단편 영화 & 심리 해석",
      title: "텅빈 새장: 자유와 애착 사이의 심리적 은유",
      summary:
        "열려 있는 텅 빈 새장을 바라보는 시선을 통해, 통제와 집착을 내려놓고 진정한 자유로 나아가는 내면의 전환을 담은 AI 영상 작품.",
      toolsUsed: ["Gemini", "Whisk", "Google Flow", "Suno", "Vrew"],
      mediaUrl: "",
      promptSnippet:
        "A vintage brass birdcage with its door gently swinging open in an empty sunlit room, white curtains blowing softly in the breeze, dust particles in golden hour light, poetic and bittersweet stillness.",
      updatedAt: "2026-12-04",
      content:
        "## 작품 개요: 《텅빈 새장》\n\n새장이 비어 있다는 것은 상실일까요, 아니면 비로소 시작된 자유일까요? 《텅빈 새장》은 관계와 자아에 대한 애착이 만들어낸 보이지 않는 틀을 성찰하는 1분 30초 분량의 AI 시네마 에세이입니다.\n\n### 연출 및 심리 해석\n- **정적 프레임과 바람의 움직임**: 새장의 고정된 금속 프레임과 창문 너머로 불어오는 바람(커튼의 흔들림)을 대비시켜 '머무름'과 '떠남'의 심리적 긴장을 표현했습니다.\n- **여백의 사운드**: SUNO로 제작한 미니멀한 피아노 단음과 공간의 잔향을 배치해 관객 스스로 자신의 '새장'을 떠올릴 수 있는 여백을 남겼습니다."
    },
    {
      id: "post-009",
      slug: "good-will-hunting-diamond-sutra",
      category: "AI 영상 작품 & 강의자료",
      subCategory: "영상심리학 특강",
      title: "굿윌헌팅의 금강경 해석: '네 잘못이 아니야'와 무주상보시",
      summary:
        "영화 《굿 윌 헌팅》의 핵심 치유 장면을 금강경의 '응무소주 이생기심(應無所住 而生其心)'과 방어기제 해체의 관점에서 풀어낸 영상심리학 강의자료.",
      toolsUsed: ["Gemini", "AI Studio", "Vrew"],
      mediaUrl: "",
      promptSnippet:
        "Lecture Outline: Compare Sean Maguire's repeated 'It's not your fault' scene in Good Will Hunting with the Diamond Sutra's concept of non-abiding mind (無住) and letting go of ego-defense mechanisms.",
      updatedAt: "2026-12-04",
      content:
        "## 영화 《굿 윌 헌팅》과 금강경의 만남\n\n천재적인 지능 뒤에 어린 시절의 트라우마와 철저한 방어기제를 숨기고 살아가는 윌 헌팅. 심리상담사 숀 맥과이어와의 만남은 서구 심리치료와 동양 불교 철학이 만나는 지점을 보여줍니다.\n\n### 주요 강의 아젠다\n1. **지적 방어와 아상(我相)**: 윌이 책과 지식으로 타인을 밀어내는 태도는 스스로를 보호하기 위해 세운 견고한 자아의 성벽(아상)입니다.\n2. **'It's not your fault'의 반복과 해체**: 논리적 설득이 아닌 조건 없는 공명과 반복된 진실의 언어는 윌이 붙잡고 있던 죄책감이라는 관념을 무너뜨립니다.\n3. **응무소주 이생기심(應無所住 而生其心)**: 과거의 상처에도, 타인의 시선에도 머무르지 않을 때 비로소 윌은 보스턴을 떠나 진정한 삶의 주체로 걸어 나갈 수 있게 됩니다."
    },
    {
      id: "post-010",
      slug: "2026-summer-shorts-making",
      category: "AI 영상 작품 & 강의자료",
      subCategory: "실습 커리큘럼",
      title: "2026-여름학기 쇼츠 영상 만들기",
      summary:
        "기획부터 AI 이미지/영상 생성, SUNO 배경음악, Vrew 자막 편집까지 하루 만에 완성하는 2026년 여름학기 AI 쇼츠 제작 워크숍 강의안.",
      toolsUsed: ["Gemini", "Whisk", "Google Flow", "Veo 3", "Suno", "Vrew"],
      mediaUrl: "",
      promptSnippet:
        "Workshop Curriculum: 60-second vertical AI short film (9:16). Step 1: 3-act micro-script in Gemini -> Step 2: 4 keyframes in Whisk -> Step 3: Motion clips in Google Flow -> Step 4: OST in Suno -> Step 5: Final cut & captions in Vrew.",
      updatedAt: "2026-12-04",
      content:
        "## 2026-여름학기 AI 쇼츠 영상 제작 워크숍\n\n짧지만 강렬한 여운을 남기는 60초 세로형(9:16) AI 쇼츠를 직접 기획하고 완성하는 실전 커리큘럼입니다.\n\n### 커리큘럼 구성\n- **1교시 | 서사 기획**: Gemini를 활용해 15초-30초-15초(도입-전환-여운) 구조의 마이크로 시나리오 작성.\n- **2교시 | 비주얼 설계**: Whisk와 Midjourney로 통일감 있는 4~6장의 키프레임 이미지 생성.\n- **3교시 | 영상화**: Google Flow(Veo 3)를 사용해 키프레임에 생동감 있는 카메라 무빙과 움직임 부여.\n- **4교시 | 사운드 및 최종 편집**: Suno로 분위기에 맞는 배경음악을 생성하고, Vrew에서 컷 편집·음성·자막을 결합해 최종 쇼츠 내보내기."
    }
  ];

  const state = {
    posts: [],
    activeCategory: "all",
    searchQuery: "",
    activePrompt: ""
  };

  const dom = {};

  function cacheDom() {
    dom.html = document.documentElement;
    dom.themeToggle = document.getElementById("themeToggle");
    dom.searchInput = document.getElementById("searchInput");
    dom.brand = document.querySelector(".brand");
    dom.navLinks = Array.from(document.querySelectorAll(".nav-link[data-category]"));

    dom.toolsSection = document.getElementById("toolsSection");
    dom.showcaseSection = document.getElementById("showcaseSection");
    dom.promptsLecturesSection = document.getElementById("promptsLecturesSection");

    dom.toolsGrid = document.getElementById("toolsGrid");
    dom.showcaseGrid = document.getElementById("showcaseGrid");
    dom.promptsList = document.getElementById("promptsList");
    dom.lecturesList = document.getElementById("lecturesList");

    dom.detailModal = document.getElementById("detailModal");
    dom.modalClose = document.getElementById("modalClose");
    dom.modalCategory = document.getElementById("modalCategory");
    dom.modalSubCategory = document.getElementById("modalSubCategory");
    dom.modalDate = document.getElementById("modalDate");
    dom.modalTitle = document.getElementById("modalTitle");
    dom.modalSummary = document.getElementById("modalSummary");
    dom.modalTools = document.getElementById("modalTools");
    dom.modalMediaWrap = document.getElementById("modalMediaWrap");
    dom.modalPromptBox = document.getElementById("modalPromptBox");
    dom.modalPromptText = document.getElementById("modalPromptText");
    dom.copyPromptBtn = document.getElementById("copyPromptBtn");
    dom.modalContent = document.getElementById("modalContent");
  }

  /* ========================================================================
     Theme Toggle & Persistence
     ======================================================================== */
  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    dom.html.setAttribute("data-theme", resolved);
    if (dom.themeToggle) {
      dom.themeToggle.setAttribute("aria-pressed", String(resolved === "light"));
    }
  }

  function initTheme() {
    let savedTheme = "dark";
    try {
      savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
    } catch {
      savedTheme = "dark";
    }
    applyTheme(savedTheme);

    if (dom.themeToggle) {
      dom.themeToggle.addEventListener("click", () => {
        const current = dom.html.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // localStorage가 비활성화된 환경에서도 오류 없이 동작
        }
      });
    }
  }

  /* ========================================================================
     Data Loading with Fallback
     ======================================================================== */
  async function loadPosts() {
    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Empty posts payload");
      }
      state.posts = data;
    } catch {
      state.posts = FALLBACK_POSTS;
    }
  }

  /* ========================================================================
     Helpers
     ======================================================================== */
  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMarkdownLite(markdown) {
    const lines = String(markdown ?? "").split(/\r?\n/);
    const htmlParts = [];
    let inList = false;

    const formatInline = (str) =>
      escapeHtml(str).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        continue;
      }

      if (line.startsWith("### ")) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(`<h4>${formatInline(line.slice(4))}</h4>`);
      } else if (line.startsWith("## ")) {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(`<h3>${formatInline(line.slice(3))}</h3>`);
      } else if (line.startsWith("- ")) {
        if (!inList) {
          htmlParts.push("<ul>");
          inList = true;
        }
        htmlParts.push(`<li>${formatInline(line.slice(2))}</li>`);
      } else {
        if (inList) {
          htmlParts.push("</ul>");
          inList = false;
        }
        htmlParts.push(`<p>${formatInline(line)}</p>`);
      }
    }

    if (inList) {
      htmlParts.push("</ul>");
    }
    return htmlParts.join("");
  }

  function matchesSearch(post, query) {
    if (!query) return true;
    const q = query.toLowerCase();
    const haystack = [
      post.title,
      post.summary,
      post.subCategory,
      post.category,
      post.promptSnippet,
      ...(Array.isArray(post.toolsUsed) ? post.toolsUsed : [])
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  }

  function createTagsHtml(toolsUsed) {
    if (!Array.isArray(toolsUsed) || toolsUsed.length === 0) return "";
    return toolsUsed
      .map((tool) => `<span class="tag">${escapeHtml(tool)}</span>`)
      .join("");
  }

  function createEmptyCardHtml(message) {
    return `<div class="empty-state" role="status">${escapeHtml(message)}</div>`;
  }

  /* ========================================================================
     Rendering Sections
     ======================================================================== */
  function renderToolCard(post) {
    return `
      <article class="tool-card" tabindex="0" data-post-id="${escapeHtml(post.id)}">
        <div class="card-meta">
          <span class="badge badge-gold">${escapeHtml(post.subCategory)}</span>
          <span class="card-date">${escapeHtml(post.updatedAt)}</span>
        </div>
        <h3 class="card-title">${escapeHtml(post.title)}</h3>
        <p class="card-summary">${escapeHtml(post.summary)}</p>
        <div class="tag-row">${createTagsHtml(post.toolsUsed)}</div>
      </article>
    `;
  }

  function renderShowcaseCard(post, index) {
    const posterClasses = ["", "poster-amber", "poster-indigo"];
    const posterClass = posterClasses[index % posterClasses.length];
    const ratioLabel = post.category === "AI 크리에이티브 제작실" ? "PRODUCTION" : "16:9 CINEMA";
    const shortTitle = post.title.split(":")[0].trim();

    return `
      <article class="showcase-card" tabindex="0" data-post-id="${escapeHtml(post.id)}">
        <div class="showcase-poster ${posterClass}" aria-hidden="true">
          <span class="poster-ratio">${ratioLabel}</span>
          <span class="poster-title">${escapeHtml(shortTitle)}</span>
        </div>
        <div class="showcase-body">
          <div class="card-meta">
            <span class="badge badge-crimson">${escapeHtml(post.subCategory)}</span>
            <span class="card-date">${escapeHtml(post.updatedAt)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(post.title)}</h3>
          <p class="card-summary">${escapeHtml(post.summary)}</p>
          <div class="tag-row">${createTagsHtml(post.toolsUsed)}</div>
        </div>
      </article>
    `;
  }

  function renderListCard(post, badgeTone = "badge-gold") {
    return `
      <article class="list-card" tabindex="0" data-post-id="${escapeHtml(post.id)}">
        <div class="card-meta">
          <span class="badge ${badgeTone}">${escapeHtml(post.subCategory)}</span>
          <span class="card-date">${escapeHtml(post.updatedAt)}</span>
        </div>
        <h3 class="card-title">${escapeHtml(post.title)}</h3>
        <p class="card-summary">${escapeHtml(post.summary)}</p>
        <div class="tag-row">${createTagsHtml(post.toolsUsed)}</div>
      </article>
    `;
  }

  function renderAllSections() {
    const query = state.searchQuery.trim();
    const cat = state.activeCategory;

    const filtered = state.posts.filter((post) => {
      const catMatch = cat === "all" || post.category === cat;
      return catMatch && matchesSearch(post, query);
    });

    const toolPosts = filtered.filter((p) => p.category === "AI 모델 & 툴 허브");
    const showcasePosts = filtered.filter(
      (p) =>
        p.category === "AI 크리에이티브 제작실" ||
        (p.category === "AI 영상 작품 & 강의자료" && p.subCategory !== "실습 커리큘럼")
    );
    const promptPosts = filtered.filter((p) => p.category === "프롬프트 & Gems 스튜디오");
    const lecturePosts = filtered.filter((p) => p.category === "AI 영상 작품 & 강의자료");

    // 섹션 가시성 제어
    const showTools = cat === "all" || cat === "AI 모델 & 툴 허브";
    const showShowcase = cat === "all" || cat === "AI 크리에이티브 제작실";
    const showPromptsCol = cat === "all" || cat === "프롬프트 & Gems 스튜디오";
    const showLecturesCol = cat === "all" || cat === "AI 영상 작품 & 강의자료";

    if (dom.toolsSection) dom.toolsSection.hidden = !showTools;
    if (dom.showcaseSection) dom.showcaseSection.hidden = !showShowcase;
    if (dom.promptsLecturesSection) {
      dom.promptsLecturesSection.hidden = !showPromptsCol && !showLecturesCol;
    }

    if (dom.promptsList && dom.promptsList.parentElement) {
      dom.promptsList.parentElement.hidden = !showPromptsCol;
    }
    if (dom.lecturesList && dom.lecturesList.parentElement) {
      dom.lecturesList.parentElement.hidden = !showLecturesCol;
    }

    if (dom.toolsGrid) {
      dom.toolsGrid.innerHTML = toolPosts.length
        ? toolPosts.map(renderToolCard).join("")
        : createEmptyCardHtml("검색 조건에 맞는 AI 툴이 없습니다.");
    }

    if (dom.showcaseGrid) {
      dom.showcaseGrid.innerHTML = showcasePosts.length
        ? showcasePosts.map(renderShowcaseCard).join("")
        : createEmptyCardHtml("검색 조건에 맞는 쇼케이스 작품이 없습니다.");
    }

    if (dom.promptsList) {
      dom.promptsList.innerHTML = promptPosts.length
        ? promptPosts.map((p) => renderListCard(p, "badge-gold")).join("")
        : createEmptyCardHtml("검색 조건에 맞는 프롬프트/Gem 항목이 없습니다.");
    }

    if (dom.lecturesList) {
      dom.lecturesList.innerHTML = lecturePosts.length
        ? lecturePosts.map((p) => renderListCard(p, "badge-crimson")).join("")
        : createEmptyCardHtml("검색 조건에 맞는 작품/강의자료가 없습니다.");
    }
  }

  /* ========================================================================
     Navigation & Search Events
     ======================================================================== */
  function setActiveCategory(category) {
    state.activeCategory = category || "all";
    dom.navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.category === state.activeCategory);
    });
    renderAllSections();
  }

  function initNavigationAndSearch() {
    dom.navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const selectedCategory = link.dataset.category || "all";
        setActiveCategory(selectedCategory);

        if (selectedCategory === "all") {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    });

    if (dom.brand) {
      dom.brand.addEventListener("click", (event) => {
        event.preventDefault();
        state.searchQuery = "";
        if (dom.searchInput) dom.searchInput.value = "";
        setActiveCategory("all");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (dom.searchInput) {
      dom.searchInput.addEventListener("input", (event) => {
        state.searchQuery = event.target.value || "";
        renderAllSections();
      });
    }
  }

  /* ========================================================================
     Detail Modal & One-Click Prompt Copy
     ======================================================================== */
  function openModal(post) {
    if (!dom.detailModal || !post) return;

    dom.modalCategory.textContent = post.category || "";
    dom.modalSubCategory.textContent = post.subCategory || "";
    dom.modalDate.textContent = post.updatedAt || "";
    dom.modalTitle.textContent = post.title || "";
    dom.modalSummary.textContent = post.summary || "";
    dom.modalTools.innerHTML = createTagsHtml(post.toolsUsed);

    if (post.mediaUrl) {
      dom.modalMediaWrap.hidden = false;
      const safeUrl = escapeHtml(post.mediaUrl);
      dom.modalMediaWrap.innerHTML = `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">관련 미디어 / 참고 링크 열기 ↗</a>`;
    } else {
      dom.modalMediaWrap.hidden = true;
      dom.modalMediaWrap.innerHTML = "";
    }

    state.activePrompt = post.promptSnippet || "";
    if (state.activePrompt) {
      dom.modalPromptBox.hidden = false;
      dom.modalPromptText.textContent = state.activePrompt;
      dom.copyPromptBtn.textContent = "프롬프트 복사";
    } else {
      dom.modalPromptBox.hidden = true;
      dom.modalPromptText.textContent = "";
    }

    dom.modalContent.innerHTML = renderMarkdownLite(post.content);

    dom.detailModal.hidden = false;
    dom.detailModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (dom.modalClose) dom.modalClose.focus();
  }

  function closeModal() {
    if (!dom.detailModal || dom.detailModal.hidden) return;
    dom.detailModal.hidden = true;
    dom.detailModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  async function copyPromptToClipboard(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    if (dom.copyPromptBtn) {
      dom.copyPromptBtn.textContent = "복사 완료!";
      window.setTimeout(() => {
        if (dom.copyPromptBtn) {
          dom.copyPromptBtn.textContent = "프롬프트 복사";
        }
      }, 1800);
    }
  }

  function initModalEvents() {
    document.addEventListener("click", (event) => {
      const closeTarget = event.target.closest("[data-modal-close]");
      if (closeTarget) {
        closeModal();
        return;
      }

      const card = event.target.closest("[data-post-id]");
      if (card) {
        const post = state.posts.find((item) => item.id === card.dataset.postId);
        if (post) openModal(post);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal();
        return;
      }

      if (event.key === "Enter" || event.key === " ") {
        const card = document.activeElement?.closest?.("[data-post-id]");
        if (card) {
          event.preventDefault();
          const post = state.posts.find((item) => item.id === card.dataset.postId);
          if (post) openModal(post);
        }
      }
    });

    if (dom.copyPromptBtn) {
      dom.copyPromptBtn.addEventListener("click", () => {
        copyPromptToClipboard(state.activePrompt);
      });
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  async function init() {
    cacheDom();
    initTheme();
    initNavigationAndSearch();
    initModalEvents();
    await loadPosts();
    renderAllSections();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
