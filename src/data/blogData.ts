import type {
  ActiveMenu,
  ArchiveCategory,
  BlogPostCard,
  ContentCategory,
  ContentItem,
  CoreTrack,
  ExternalLink,
  FeaturedPost,
  NavItem,
  OperatorProfile,
  WorkflowStep,
} from '../types/blog';

export const CONTENT_CATEGORIES: ContentCategory[] = [
  'Notes',
  'Artworks',
  'Cinema',
  'Music',
  'App Lab',
];

export const BLOG_IDENTITY = {
  name: 'BHJEON AI Blog',
  headline: '상상을 코드와 미디어로 구현하는 곳,\n차세대 AI 창작과 기술의 기록',
  subHeadline:
    '다가올 AI 네이티브 제작 시대를 앞서 실험하며, 실전 프롬프트와 웹·앱 코드부터 시네마, 비주얼 아트, 사운드 디자인까지 미래 지향적 창작 시스템과 워크플로우를 구축해 나갑니다.',
  primaryCtaLabel: '최신 프로젝트',
  primaryCtaHref: '#recent-works',
  keywords: ['Agentic AI', 'Multimodal AI', 'Physical AI'],
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: 'notes', label: 'Notes', href: '#notes' },
  { id: 'artworks', label: 'Artworks', href: '#artworks' },
  { id: 'cinema', label: 'Cinema', href: '#cinema' },
  { id: 'music', label: 'Music', href: '#music' },
  { id: 'app-lab', label: 'App Lab', href: '#app-lab' },
  { id: 'profile', label: 'Profile', href: '#profile' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const MENU_METADATA: Record<
  ActiveMenu,
  { eyebrow: string; title: string; description: string }
> = {
  Notes: {
    eyebrow: 'Editorial Magazine · Agentic & Multimodal AI',
    title: 'Notes',
    description: '',
  },
  Artworks: {
    eyebrow: 'Visual Gallery · 9:16 Vertical',
    title: 'Artworks',
    description: '',
  },
  Cinema: {
    eyebrow: 'Theater & Film Psychology · 16:9',
    title: 'Cinema',
    description: '한 줄의 상상에서 한 편의 AI 영화까지',
  },
  Music: {
    eyebrow: 'Audio Studio · Suno AI',
    title: 'Music',
    description:
      'Suno AI 기반 영화음악(OST)과 사운드스케이프 트랙을 1:1 앨범 아트로 큐레이션합니다.',
  },
  'App Lab': {
    eyebrow: 'Interactive Live Stage · Apps & Edu',
    title: 'App Lab',
    description: '',
  },
  Profile: {
    eyebrow: 'Creator & Developer · Dashboard',
    title: 'Profile',
    description:
      '생성형 AI 크리에이터 & 개발자 Aromia의 융합 철학, 역량 차트, 제작 워크플로 대시보드입니다.',
  },
  Contact: {
    eyebrow: 'Connect · Official Channels',
    title: 'Contact',
    description:
      '이메일 원클릭 복사, 공식 채널 연결 및 프로젝트 협업 문의를 위한 컨택트 허브입니다.',
  },
  Admin: {
    eyebrow: 'Admin Studio · Owner Only',
    title: '관리 모드',
    description:
      '인증된 운영자만 새 카드를 입력하고 기존 카드를 수정·삭제·동기화할 수 있는 전용 관리 페이지입니다.',
  },
};

export const NEWS_HIGHLIGHTS: Array<{ title: string; description: string }> = [
  {
    title: '에이전틱 AI(Agentic AI)의 부상',
    description:
      '단순 질의응답을 넘어 스스로 목표를 설계하고 도구를 호출해 과업을 완수하는 자율형 에이전트 기술의 핵심 동향을 다룹니다.',
  },
  {
    title: '차세대 멀티모달 미디어 혁신',
    description:
      '텍스트·이미지·영상·사운드·코드가 하나로 통합 처리되는 최신 생성형 AI 파이프라인과 제작 환경의 변화를 심층 분석합니다.',
  },
  {
    title: '실무 중심의 도구 선택 기준',
    description:
      '매일 쏟아지는 신기술 속에서 창작·개발·연구 현장에 즉시 결합할 수 있는 검증된 AI 모델과 워크플로우 기준을 제시합니다.',
  },
  {
    title: '실전 큐레이션과 아카이브',
    description:
      '단편적인 기능 소개를 넘어 실제 프로젝트의 완성도와 생산성을 높이는 구체적인 활용 전략을 체계적으로 기록합니다.',
  },
];

export const AI_ARTS_HIGHLIGHTS: Array<{ title: string; description: string }> = [
  {
    title: '시선과 미세 표정의 심리 미학',
    description:
      '인물의 시선 벡터, 호흡과 자세, 85mm~135mm 인물 렌즈의 심도를 정밀하게 설계하여 화면 너머의 내면 서사를 포착합니다.',
  },
  {
    title: '키아로스쿠로 조명과 9:16 시네마틱 프레임',
    description:
      '명암 대비가 살아있는 키아로스쿠로와 림 라이트, 절제된 수직 구도를 결합해 한 장의 회화 같은 몰입감을 구현합니다.',
  },
  {
    title: '고전 회화 양식과 디지털 아트의 융합',
    description:
      '19세기 낭만주의·라파엘 전파의 서정성부터 수묵화·임파스토 질감까지 폭넓은 시각 언어를 현대 생성형 AI로 재해석합니다.',
  },
  {
    title: '재현 가능한 프롬프트 아카이브',
    description:
      '단순한 이미지 전시를 넘어, 작품의 미학적 의도를 누구나 실험하고 변주할 수 있도록 정교하게 구조화된 영문·국문 프롬프트를 함께 기록합니다.',
  },
];

export const CINEMA_HIGHLIGHTS: Array<{ title: string; description: string }> = [
  {
    title: '1. 이야기의 시작',
    description:
      '한 문장이나 한 장의 이미지에서 출발해 인물과 이야기를 만들고, 관객에게 전하고 싶은 감정을 장면으로 설계합니다.',
  },
  {
    title: '2. AI로 만드는 장면',
    description:
      'AI로 인물과 공간에 움직임을 더합니다. 시선과 조명, 카메라 각도에 따라 화면의 분위기가 어떻게 달라지는지 소개합니다.',
  },
  {
    title: '3. 편집과 소리',
    description:
      '장면의 순서와 길이를 조절하고 음악·효과음·내레이션을 더해 이야기의 리듬을 만듭니다.',
  },
  {
    title: '4. 완성작과 제작 노트',
    description:
      'AI 단편영화, 뮤직비디오, 실험 영상을 소개합니다. 작품마다 시도한 방법과 최종 장면을 선택한 이유를 함께 담습니다.',
  },
];

export const APP_LAB_HIGHLIGHTS: Array<{ title: string; description: string }> = [
  {
    title: 'AI로 설계하고 구현하는 실용 서비스',
    description:
      '아이디어 단계의 구상을 실제 동작하는 웹 애플리케이션과 유틸리티로 구현합니다. 학습 도구, 일정·데이터 관리, 자동화 도우미 등 일상의 문제를 해결하는 다양한 AI 기반 서비스를 직접 기획하고 개발합니다.',
  },
  {
    title: '지능형 알고리즘이 작동하는 인터랙티브 실험실',
    description:
      '바둑 AI 엔진과 같은 탐색·추론 모델부터 파이썬 실습 런처까지, 인공지능의 사고 과정과 반응 구조를 브라우저 안에서 직접 실행하고 검증하는 열린 실험 공간을 운영합니다.',
  },
  {
    title: '경계를 넘어 전 분야로 확장하는 AI 융합 탐색',
    description:
      '소프트웨어 개발을 넘어 교육, 예술, 인문학, 생활 자동화 등 다양한 영역에 인공지능을 접목합니다. 각 분야의 고유한 맥락 속에서 AI가 어떤 새로운 가치와 가능성을 열어주는지 폭넓게 타진합니다.',
  },
  {
    title: '코드에서 체험으로 이어지는 라이브 프로토타입',
    description:
      '완성된 결과물만 보여주는 데 그치지 않고, 개발 로드맵과 핵심 로직을 투명하게 공유하며 방문자가 직접 클릭하고 대국하고 실행해 볼 수 있는 살아있는 디지털 작업실을 지향합니다.',
  },
];

export const MUSIC_HIGHLIGHTS: Array<{ title: string; description: string }> = [
  {
    title: '서정과 내면 풍경의 사운드스케이프',
    description:
      '자연의 시간과 사유의 결을 따라 흐르는 뉴에이지·피아노·스트링 선율로 공간의 정서와 여운을 세밀하게 직조합니다.',
  },
  {
    title: '시네마와 다큐멘터리를 위한 OST 설계',
    description:
      '장면의 호흡과 서사적 긴장감에 맞춰 테마 모티프와 다이내믹을 설계하여 영상의 감정선과 몰입도를 한층 끌어올립니다.',
  },
  {
    title: '스타일 프롬프트와 편곡 디렉팅',
    description:
      '악기 편성과 템포, 공간감, 보컬·인스트루멘털 방향성을 정교하게 지시해 의도한 음향 질감을 일관되게 구현합니다.',
  },
  {
    title: '자작 트랙과 오디오 아카이브',
    description:
      'Suno AI 기반 생성 트랙과 직접 작·편곡한 곡들을 작업 노트와 함께 체계적으로 정리해 재청취와 확장이 가능한 사운드 기록으로 남깁니다.',
  },
];

export const INITIAL_CONTENT_ITEMS: ContentItem[] = [
  {
    id: 'news-2026-01',
    step: 'Notes-2026-01',
    year: 2026,
    createdAt: '2026-01-10T09:00:00.000Z',
    category: 'Notes',
    title: '실무에서 바로 쓰는 프롬프트 구조화 패턴',
    subtitle: '역할·제약·출력 형식을 분리해 재사용성을 높이는 3단 프롬프트 아키텍처',
    description:
      '생성형 AI를 실무에 도입할 때 가장 큰 병목은 매번 다른 결과물이 나온다는 점입니다.\n\n이 글에서는 역할(Role), 제약 조건(Constraints), 출력 스키마(Output Schema)를 명확히 분리하여 팀과 개인이 반복 재사용할 수 있는 프롬프트 템플릿 설계 패턴을 정리했습니다.',
    tags: ['프롬프트', '에이전트', '실무'],
    externalUrl: 'https://github.com/aromia115-bhjeon/blog',
  },
  {
    id: 'news-2026-02',
    step: 'Notes-2026-02',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'Notes',
    title: 'React + TypeScript + Vite 정적 블로그 아키텍처 개편',
    subtitle: '외부 UI 프레임워크 없이 구축한 에디토리얼 디자인 시스템과 7대 메뉴 분기',
    description:
      '콘텐츠의 성격에 따라 매거진, 9:16 갤러리, 16:9 시어터, 오디오 스튜디오, 라이브 스테이지로 레이아웃이 전환되는 맞춤형 컨테이너 구조를 설계했습니다.\n\n라이트/다크 모드 CSS 토큰과 prefers-reduced-motion 접근성 기준을 모두 준수합니다.',
    tags: ['React', 'TypeScript', '아키텍처'],
  },
  {
    id: 'art-2026-01',
    step: 'Artworks-2026-01',
    year: 2026,
    createdAt: '2026-01-15T09:00:00.000Z',
    category: 'Artworks',
    title: '금빛 균열 — 킨츠기 항아리',
    subtitle: '상처를 금으로 잇는 철학적 미학',
    description:
      '깨진 도자기의 틈을 순금으로 메우는 킨츠기 기법을 9:16 세로 구도로 재해석한 AI 아트워크입니다.\n\n어두운 슬레이트 배경 위 따뜻한 금빛 선이 돋보이도록 조명을 설계했습니다.',
    tags: ['Kintsugi', '세로구도', '미니멀'],
    artist: 'Aromia',
    imageUrl: 'assets/art-kintsugi.svg',
    mediaUrl: 'assets/art-kintsugi.svg',
    aiTool: 'Google Flow',
    promptEn:
      'Vertical 9:16 editorial photography, minimalist ceramic jar repaired with glowing gold kintsugi lines on matte deep slate surface, soft directional rim lighting, 85mm portrait lens, calm contemplative mood --ar 9:16',
    promptKo:
      '9:16 세로 에디토리얼 사진, 무광 딥 슬레이트 표면 위 빛나는 순금 킨츠기 선으로 수선된 미니멀한 도자기 항아리, 부드러운 방향성 림 라이트, 85mm 인물 렌즈 심도, 고요하고 사색적인 분위기',
  },
  {
    id: 'art-2026-02',
    step: 'Artworks-2026-02',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'Artworks',
    title: '텅 빈 새장과 새벽 빛',
    subtitle: '인지적 탈융합을 상징하는 시네마틱 스틸',
    description:
      '열린 새장 문 너머로 스며드는 푸른 새벽 빛을 통해 심리적 해방감을 표현한 비주얼 시리즈입니다.',
    tags: ['시네마틱', '빛', '상징'],
    artist: 'Aromia',
    imageUrl: 'assets/art-cage.svg',
    mediaUrl: 'assets/art-cage.svg',
    aiTool: 'Nano Banana 2',
    promptEn:
      '9:16 cinematic still, open antique brass birdcage beside a sunlit window at dawn, chiaroscuro lighting, dust motes floating in cool blue and warm amber light, shallow depth of field --ar 9:16',
    promptKo:
      '9:16 시네마틱 스틸, 새벽 햇살이 드는 창가 옆 문이 열린 앤틱 황동 새장, 키아로스쿠로 명암 대비, 차가운 푸른 빛과 따뜻한 호박색 빛 속에 떠다니는 먼지 입자, 얕은 피사계 심도',
  },
  {
    id: 'art-2026-03',
    step: 'Artworks-2026-03',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'Artworks',
    title: '두 스님과 개울가의 침묵',
    subtitle: '선불교 우화에서 영감을 받은 수묵 모던 아트',
    description:
      '마음의 짐을 내려놓는 우화를 현대적인 수묵 텍스처와 여백으로 시각화한 작품입니다.',
    tags: ['수묵', '우화', '여백'],
    artist: 'Aromia',
    imageUrl: 'assets/art-monks.svg',
    mediaUrl: 'assets/art-monks.svg',
    aiTool: 'Midjourney',
    promptEn:
      'Modern ink wash illustration in 9:16 portrait ratio, misty mountain stream at twilight, two serene travelers walking along a stone path, 19th-century romanticism meets East Asian negative space --ar 9:16',
    promptKo:
      '9:16 세로 비율 모던 수묵 일러스트, 황혼 무렵 안개 낀 산골 개울, 돌길을 따라 걷는 두 명의 고요한 수행자, 19세기 낭만주의와 동양화 여백의 미의 융합',
  },
  {
    id: 'cinema-2026-01',
    step: 'Cinema-2026-01',
    year: 2026,
    createdAt: '2026-01-20T09:00:00.000Z',
    category: 'Cinema',
    title: '두 스님과 한 여인 — AI 단편 연출',
    subtitle: 'Veo & Google Flow 기반 1인 AI 시네마 실험',
    description:
      '마음에 남는 집착을 비우는 고전 선화를 16:9 와이드 시네마틱 쇼츠로 구현한 작품입니다.',
    tags: ['AI단편', 'Veo', '영상심리학'],
    externalUrl: 'https://youtube.com/@VaraStory',
    directorNote:
      '영상심리학 관점에서 "강을 건넌 뒤에도 여인을 내려놓지 못한 마음"은 인지적 반추(Rumination)를 상징합니다.\n\n카메라 앵글을 인물의 시선에서 점차 부감(Bird-eye view)으로 전환해 정서적 거리두기를 시각적으로 유도했습니다.',
  },
  {
    id: 'cinema-2026-02',
    step: 'Cinema-2026-02',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'Cinema',
    title: '보이는 것이 전부 다는 아니다',
    subtitle: '프레임 밖의 서사를 다루는 AI 영상 에세이',
    description:
      '동일한 장면을 두 가지 시선으로 교차 편집하여 인식의 프레임을 탐구한 AI 영상 에세이입니다.',
    tags: ['영상에세이', '프레이밍', '스토리텔링'],
    externalUrl: 'https://youtube.com/@VaraStory',
    directorNote:
      '시청자가 처음 보는 클로즈업과 이후 드러나는 풀샷 사이의 정보 격차가 인지적 재해석(Cognitive Reframing)을 일으키도록 편집 호흡을 설계했습니다.',
  },
  {
    id: 'cinema-2026-03',
    step: 'Cinema-2026-03',
    year: 2026,
    createdAt: '2026-12-06T09:00:00.000Z',
    category: 'Cinema',
    title: '유튜브 쇼츠 테스트',
    subtitle: 'YouTube Shorts 임베드 및 줄바꿈 보존 시네마 샘플',
    description: '첫 줄입니다.\n\n두 번째 문단입니다.',
    tags: ['YouTube Shorts', 'AI시네마'],
    artist: 'Aromia',
    imageUrl: 'https://img.youtube.com/vi/rhjps9gV8PM/hqdefault.jpg',
    mediaUrl: 'https://img.youtube.com/vi/rhjps9gV8PM/hqdefault.jpg',
    externalUrl: 'https://www.youtube.com/shorts/rhjps9gV8PM',
  },
  {
    id: 'music-2026-01',
    step: 'Music-2026-01',
    year: 2026,
    createdAt: '2026-01-25T09:00:00.000Z',
    category: 'Music',
    title: 'Dawn Over the Empty Cage (OST)',
    subtitle: '《텅 빈 새장》 메인 테마 — 피아노 & 첼로 앰비언트',
    description:
      '단편 영상의 고요한 오프닝과 엔딩을 위해 Suno AI로 작곡한 앰비언트 영화음악 트랙입니다.',
    tags: ['Suno AI', 'OST', '피아노'],
    artist: 'Aromia · Suno AI',
    duration: '02:48',
    externalUrl: 'https://suno.com',
    prompt: 'Minimalist solo piano and warm cello ambient soundtrack, slow tempo 68 BPM, emotional cinematic resolution, clean studio mastering',
  },
  {
    id: 'music-2026-02',
    step: 'Music-2026-02',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'Music',
    title: 'Golden Seam (Kintsugi Theme)',
    subtitle: '어쿠스틱 기타와 신스 패드가 어우러진 치유 테마',
    description:
      '균열을 잇는 따뜻한 여운을 1:1 앨범 아트워크와 함께 큐레이션한 인스트루멘탈 트랙입니다.',
    tags: ['Suno AI', '인스트루멘탈', '힐링'],
    artist: 'Aromia · Suno AI',
    duration: '03:12',
    externalUrl: 'https://suno.com',
    prompt: 'Warm fingerstyle acoustic guitar layered with subtle analog synth pad, calm meditative atmosphere, 74 BPM',
  },
  {
    id: 'play-2026-01',
    step: 'App Lab-2026-01',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'App Lab',
    title: 'AI 바둑 (9x9 AI Go)',
    subtitle: '브라우저에서 바로 즐기는 9줄 AI 바둑 인터랙티브 대국',
    description:
      '기존 App & Tool에서 이관된 대표 App Lab 프로젝트입니다.\n\n상단 라이브 스테이지에서 흑(사용자)과 백(AI)이 번갈아 착수하며 9x9 바둑판의 기본 수읽기와 활로 개념을 직관적으로 체험할 수 있습니다.',
    tags: ['AI 바둑', '9x9 Go', '인터랙티브'],
    demoType: 'ai-go',
    externalUrl: 'https://github.com/aromia115-bhjeon/blog',
  },
  {
    id: 'play-2026-02',
    step: 'App Lab-2026-02',
    year: 2026,
    createdAt: new Date().toISOString(),
    category: 'App Lab',
    title: '파이썬 교육용 AI 실습 런처',
    subtitle: '초보자를 위한 단계별 Python 기초 & 프롬프트 코딩 실습기',
    description:
      '강의 현장에서 바로 활용할 수 있도록 변수, 반복문, 함수와 AI API 호출 예제를 카드형 실습 미션으로 구성한 교육용 웹 앱입니다.',
    tags: ['Python', '강의', '교육용앱'],
    demoType: 'python-edu',
    externalUrl: 'https://github.com/aromia115-bhjeon/blog',
  },
];

export const FEATURED_POSTS: FeaturedPost[] = [
  {
    id: 'featured-1',
    category: 'App Lab',
    title: 'AI 바둑 (9x9 AI Go)',
    summary: '생성형 AI와 탐색 알고리즘을 결합해 브라우저에서 바로 대국할 수 있는 9x9 AI 바둑 웹앱',
    status: '운영 중',
    publishedAt: '2026-12-05',
    link: null,
    thumbnailLabel: '9x9 AI Go',
    accentTag: 'App Lab',
  },
  {
    id: 'featured-2',
    category: 'Notes',
    title: '생성형 AI & 클라우드 실무 브리핑',
    summary: '최신 AI 모델 동향과 실무 워크플로 적용 사례를 빠르게 정리한 노트',
    status: '작성 중',
    publishedAt: '업데이트 예정',
    link: null,
    thumbnailLabel: 'AI Notes Briefing',
    accentTag: 'Notes',
  },
  {
    id: 'featured-3',
    category: 'Cinema',
    title: 'AI 시네마틱 영상 & 사운드 제작',
    summary: '텍스트 기획부터 AI 영상 연출과 음악 작곡까지 1인 미디어 프로덕션 실험',
    status: '작성 중',
    publishedAt: '업데이트 예정',
    link: null,
    thumbnailLabel: 'Cinema',
    accentTag: 'Cinema',
  },
];

export const CORE_TRACKS: CoreTrack[] = [
  {
    id: 'ai-play-go',
    title: 'AI 바둑 (9x9 AI Go)',
    description: '기존 App & Tool에서 이관된 대표 인터랙티브 App Lab 앱. 브라우저 기반 9줄 바둑 대국 및 수읽기 실험',
    mappedCategories: ['App Lab'],
    postCount: 18,
  },
  {
    id: 'ai-tools',
    title: 'App Lab · 웹앱 & 도구',
    description: '생성형 AI 서비스, 클라우드 워크플로, React·TypeScript 기반 실전 웹앱 아카이브',
    mappedCategories: ['App Lab', 'Notes'],
    postCount: 34,
  },
  {
    id: 'ai-cinema',
    title: 'Cinema · 영상 연출',
    description: 'AI 이미지·영상 생성 파이프라인과 시네마틱 스토리텔링 제작 기록',
    mappedCategories: ['Cinema', 'Artworks'],
    postCount: 22,
  },
  {
    id: 'ai-music',
    title: 'Music & Artworks · 창작 스튜디오',
    description: 'AI 작곡·사운드 디자인(Music)과 디지털 아트워크·프롬프트 예술(Artworks) 실험',
    mappedCategories: ['Music', 'Artworks'],
    postCount: 26,
  },
];

export const ARCHIVE_CATEGORIES: ArchiveCategory[] = [
  { id: 'notes', label: 'Notes', count: 16, description: '생성형 AI 최신 동향, 릴리스 노트, 실무 인사이트 브리핑' },
  { id: 'artworks', label: 'Artworks', count: 18, description: '이미지 생성, 프롬프트 아트, 비주얼 실험 아카이브' },
  { id: 'cinema', label: 'Cinema', count: 22, description: 'AI 단편 영화, 시네마틱 영상 연출 및 프로덕션 노트' },
  { id: 'music', label: 'Music', count: 14, description: 'AI 영화음악(OST), 사운드스케이프 및 작곡 실험 기록' },
  { id: 'app-lab', label: 'App Lab', count: 24, description: '9x9 AI 바둑을 비롯한 인터랙티브 웹앱·도구 플레이그라운드' },
];

export const STACK_RADAR_DATA = {
  labels: ['생성형 AI', '프롬프트·에이전트', 'React · TypeScript', 'AI 영상·음악', '클라우드 · 배포'],
  values: [92, 90, 86, 84, 82],
};

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'portfolio-1',
    step: 'Portfolio-2026-01',
    year: 2026,
    createdAt: '2026-01-01T00:00:00.000Z',
    title: '아이디어',
    subtitle: '문제 정의 & 콘셉트 스케치',
    description:
      '일상 작업이나 창작 과정에서 발견한 병목을 정의하고, 생성형 AI와 웹 기술이 결합했을 때 가장 실용적인 해법을 스케치합니다.',
    tools: ['요구사항 메모', '프롬프트 초안', '레퍼런스 리서치'],
    output: '기획 브리프 & 핵심 가설',
  },
  {
    id: 'portfolio-2',
    step: 'Portfolio-2026-02',
    year: 2026,
    createdAt: '2026-01-01T00:00:00.000Z',
    title: '실험',
    subtitle: '프롬프트 튜닝 & 프로토타이핑',
    description:
      '다양한 AI 모델과 코딩 에이전트를 조합해 빠르게 프로토타입을 만들고, 재현 가능한 프롬프트 패턴과 데이터 구조를 검증합니다.',
    tools: ['AI 코딩 에이전트', '프롬프트 테스트', 'React/TS 샌드박스'],
    output: '검증된 프롬프트 & PoC 코드',
  },
  {
    id: 'portfolio-3',
    step: 'Portfolio-2026-03',
    year: 2026,
    createdAt: '2026-01-01T00:00:00.000Z',
    title: '제작',
    subtitle: '웹 앱 구현 & AI 미디어 프로덕션',
    description:
      '검증된 실험 결과를 실제 작동하는 웹 애플리케이션, 자동화 워크플로, 또는 AI 영상·음악 콘텐츠로 완성도 있게 구현합니다.',
    tools: ['TypeScript', 'Vite', 'AI 영상·음악 툴'],
    output: '배포 가능한 프로덕트 & 작품',
  },
  {
    id: 'portfolio-4',
    step: 'Portfolio-2026-04',
    year: 2026,
    createdAt: '2026-01-01T00:00:00.000Z',
    title: '기록',
    subtitle: '아카이브 & 실전 가이드 공유',
    description:
      '성공과 시행착오를 포함한 전 과정을 코드·프롬프트 스니펫과 함께 정리하여, 누구나 바로 따라 할 수 있는 기록으로 남깁니다.',
    tools: ['BHJEON AI Blog', 'GitHub', 'YouTube @VaraStory'],
    output: '실무 가이드 & 오픈 아카이브',
  },
];

export const OPERATOR_PROFILE: OperatorProfile = {
  name: 'Aromia',
  role: '생성형 AI 크리에이터 & 개발자',
  bio: '생성형 AI와 웹 기술을 결합하여 새로운 디지털 경험과 프로덕트를 만듭니다. 복잡한 이론보다 실제 작동하는 코드와 워크플로를 중시하며, 프롬프트 엔지니어링부터 풀스택 웹 구현, AI 미디어 제작까지 1인 제작자로서 실험한 모든 과정을 기록합니다.',
  imagePath: 'assets/bhjeon.jpg',
  imageAlt: 'BHJEON AI Blog 운영자 Aromia 프로필 사진',
  keywords: ['Agentic AI', 'Multimodal AI', 'Physical AI'],
};

export const PUBLIC_LINKS: ExternalLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'aromia-bhjeon/blog',
    url: 'https://github.com/aromia115-bhjeon/blog',
    description: '소스 코드 및 실험 저장소',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@VaraStory',
    url: 'https://youtube.com/@VaraStory',
    description: 'AI 영상·음악 및 제작 기록 채널',
  },
];

export const INITIAL_BLOG_POSTS: BlogPostCard[] = [
  {
    id: 'blog-1',
    category: 'App Lab',
    title: 'AI 바둑 (9x9 AI Go) 인터랙티브 웹앱 구현기',
    summary: '기존 App & Tool 실험을 App Lab 카테고리로 통합하며 9줄 바둑판 UI와 착수 로직을 정리했습니다.',
    publishedAt: '2026-12-05',
  },
  {
    id: 'blog-2',
    category: 'Notes',
    title: '실무에서 바로 쓰는 프롬프트 구조화 패턴',
    summary: '역할·제약·출력 형식을 분리해 재사용성을 높이는 최신 프롬프트 설계 노트를 정리했습니다.',
    publishedAt: '2026-12-01',
  },
  {
    id: 'blog-3',
    category: 'Cinema',
    title: 'AI 영상 연출과 1인 시네마 프로덕션 워크플로',
    summary: '스토리보드 기획부터 AI 영상 클립 생성·편집까지 실전 제작 파이프라인을 다룹니다.',
    publishedAt: '2026-12-03',
  },
  {
    id: 'blog-4',
    category: 'Music',
    title: 'AI 영화음악(OST) 작곡 및 사운드 디자인 노트',
    summary: '영상 분위기에 맞춘 생성형 음악 프롬프트와 트랙 믹싱 노하우를 기록합니다.',
    publishedAt: '2026-12-02',
  },
  {
    id: 'blog-5',
    category: 'Artworks',
    title: '일관된 스타일을 유지하는 AI 비주얼 아트워크',
    summary: '레퍼런스 톤과 시드·프롬프트 변주를 활용한 비주얼 아트 시리즈 제작 기록입니다.',
    publishedAt: '2026-11-28',
  },
];
