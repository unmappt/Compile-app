'use client';

import './landing.css';
import { CompileLogoMark } from '@/components/CompileLogo';
import { useLanguage } from '@/context/LanguageContext';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Check,
  Code2,
  GitBranch,
  Heart,
  MessageCircle,
  Send,
  Sparkles,
  Star,
  Terminal,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';

type PreviewTab = 'feed' | 'projects' | 'chat';
type Seniority = 'Junior' | 'Middle' | 'Senior';
type ProjectStage = 'In Development' | 'Beta' | 'Released';
type CommunityRole = 'Owner' | 'Admin' | 'Moderator' | 'Member';

interface DevlogItem {
  id: string;
  author: string;
  handle: string;
  role: string;
  time: string;
  project: string;
  titleEn: string;
  titleRu: string;
  summaryEn: string;
  summaryRu: string;
  code: string;
  tags: string[];
  baseLikes: number;
  comments: number;
}

interface ProjectItem {
  id: string;
  name: string;
  stage: ProjectStage;
  descEn: string;
  descRu: string;
  stack: string[];
  baseStars: number;
  devlogs: number;
}

interface ChatMessage {
  id: string;
  from: 'peer' | 'me';
  textEn: string;
  textRu: string;
  time: string;
}

interface VacancyTemplate {
  id: string;
  company: string;
  roleEn: string;
  roleRu: string;
  format: string;
  seniority: Seniority;
  requiredStack: string[];
  comp: string;
}

const DEVLOGS: DevlogItem[] = [
  {
    id: 'signalr-backpressure',
    author: 'Artem Volkov',
    handle: '@avolkov',
    role: 'Staff Backend Engineer',
    time: '14m ago',
    project: 'Compile Core',
    titleEn: 'Bounded Channels for SignalR /chathub Backpressure',
    titleRu: 'Ограниченные каналы для backpressure в SignalR /chathub',
    summaryEn:
      'Moved presence & typing fan-out to System.Threading.Channels so slow WebSocket clients never stall active chat rooms.',
    summaryRu:
      'Вынес рассылку presence и typing-индикаторов в System.Threading.Channels — медленные клиенты больше не тормозят комнаты.',
    code: `await _hub.Clients.Group(roomId).SendAsync(\n  "TypingState", new { userId, isTyping: true }\n);`,
    tags: ['C#', '.NET 10', 'SignalR'],
    baseLikes: 84,
    comments: 12,
  },
  {
    id: 'feed-scorer',
    author: 'Elena Kim',
    handle: '@ekim',
    role: 'Frontend Architect',
    time: '2h ago',
    project: 'FeedRecommendationScorer',
    titleEn: 'Stack-Overlap Ranking in FeedRecommendationScorer',
    titleRu: 'Ранжирование ленты по совпадению стека',
    summaryEn:
      'Combined author stack intersection, engagement decay, and followed community weight into a deterministic O(n) pass.',
    summaryRu:
      'Объединили пересечение стека автора, затухание вовлечённости и вес сообществ в один детерминированный проход за O(n).',
    code: `const score = stackOverlap * 0.45\n  + recencyDecay(post.createdAt) * 0.35\n  + communityBoost;`,
    tags: ['TypeScript', 'Next.js', 'PostgreSQL'],
    baseLikes: 129,
    comments: 19,
  },
];

const PROJECTS: ProjectItem[] = [
  {
    id: 'hyperflow',
    name: 'HyperFlow Engine',
    stage: 'Released',
    descEn: 'Distributed CI pipeline runner with real-time SignalR log streaming.',
    descRu: 'Распределённый CI-раннер со стримингом логов через SignalR.',
    stack: ['.NET 10', 'SignalR', 'Docker'],
    baseStars: 642,
    devlogs: 18,
  },
  {
    id: 'compile-ui',
    name: 'Compile Design Kit',
    stage: 'Beta',
    descEn: 'Monochrome engineering UI primitives and KaTeX Markdown renderer.',
    descRu: 'Монохромные UI-примитивы и рендерер Markdown + KaTeX.',
    stack: ['Next.js', 'TypeScript', 'Tailwind'],
    baseStars: 318,
    devlogs: 11,
  },
  {
    id: 'match-core',
    name: 'VacancyMatch Core',
    stage: 'In Development',
    descEn: 'Real-time % Match scoring between developer stack and open roles.',
    descRu: 'Расчёт % Match между стеком разработчика и вакансиями в реальном времени.',
    stack: ['.NET 10', 'PostgreSQL', 'Next.js'],
    baseStars: 194,
    devlogs: 7,
  },
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'c1',
    from: 'peer',
    textEn: 'Saw your devlog on Channel backpressure — your profile hit 94% Match for our Platform team.',
    textRu: 'Видел твой девлог про backpressure в Channel — профиль показал 94% Match к нашей Platform-команде.',
    time: '14:22',
  },
  {
    id: 'c2',
    from: 'me',
    textEn: 'Thanks! Just pushed the benchmark numbers to the Project Hub too.',
    textRu: 'Спасибо! Только что обновил и бенчмарки в Project Hub.',
    time: '14:23',
  },
];

const CHAT_QUICK_REPLIES = [
  {
    id: 'qr1',
    en: 'Share architecture notes',
    ru: 'Скинуть заметки по архитектуре',
    replyEn: 'Awesome — let’s review the SignalR hub diagram tomorrow at 11:00.',
    replyRu: 'Отлично — давай разберём схему SignalR-хаба завтра в 11:00.',
  },
  {
    id: 'qr2',
    en: 'Send % Match breakdown',
    ru: 'Показать разбор % Match',
    replyEn: 'Matched on .NET 10, PostgreSQL, SignalR, and Docker (4/4 core tags).',
    replyRu: 'Совпадение по .NET 10, PostgreSQL, SignalR и Docker (4/4 ключевых тега).',
  },
  {
    id: 'qr3',
    en: 'Schedule tech sync',
    ru: 'Назначить тех-синк',
    replyEn: 'Invite sent! Looking forward to discussing your recent devlogs.',
    replyRu: 'Инвайт отправлен! Обсудим твои последние девлоги на звонке.',
  },
];

const STACK_OPTIONS = [
  'TypeScript',
  'React 19',
  'Next.js',
  'C# / .NET 10',
  'PostgreSQL',
  'SignalR',
  'Docker',
  'Go',
];

const VACANCIES: VacancyTemplate[] = [
  {
    id: 'v1',
    company: 'VectorCore Systems',
    roleEn: 'Fullstack Product Engineer',
    roleRu: 'Fullstack-инженер продукта',
    format: 'Remote',
    seniority: 'Middle',
    requiredStack: ['TypeScript', 'React 19', 'Next.js', 'C# / .NET 10', 'PostgreSQL'],
    comp: '$4,800 – $6,400',
  },
  {
    id: 'v2',
    company: 'StreamGrid Labs',
    roleEn: 'Backend & Realtime Architect',
    roleRu: 'Backend-архитектор (Realtime)',
    format: 'Hybrid',
    seniority: 'Senior',
    requiredStack: ['C# / .NET 10', 'SignalR', 'PostgreSQL', 'Docker'],
    comp: '$6,200 – $8,000',
  },
  {
    id: 'v3',
    company: 'KubePulse Cloud',
    roleEn: 'Frontend Platform Developer',
    roleRu: 'Frontend-разработчик платформы',
    format: 'Remote',
    seniority: 'Junior',
    requiredStack: ['TypeScript', 'React 19', 'Next.js', 'Docker'],
    comp: '$2,600 – $3,600',
  },
];

const ROLE_PERMISSIONS: Record<CommunityRole, { en: string[]; ru: string[] }> = {
  Owner: {
    en: ['Manage roles & members', 'Edit community visibility', 'Publish & pin devlogs'],
    ru: ['Управление ролями и участниками', 'Настройка видимости (Public/Private)', 'Публикация и закрепление девлогов'],
  },
  Admin: {
    en: ['Approve join requests', 'Moderate posts & comments', 'Publish company vacancies'],
    ru: ['Одобрение заявок на вступление', 'Модерация постов и комментариев', 'Публикация вакансий компании'],
  },
  Moderator: {
    en: ['Review flagged devlogs', 'Manage topic tags', 'Pin community threads'],
    ru: ['Проверка жалоб на девлоги', 'Управление тегами', 'Закрепление обсуждений'],
  },
  Member: {
    en: ['Publish technical devlogs', 'Comment & react in feed', 'Apply to hub vacancies'],
    ru: ['Публикация технических девлогов', 'Комментарии и реакции в ленте', 'Отклики на вакансии хаба'],
  },
};

const SCRAMBLE_CHARS = '0123456789ABCDEF#>_*';

export default function Home() {
  const { language, setLanguage } = useLanguage();
  const isRu = language === 'ru';

  const rootRef = useRef<HTMLDivElement>(null);
  const hudCoordsRef = useRef<HTMLSpanElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const scrambleTimerRef = useRef<number | null>(null);
  const chatTimerRef = useRef<number | null>(null);

  const heroFinalWord = isRu ? 'карьеру.' : 'career.';
  const [heroScrambled, setHeroScrambled] = useState<string | null>(null);

  const [previewTab, setPreviewTab] = useState<PreviewTab>('feed');
  const [activeDevlogIdx, setActiveDevlogIdx] = useState(0);
  const [likedDevlogs, setLikedDevlogs] = useState<Record<string, boolean>>({ 'signalr-backpressure': true });
  const [savedDevlogs, setSavedDevlogs] = useState<Record<string, boolean>>({});

  const [projectFilter, setProjectFilter] = useState<string>('All');
  const [starredProjects, setStarredProjects] = useState<Record<string, boolean>>({ hyperflow: true });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [peerTyping, setPeerTyping] = useState(false);

  const [selectedStack, setSelectedStack] = useState<string[]>([
    'TypeScript',
    'React 19',
    'Next.js',
    'C# / .NET 10',
    'PostgreSQL',
  ]);
  const [selectedSeniority, setSelectedSeniority] = useState<Seniority>('Middle');

  const [mdMode, setMdMode] = useState<'preview' | 'raw'>('preview');
  const [lifecycleStage, setLifecycleStage] = useState<ProjectStage>('Beta');
  const [communityRole, setCommunityRole] = useState<CommunityRole>('Owner');

  const handleRootPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (root) {
      root.style.setProperty('--cx', `${e.clientX}px`);
      root.style.setProperty('--cy', `${e.clientY}px`);
    }
    if (hudCoordsRef.current) {
      const x = String(Math.round(e.clientX)).padStart(4, '0');
      const y = String(Math.round(e.clientY)).padStart(4, '0');
      hudCoordsRef.current.textContent = `X:${x} Y:${y}`;
    }
  }, []);

  const handleGlassPointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    const panel = e.currentTarget;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    panel.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const triggerScramble = useCallback(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (scrambleTimerRef.current !== null) {
      window.clearInterval(scrambleTimerRef.current);
    }

    let frame = 0;
    const total = 14;
    scrambleTimerRef.current = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / total) * heroFinalWord.length);
      let next = '';
      for (let i = 0; i < heroFinalWord.length; i += 1) {
        next +=
          i < revealed
            ? heroFinalWord[i]
            : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      setHeroScrambled(next);
      if (frame >= total) {
        setHeroScrambled(null);
        if (scrambleTimerRef.current !== null) {
          window.clearInterval(scrambleTimerRef.current);
          scrambleTimerRef.current = null;
        }
      }
    }, 32);
  }, [heroFinalWord]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.reveal-section'));

    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      root.style.setProperty('--scroll-progress', progress.toFixed(4));

      if (!prefersReduced && heroStageRef.current) {
        const rect = heroStageRef.current.getBoundingClientRect();
        const vh = window.innerHeight;
        const enterRatio = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.72)));
        const tilt = ((1 - enterRatio) * 6).toFixed(2);
        const scale = (0.965 + enterRatio * 0.035).toFixed(4);
        heroStageRef.current.style.setProperty('--stage-tilt', `${tilt}deg`);
        heroStageRef.current.style.setProperty('--stage-scale', scale);
      }
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    if (prefersReduced || !('IntersectionObserver' in window)) {
      sections.forEach((s) => s.classList.add('in-view'));
      return () => {
        window.removeEventListener('scroll', updateScroll);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener('scroll', updateScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (scrambleTimerRef.current !== null) window.clearInterval(scrambleTimerRef.current);
      if (chatTimerRef.current !== null) window.clearTimeout(chatTimerRef.current);
    };
  }, []);

  const toggleStackOption = useCallback((tech: string) => {
    setSelectedStack((prev) =>
      prev.includes(tech)
        ? prev.length > 1
          ? prev.filter((item) => item !== tech)
          : prev
        : [...prev, tech],
    );
  }, []);

  const handleQuickChatReply = useCallback((replyId: string) => {
    const template = CHAT_QUICK_REPLIES.find((q) => q.id === replyId);
    if (!template) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const timestamp = `${hh}:${mm}`;

    setChatMessages((prev) => [
      ...prev.slice(-3),
      {
        id: `me-${Date.now()}`,
        from: 'me',
        textEn: template.en,
        textRu: template.ru,
        time: timestamp,
      },
    ]);
    setPeerTyping(true);

    if (chatTimerRef.current !== null) {
      window.clearTimeout(chatTimerRef.current);
    }
    chatTimerRef.current = window.setTimeout(() => {
      setPeerTyping(false);
      setChatMessages((prev) => [
        ...prev.slice(-3),
        {
          id: `peer-${Date.now()}`,
          from: 'peer',
          textEn: template.replyEn,
          textRu: template.replyRu,
          time: timestamp,
        },
      ]);
    }, 600);
  }, []);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.stack.includes(projectFilter));
  }, [projectFilter]);

  const rankedVacancies = useMemo(() => {
    const seniorityOrder: Record<Seniority, number> = { Junior: 1, Middle: 2, Senior: 3 };
    return VACANCIES.map((vacancy) => {
      const matched = vacancy.requiredStack.filter((tech) => selectedStack.includes(tech));
      const stackRatio = matched.length / vacancy.requiredStack.length;
      const levelDiff = Math.abs(seniorityOrder[selectedSeniority] - seniorityOrder[vacancy.seniority]);
      const levelBonus = levelDiff === 0 ? 15 : levelDiff === 1 ? 7 : 0;
      const score = Math.min(99, Math.max(18, Math.round(stackRatio * 84 + levelBonus)));
      return { ...vacancy, matched, score };
    }).sort((a, b) => b.score - a.score);
  }, [selectedStack, selectedSeniority]);

  const activeDevlog = DEVLOGS[activeDevlogIdx] ?? DEVLOGS[0];
  const devlogLikes = activeDevlog.baseLikes + (likedDevlogs[activeDevlog.id] ? 1 : 0);

  return (
    <div className="compile-landing" ref={rootRef} onPointerMove={handleRootPointerMove}>
      <div className="scroll-progress-bar" aria-hidden="true" />
      <div className="blueprint-bg" aria-hidden="true" />
      <div className="blueprint-spotlight" aria-hidden="true" />
      <div className="ambient-orb orb-1" aria-hidden="true" />
      <div className="ambient-orb orb-2" aria-hidden="true" />

      <div className="relative z-10">

        <header className="sticky top-0 z-50 px-4 pt-3.5">
          <nav
            aria-label="Primary"
            className="max-w-[1252px] mx-auto h-16 px-5 rounded-xl border border-white/10 bg-[#0a0a0c]/75 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-between gap-4"
          >
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <CompileLogoMark
                width={26}
                height={24}
                className="text-white transition-transform duration-200 group-hover:scale-105"
              />
              <span className="font-semibold text-sm tracking-[0.08em] text-white">COMPILE</span>
              <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">
                v2.0 // DEV HUB
              </span>
            </Link>

            <ul className="hidden lg:flex items-center gap-7 font-mono text-xs text-zinc-400">
              <li>
                <a href="#preview" className="hover:text-white transition">
                  [01] {isRu ? 'ОБЗОР' : 'PREVIEW'}
                </a>
              </li>
              <li>
                <a href="#match" className="hover:text-white transition">
                  [02] % MATCH
                </a>
              </li>
              <li>
                <a href="#ecosystem" className="hover:text-white transition">
                  [03] {isRu ? 'ЭКОСИСТЕМА' : 'ECOSYSTEM'}
                </a>
              </li>
              <li>
                <a href="#stack" className="hover:text-white transition">
                  [04] {isRu ? 'СТЕК' : 'STACK'}
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-3">
              <span
                ref={hudCoordsRef}
                aria-hidden="true"
                className="hidden xl:inline-block font-mono text-[10.5px] tracking-wider text-zinc-500 bg-white/[0.03] border border-white/10 rounded px-2.5 py-1 min-w-[116px] text-center tabular-nums"
              >
                X:0000 Y:0000
              </span>

              <div className="font-mono text-[11px] flex items-center gap-1.5 px-2 py-1 rounded border border-white/10 bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`cursor-pointer transition ${
                    !isRu ? 'text-white font-semibold' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  EN
                </button>
                <span className="text-zinc-700">/</span>
                <button
                  type="button"
                  onClick={() => setLanguage('ru')}
                  className={`cursor-pointer transition ${
                    isRu ? 'text-white font-semibold' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  RU
                </button>
              </div>

              <Link
                href="/login"
                className="hidden sm:inline-block font-mono text-xs text-zinc-400 hover:text-white transition px-2"
              >
                {isRu ? 'Войти' : 'Sign In'}
              </Link>
              <Link
                href="/register"
                className="font-mono text-xs text-white bg-white/[0.09] hover:bg-white/[0.16] border border-white/15 hover:border-white/35 rounded px-3.5 py-2 transition whitespace-nowrap"
              >
                {isRu ? 'Открыть' : 'Launch App'}
              </Link>
            </div>
          </nav>
        </header>

        <main className="max-w-[1252px] mx-auto px-5 sm:px-8 lg:px-10">

          <section id="preview" className="pt-14 sm:pt-20">
            <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/12 bg-white/[0.04] backdrop-blur-md font-mono text-[11px] tracking-[0.14em] uppercase text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#fff] live-pulse-dot" />
                <span>
                  {isRu
                    ? 'FIG. 00 // СЕТЬ РАЗРАБОТЧИКОВ И КАРЬЕРНЫЙ ХАБ'
                    : 'FIG. 00 // DEVELOPER NETWORK & CAREER HUB'}
                </span>
              </div>

              <h1 className="mt-6 text-4xl sm:text-6xl lg:text-[4.6rem] font-semibold tracking-[-0.04em] leading-[1.03] text-white">
                {isRu ? (
                  <>
                    <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
                      Компилируй код.
                    </span>
                    <br />
                    <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
                      Строй{' '}
                    </span>
                    <span
                      onMouseEnter={triggerScramble}
                      className="font-mono font-medium border-b border-dashed border-white/30 pb-0.5 cursor-crosshair drop-shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                    >
                      {heroScrambled ?? heroFinalWord}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
                      Compile your code.
                    </span>
                    <br />
                    <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">
                      Ship your{' '}
                    </span>
                    <span
                      onMouseEnter={triggerScramble}
                      className="font-mono font-medium border-b border-dashed border-white/30 pb-0.5 cursor-crosshair drop-shadow-[0_0_24px_rgba(255,255,255,0.28)]"
                    >
                      {heroScrambled ?? heroFinalWord}
                    </span>
                  </>
                )}
              </h1>

              <p className="mt-6 text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                {isRu
                  ? 'Технические девлоги с подсветкой кода и LaTeX, витрина репозиториев, SignalR-чат и честный расчёт % Match по твоему реальному стеку.'
                  : 'Technical devlogs with code highlighting & LaTeX, interactive project showcases, real-time SignalR messaging, and stack-verified % Match vacancies.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/feed"
                  className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-medium bg-white text-black hover:bg-zinc-200 px-5 py-3 rounded transition shadow-[0_0_28px_rgba(255,255,255,0.16)] group"
                >
                  <span>{isRu ? 'Открыть ленту' : 'Open Workspace'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm bg-white/[0.04] hover:bg-white/[0.09] text-white border border-white/15 hover:border-white/30 px-5 py-3 rounded backdrop-blur-md transition"
                >
                  {isRu ? 'Создать профиль' : 'Create Account'}
                </Link>
              </div>
            </div>

            <div className="hero-perspective mt-12 sm:mt-14 max-w-[1080px] mx-auto relative">
              <div ref={heroStageRef} className="hero-stage relative">

                <span className="hidden sm:block pointer-events-none absolute -top-3 -left-3 w-3 h-3 border-t border-l border-zinc-600" />
                <span className="hidden sm:block pointer-events-none absolute -top-3 -right-3 w-3 h-3 border-t border-r border-zinc-600" />
                <span className="hidden sm:block pointer-events-none absolute -bottom-3 -left-3 w-3 h-3 border-b border-l border-zinc-600" />
                <span className="hidden sm:block pointer-events-none absolute -bottom-3 -right-3 w-3 h-3 border-b border-r border-zinc-600" />

                <div
                  onPointerMove={handleGlassPointerMove}
                  className="compile-glass rounded-xl overflow-hidden"
                >

                  <div className="px-4 py-2.5 border-b border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="w-2 h-2 rounded-full border border-white/20 bg-white/10" />
                        <span className="w-2 h-2 rounded-full border border-white/20 bg-white/10" />
                        <span className="w-2 h-2 rounded-full border border-white/20 bg-white/10" />
                      </div>
                      <span className="font-mono text-[11px] text-zinc-400">
                        FIG. 01 // LIVE WORKSPACE PREVIEW
                      </span>
                    </div>

                    <div
                      className="inline-flex items-center gap-1 p-1 rounded border border-white/10 bg-black/50 font-mono text-[11px]"
                      role="tablist"
                      aria-label="Compile workspace preview tabs"
                    >
                      {(
                        [
                          { id: 'feed', labelEn: 'Devlog Feed', labelRu: 'Лента девлогов', icon: Code2 },
                          { id: 'projects', labelEn: 'Project Hub', labelRu: 'Проекты', icon: GitBranch },
                          { id: 'chat', labelEn: 'SignalR Chat', labelRu: 'SignalR Чат', icon: MessageCircle },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = previewTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setPreviewTab(tab.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded transition cursor-pointer ${
                              active
                                ? 'bg-white text-black font-medium'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{isRu ? tab.labelRu : tab.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-5 sm:p-7 min-h-[380px]">
                    {previewTab === 'feed' && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

                        <div className="lg:col-span-4 space-y-2.5">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                            {isRu ? 'Выбери девлог' : 'Select a devlog'}
                          </div>
                          {DEVLOGS.map((post, idx) => {
                            const selected = activeDevlogIdx === idx;
                            return (
                              <button
                                key={post.id}
                                type="button"
                                onClick={() => setActiveDevlogIdx(idx)}
                                className={`w-full text-left p-3.5 rounded-lg border transition cursor-pointer ${
                                  selected
                                    ? 'bg-white/[0.08] border-white/25 text-white'
                                    : 'bg-black/30 border-white/8 text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                                }`}
                              >
                                <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
                                  <span>{post.project}</span>
                                  <span>{post.time}</span>
                                </div>
                                <div className="mt-1.5 text-xs font-medium leading-snug">
                                  {isRu ? post.titleRu : post.titleEn}
                                </div>
                              </button>
                            );
                          })}
                          <div className="p-3 rounded-lg border border-dashed border-white/10 font-mono text-[11px] text-zinc-500">
                            {isRu
                              ? 'Лайкай и сохраняй посты прямо в превью →'
                              : 'Try liking or bookmarking the post →'}
                          </div>
                        </div>

                        <div className="lg:col-span-8 p-5 rounded-lg border border-white/10 bg-black/45 flex flex-col justify-between">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/8">
                              <div className="flex items-center gap-2.5">
                                <span className="w-8 h-8 rounded-full border border-white/20 bg-white/[0.06] flex items-center justify-center font-mono text-xs text-white">
                                  {activeDevlog.author.slice(0, 2).toUpperCase()}
                                </span>
                                <div>
                                  <div className="text-xs font-medium text-white">
                                    {activeDevlog.author}{' '}
                                    <span className="font-mono text-zinc-500">
                                      {activeDevlog.handle}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-zinc-500">{activeDevlog.role}</div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {activeDevlog.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="font-mono text-[10px] px-2 py-0.5 rounded border border-white/10 bg-white/[0.03] text-zinc-300"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <h3 className="mt-4 text-base sm:text-lg font-medium text-white">
                              {isRu ? activeDevlog.titleRu : activeDevlog.titleEn}
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                              {isRu ? activeDevlog.summaryRu : activeDevlog.summaryEn}
                            </p>

                            <pre className="mt-4 p-3.5 rounded-md border border-white/10 bg-[#050507] font-mono text-[11.5px] leading-relaxed text-zinc-200 overflow-x-auto">
                              <code>{activeDevlog.code}</code>
                            </pre>
                          </div>

                          <div className="mt-5 pt-3.5 border-t border-white/8 flex items-center justify-between font-mono text-xs">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setLikedDevlogs((prev) => ({
                                    ...prev,
                                    [activeDevlog.id]: !prev[activeDevlog.id],
                                  }))
                                }
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition cursor-pointer ${
                                  likedDevlogs[activeDevlog.id]
                                    ? 'bg-white text-black border-white'
                                    : 'bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/30'
                                }`}
                              >
                                <Heart className="w-3.5 h-3.5" />
                                <span>{devlogLikes}</span>
                              </button>
                              <span className="inline-flex items-center gap-1.5 text-zinc-500">
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>{activeDevlog.comments}</span>
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setSavedDevlogs((prev) => ({
                                  ...prev,
                                  [activeDevlog.id]: !prev[activeDevlog.id],
                                }))
                              }
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition cursor-pointer ${
                                savedDevlogs[activeDevlog.id]
                                  ? 'bg-white/15 text-white border-white/35'
                                  : 'bg-transparent text-zinc-400 border-white/10 hover:text-white'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" />
                              <span>
                                {savedDevlogs[activeDevlog.id]
                                  ? isRu
                                    ? 'Сохранено'
                                    : 'Saved'
                                  : isRu
                                  ? 'В закладки'
                                  : 'Bookmark'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {previewTab === 'projects' && (
                      <div className="space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="font-mono text-xs text-zinc-400">
                            {isRu ? 'Фильтр по стеку:' : 'Filter by stack:'}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                            {['All', '.NET 10', 'Next.js', 'SignalR'].map((filter) => (
                              <button
                                key={filter}
                                type="button"
                                onClick={() => setProjectFilter(filter)}
                                className={`px-3 py-1 rounded border transition cursor-pointer ${
                                  projectFilter === filter
                                    ? 'bg-white text-black border-white font-medium'
                                    : 'bg-black/40 text-zinc-400 border-white/10 hover:text-white'
                                }`}
                              >
                                {filter}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {filteredProjects.map((proj) => {
                            const starred = Boolean(starredProjects[proj.id]);
                            const starsCount = proj.baseStars + (starred ? 1 : 0);
                            return (
                              <div
                                key={proj.id}
                                className="p-5 rounded-lg border border-white/10 bg-black/45 flex flex-col justify-between gap-5"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-white/15 bg-white/[0.04] text-zinc-300">
                                      {proj.stage}
                                    </span>
                                    <span className="font-mono text-[10px] text-zinc-500">
                                      {proj.devlogs} {isRu ? 'девлогов' : 'devlogs'}
                                    </span>
                                  </div>
                                  <h3 className="mt-3.5 text-sm font-semibold text-white">
                                    {proj.name}
                                  </h3>
                                  <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                                    {isRu ? proj.descRu : proj.descEn}
                                  </p>
                                </div>

                                <div className="space-y-3">
                                  <div className="flex flex-wrap gap-1.5">
                                    {proj.stack.map((tech) => (
                                      <span
                                        key={tech}
                                        className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.04] text-zinc-400"
                                      >
                                        {tech}
                                      </span>
                                    ))}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setStarredProjects((prev) => ({
                                        ...prev,
                                        [proj.id]: !prev[proj.id],
                                      }))
                                    }
                                    className={`w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded border font-mono text-xs transition cursor-pointer ${
                                      starred
                                        ? 'bg-white text-black border-white font-medium'
                                        : 'bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/30'
                                    }`}
                                  >
                                    <Star className="w-3.5 h-3.5" />
                                    <span>{starsCount}</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {previewTab === 'chat' && (
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <div className="lg:col-span-4 p-4 rounded-lg border border-white/10 bg-black/45 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between pb-3 border-b border-white/8">
                              <span className="font-mono text-xs text-white">SignalR /chathub</span>
                              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-zinc-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-white live-pulse-dot" />
                                LIVE
                              </span>
                            </div>
                            <div className="mt-3 p-3 rounded border border-white/15 bg-white/[0.05]">
                              <div className="text-xs font-medium text-white">
                                VectorCore Tech Lead
                              </div>
                              <div className="font-mono text-[10px] text-zinc-400 mt-0.5">
                                {isRu ? 'Онлайн · WebSocket' : 'Online · WebSocket'}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                              {isRu ? 'Быстрый ответ:' : 'Quick reply:'}
                            </div>
                            {CHAT_QUICK_REPLIES.map((qr) => (
                              <button
                                key={qr.id}
                                type="button"
                                onClick={() => handleQuickChatReply(qr.id)}
                                className="w-full text-left px-3 py-2 rounded border border-white/10 bg-white/[0.03] hover:bg-white/[0.09] hover:border-white/25 font-mono text-[11px] text-zinc-300 flex items-center justify-between gap-2 transition cursor-pointer"
                              >
                                <span className="truncate">{isRu ? qr.ru : qr.en}</span>
                                <Send className="w-3 h-3 shrink-0 text-zinc-500" />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="lg:col-span-8 p-5 rounded-lg border border-white/10 bg-black/45 flex flex-col justify-between min-h-[300px]">
                          <div className="space-y-3">
                            {chatMessages.map((msg) => (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  msg.from === 'me' ? 'justify-end' : 'justify-start'
                                }`}
                              >
                                <div
                                  className={`max-w-[82%] px-4 py-2.5 rounded-lg text-xs leading-relaxed border ${
                                    msg.from === 'me'
                                      ? 'bg-white text-black border-white'
                                      : 'bg-white/[0.05] text-zinc-200 border-white/10'
                                  }`}
                                >
                                  <div>{isRu ? msg.textRu : msg.textEn}</div>
                                  <div
                                    className={`mt-1 font-mono text-[9.5px] ${
                                      msg.from === 'me' ? 'text-zinc-600' : 'text-zinc-500'
                                    }`}
                                  >
                                    {msg.time}
                                  </div>
                                </div>
                              </div>
                            ))}

                            {peerTyping && (
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-white/10 bg-white/[0.03] font-mono text-[11px] text-zinc-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-white live-pulse-dot" />
                                <span>
                                  {isRu ? 'Собеседник печатает...' : 'Peer is typing...'}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between font-mono text-[10.5px] text-zinc-500">
                            <span>ASP.NET Core SignalR · JWT Bearer</span>
                            <span>{isRu ? 'Нажми ответ слева' : 'Click a reply on the left'}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="match" className="mt-28 sm:mt-32 reveal-section">
            <div className="font-mono text-[11.5px] tracking-[0.14em] uppercase text-zinc-500">
              SECTION 01 // VACANCY MATCHING ENGINE
            </div>
            <h2 className="mt-3 text-3xl sm:text-5xl font-medium tracking-[-0.035em] text-white">
              {isRu ? 'Узнай свой % Match до отклика.' : 'See your real % Match before you apply.'}
            </h2>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-4">

              <div
                onPointerMove={handleGlassPointerMove}
                className="compile-glass lg:col-span-5 rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="font-mono text-[11px] text-zinc-500 uppercase tracking-wider">
                    {isRu ? 'Твой стек (кликни чтобы выбрать)' : 'Your Tech Stack (click to toggle)'}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {STACK_OPTIONS.map((tech) => {
                      const active = selectedStack.includes(tech);
                      return (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => toggleStackOption(tech)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border font-mono text-xs transition cursor-pointer ${
                            active
                              ? 'bg-white text-black border-white font-medium'
                              : 'bg-black/40 text-zinc-400 border-white/10 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          <span>{tech}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-7 font-mono text-[11px] text-zinc-500 uppercase tracking-wider">
                    {isRu ? 'Грейд' : 'Seniority Level'}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(['Junior', 'Middle', 'Senior'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSelectedSeniority(level)}
                        className={`py-2 rounded border font-mono text-xs transition cursor-pointer ${
                          selectedSeniority === level
                            ? 'bg-white/[0.12] text-white border-white/40'
                            : 'bg-black/40 text-zinc-500 border-white/10 hover:text-zinc-300'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between font-mono text-[11px] text-zinc-400">
                  <span>VacancyRecommendationScorer</span>
                  <Link href="/vacancies" className="text-white hover:underline">
                    {isRu ? 'Все вакансии →' : 'Browse all →'}
                  </Link>
                </div>
              </div>

              <div
                onPointerMove={handleGlassPointerMove}
                className="compile-glass lg:col-span-7 rounded-lg p-6 sm:p-8 space-y-3.5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10 font-mono text-[11px] text-zinc-500">
                  <span>
                    {isRu ? 'ЖИВОЕ СОРТИРОВАННОЕ СОВПАДЕНИЕ' : 'LIVE SORTED COMPATIBILITY'}
                  </span>
                  <span>
                    {selectedStack.length} {isRu ? 'тегов' : 'tags'} · {selectedSeniority}
                  </span>
                </div>

                {rankedVacancies.map((vac) => (
                  <div
                    key={vac.id}
                    className="p-4 rounded-lg border border-white/10 bg-black/45 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white">
                            {isRu ? vac.roleRu : vac.roleEn}
                          </span>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-white/10 text-zinc-400">
                            {vac.seniority} · {vac.format}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-zinc-500 mt-0.5">
                          {vac.company} · {vac.comp}
                        </div>
                      </div>

                      <div className="font-mono text-sm font-semibold text-white">
                        {vac.score}% Match
                      </div>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full bg-white transition-all duration-300"
                        style={{ width: `${vac.score}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {vac.requiredStack.map((tech) => {
                        const hit = vac.matched.includes(tech);
                        return (
                          <span
                            key={tech}
                            className={`font-mono text-[10px] px-2 py-0.5 rounded border ${
                              hit
                                ? 'border-white/35 bg-white/10 text-white'
                                : 'border-white/8 bg-transparent text-zinc-500'
                            }`}
                          >
                            {tech}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="ecosystem" className="mt-28 sm:mt-32 reveal-section">
            <div className="font-mono text-[11.5px] tracking-[0.14em] uppercase text-zinc-500">
              SECTION 02 // ECOSYSTEM
            </div>
            <h2 className="mt-3 text-3xl sm:text-5xl font-medium tracking-[-0.035em] text-white">
              {isRu ? 'Без лишнего шума. Только инженерный поток.' : 'Less clutter. Pure engineering workflow.'}
            </h2>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">

              <article
                onPointerMove={handleGlassPointerMove}
                className="compile-glass rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-zinc-500">
                      MOD. 01 — MARKDOWN &amp; KATEX
                    </span>
                    <div className="inline-flex p-0.5 rounded border border-white/10 bg-black/50 font-mono text-[10px]">
                      <button
                        type="button"
                        onClick={() => setMdMode('preview')}
                        className={`px-2 py-1 rounded cursor-pointer transition ${
                          mdMode === 'preview' ? 'bg-white text-black font-medium' : 'text-zinc-400'
                        }`}
                      >
                        PREVIEW
                      </button>
                      <button
                        type="button"
                        onClick={() => setMdMode('raw')}
                        className={`px-2 py-1 rounded cursor-pointer transition ${
                          mdMode === 'raw' ? 'bg-white text-black font-medium' : 'text-zinc-400'
                        }`}
                      >
                        RAW MD
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-5 text-xl font-medium text-white">
                    {isRu ? 'Девлоги с кодом и формулами' : 'Devlogs with syntax & math'}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {isRu
                      ? 'GFM-разметка, подсветка кода на rehype-highlight, формулы LaTeX и медиавложения.'
                      : 'Full GFM Markdown, syntax-highlighted code blocks, KaTeX math, and media uploads.'}
                  </p>
                </div>

                <div className="p-4 rounded border border-white/10 bg-black/45 font-mono text-xs min-h-[108px] flex flex-col justify-center">
                  {mdMode === 'preview' ? (
                    <div className="space-y-2">
                      <div className="text-white font-sans font-medium">
                        {isRu ? 'Сложность индексации: O(n log n)' : 'Index Complexity: O(n log n)'}
                      </div>
                      <div className="text-zinc-400">score = ∑ (w_i · match_i) · e^(-λΔt)</div>
                    </div>
                  ) : (
                    <pre className="text-zinc-300 whitespace-pre-wrap">
                      {'### Index Complexity\n$$score = \\sum (w_i \\cdot match_i) \\cdot e^{-\\lambda \\Delta t}$$'}
                    </pre>
                  )}
                </div>
              </article>

              <article
                onPointerMove={handleGlassPointerMove}
                className="compile-glass rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <span className="font-mono text-[11px] text-zinc-500">
                    MOD. 02 — PROJECT HUB LIFECYCLE
                  </span>
                  <h3 className="mt-5 text-xl font-medium text-white">
                    {isRu ? 'Витрина от идеи до релиза' : 'Showcase from draft to release'}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {isRu
                      ? 'Привязывай девлоги к репозиториям, управляй статусом и собирай звёзды сообщества.'
                      : 'Link devlogs directly to repositories, track release stage, and gather community stars.'}
                  </p>
                </div>

                <div className="p-4 rounded border border-white/10 bg-black/45 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(['In Development', 'Beta', 'Released'] as const).map((stage) => (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => setLifecycleStage(stage)}
                        className={`font-mono text-[10.5px] px-2.5 py-1 rounded border transition cursor-pointer ${
                          lifecycleStage === stage
                            ? 'bg-white text-black border-white font-medium'
                            : 'bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {stage}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between font-mono text-xs pt-2 border-t border-white/8">
                    <span className="text-zinc-300">compile-core.git</span>
                    <span className="text-white">
                      {lifecycleStage === 'In Development'
                        ? 'v0.4.0-alpha'
                        : lifecycleStage === 'Beta'
                        ? 'v0.9.2-rc1'
                        : 'v2.0.0-stable'}
                    </span>
                  </div>
                </div>
              </article>

              <article
                onPointerMove={handleGlassPointerMove}
                className="compile-glass rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <span className="font-mono text-[11px] text-zinc-500">
                    MOD. 03 — COMMUNITIES &amp; COMPANIES (/c/[slug])
                  </span>
                  <h3 className="mt-5 text-xl font-medium text-white">
                    {isRu ? 'Хабы команд и ролевой доступ' : 'Company hubs & role-based access'}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {isRu
                      ? 'Публичные и приватные пространства с гибкими правами для команд и комьюнити.'
                      : 'Public, restricted, or private engineering hubs with granular permissions.'}
                  </p>
                </div>

                <div className="p-4 rounded border border-white/10 bg-black/45 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(['Owner', 'Admin', 'Moderator', 'Member'] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setCommunityRole(role)}
                        className={`font-mono text-[10.5px] px-2.5 py-1 rounded border transition cursor-pointer ${
                          communityRole === role
                            ? 'bg-white text-black border-white font-medium'
                            : 'bg-white/[0.03] text-zinc-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                  <ul className="space-y-1 font-mono text-[11px] text-zinc-300 pt-1">
                    {(isRu
                      ? ROLE_PERMISSIONS[communityRole].ru
                      : ROLE_PERMISSIONS[communityRole].en
                    ).map((perm) => (
                      <li key={perm} className="flex items-center gap-2">
                        <span className="text-white">›</span>
                        <span>{perm}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              <article
                onPointerMove={handleGlassPointerMove}
                className="compile-glass rounded-lg p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-zinc-500">
                      MOD. 04 — SIGNALR &amp; EN/RU UI
                    </span>
                    <button
                      type="button"
                      onClick={() => setLanguage(isRu ? 'en' : 'ru')}
                      className="font-mono text-[10.5px] px-2.5 py-1 rounded border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] text-white transition cursor-pointer"
                    >
                      {isRu ? 'Switch to EN' : 'Переключить на RU'}
                    </button>
                  </div>
                  <h3 className="mt-5 text-xl font-medium text-white">
                    {isRu ? 'Мгновенные чаты и двуязычность' : 'Real-time WebSockets & bilingual UI'}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {isRu
                      ? 'Живое присутствие, индикатор печати через SignalR /chathub и мгновенное переключение EN / RU.'
                      : 'Live online presence, typing indicators over SignalR /chathub, and instant EN / RU switching.'}
                  </p>
                </div>

                <div className="p-4 rounded border border-white/10 bg-black/45">
                  <svg viewBox="0 0 360 44" className="w-full h-11" aria-hidden="true">
                    <rect
                      x="2"
                      y="8"
                      width="84"
                      height="28"
                      rx="4"
                      fill="#0b0b0e"
                      stroke="rgba(255,255,255,0.2)"
                    />
                    <text
                      x="44"
                      y="25"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      CLIENT
                    </text>

                    <line
                      x1="88"
                      y1="22"
                      x2="136"
                      y2="22"
                      stroke="#a3a3a3"
                      strokeWidth="1.4"
                      className="dash-flow"
                    />

                    <rect
                      x="138"
                      y="8"
                      width="84"
                      height="28"
                      rx="4"
                      fill="#0b0b0e"
                      stroke="rgba(255,255,255,0.35)"
                    />
                    <text
                      x="180"
                      y="25"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      /chathub
                    </text>

                    <line
                      x1="224"
                      y1="22"
                      x2="272"
                      y2="22"
                      stroke="#a3a3a3"
                      strokeWidth="1.4"
                      className="dash-flow"
                    />

                    <rect
                      x="274"
                      y="8"
                      width="84"
                      height="28"
                      rx="4"
                      fill="#0b0b0e"
                      stroke="rgba(255,255,255,0.2)"
                    />
                    <text
                      x="316"
                      y="25"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      PEER
                    </text>
                  </svg>
                </div>
              </article>
            </div>
          </section>

          <section id="stack" className="mt-28 sm:mt-32 reveal-section">
            <div className="font-mono text-[11.5px] tracking-[0.14em] uppercase text-zinc-500">
              SECTION 03 // ARCHITECTURE
            </div>
            <h2 className="mt-3 text-3xl sm:text-5xl font-medium tracking-[-0.035em] text-white">
              {isRu ? 'Инженерный фундамент.' : 'Engineered on a modern stack.'}
            </h2>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  idx: '[01] FRONTEND',
                  title: 'Next.js 16 + React 19',
                  noteEn: 'App Router, TypeScript 5, Tailwind CSS 4.',
                  noteRu: 'App Router, TypeScript 5, Tailwind CSS 4.',
                  icon: Sparkles,
                },
                {
                  idx: '[02] BACKEND',
                  title: 'ASP.NET Core (.NET 10)',
                  noteEn: 'EF Core 10, ASP.NET Identity, JWT Bearer.',
                  noteRu: 'EF Core 10, ASP.NET Identity, JWT Bearer.',
                  icon: Terminal,
                },
                {
                  idx: '[03] DATABASE',
                  title: 'PostgreSQL (Neon)',
                  noteEn: 'Serverless Postgres + Vercel Blob media.',
                  noteRu: 'Serverless Postgres + Vercel Blob для медиа.',
                  icon: Briefcase,
                },
                {
                  idx: '[04] REALTIME',
                  title: 'SignalR WebSockets',
                  noteEn: 'Direct chats, typing & live online status.',
                  noteRu: 'Прямые чаты, typing-индикатор и онлайн-статус.',
                  icon: Users,
                },
              ].map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.idx}
                    onPointerMove={handleGlassPointerMove}
                    className="compile-glass rounded-lg p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/10 font-mono text-[10px] text-zinc-500">
                      <span>{spec.idx}</span>
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                    </div>
                    <div>
                      <div className="text-base font-medium text-white">{spec.title}</div>
                      <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                        {isRu ? spec.noteRu : spec.noteEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-28 sm:mt-32 reveal-section">
            <div
              onPointerMove={handleGlassPointerMove}
              className="compile-glass rounded-xl py-20 sm:py-24 px-6 text-center relative"
            >
              <span className="pointer-events-none absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t border-l border-zinc-600" />
              <span className="pointer-events-none absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t border-r border-zinc-600" />
              <span className="pointer-events-none absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b border-l border-zinc-600" />
              <span className="pointer-events-none absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b border-r border-zinc-600" />

              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.035em] text-white">
                {isRu ? 'Пусть твой код говорит сам за себя.' : 'Let your code speak for itself.'}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-zinc-400 max-w-md mx-auto">
                {isRu
                  ? 'Собери живое портфолио, публикуй девлоги и откликайся на вакансии с прозрачным % Match.'
                  : 'Build a living engineering portfolio, publish devlogs, and match directly with tech teams.'}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-medium bg-white text-black hover:bg-zinc-200 px-6 py-3.5 rounded transition group"
                >
                  <span>{isRu ? 'Начать бесплатно' : 'Start for free'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/feed"
                  className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm bg-white/[0.04] hover:bg-white/[0.09] text-white border border-white/15 hover:border-white/30 px-6 py-3.5 rounded transition"
                >
                  {isRu ? 'Смотреть ленту' : 'Browse Feed'}
                </Link>
              </div>
            </div>
          </section>
        </main>

        <footer className="max-w-[1252px] mx-auto px-5 sm:px-8 lg:px-10 mt-14 pb-12">
          <div className="pt-7 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <CompileLogoMark width={20} height={18} className="text-white" />
              <span className="font-semibold text-xs tracking-[0.08em] text-white">COMPILE</span>
              <span className="font-mono text-xs text-zinc-500">© 2026</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-zinc-500">
              <Link href="/feed" className="hover:text-white transition">
                {isRu ? 'Лента' : 'Feed'}
              </Link>
              <Link href="/other" className="hover:text-white transition">
                {isRu ? 'Проекты' : 'Projects'}
              </Link>
              <Link href="/vacancies" className="hover:text-white transition">
                {isRu ? 'Вакансии' : 'Vacancies'}
              </Link>
              <Link href="/about" className="hover:text-white transition">
                {isRu ? 'О платформе' : 'About'}
              </Link>
              <Link href="/terms" className="hover:text-white transition">
                {isRu ? 'Условия' : 'Terms'}
              </Link>
              <Link href="/privacy" className="hover:text-white transition">
                {isRu ? 'Приватность' : 'Privacy'}
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
