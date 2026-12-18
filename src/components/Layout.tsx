import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Map,
  Factory,
  MessageSquareText,
  Calculator,
  Sun,
  Moon,
  Languages,
} from 'lucide-react';
import { cn } from './ui';
import type { LiveMeta } from '../hooks/useMospiLive';

export type TabKey = 'home' | 'value' | 'states' | 'industry' | 'ask' | 'tools';

interface LayoutProps {
  tab: TabKey;
  setTab: (t: TabKey) => void;
  lang: 'en' | 'hi';
  setLang: (l: 'en' | 'hi') => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  liveMeta: LiveMeta;
  children: React.ReactNode;
}

/** Original AnkSetu mark: white disc, saffron ring, green dashed inner ring, three navy bars under a saffron arch. */
export function Logo({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg className={cn('shrink-0', className)} viewBox="0 0 48 48" role="img" aria-label="AnkSetu">
      <circle cx="24" cy="24" r="22.5" fill="#fff" stroke="#FF9933" strokeWidth="3" />
      <circle cx="24" cy="24" r="17.5" fill="none" stroke="#138808" strokeWidth="1.2" strokeDasharray="2 2.2" />
      <rect x="14" y="25" width="4.6" height="9" rx="1" fill="#0B2A5B" />
      <rect x="21.7" y="20" width="4.6" height="14" rx="1" fill="#0B2A5B" />
      <rect x="29.4" y="15" width="4.6" height="19" rx="1" fill="#0B2A5B" />
      <path d="M10 27C15 15 33 15 38 27" fill="none" stroke="#FF9933" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M10 35h28" stroke="#0B2A5B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Layout({ tab, setTab, lang, setLang, dark, setDark, liveMeta, children }: LayoutProps) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const navItems: { id: TabKey; en: string; hi: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', en: 'Command Center', hi: 'डैशबोर्ड', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'value', en: 'Value Study', hi: 'मूल्य अध्ययन', icon: <TrendingUp className="h-5 w-5" />, badge: '₹340 Cr' },
    { id: 'states', en: 'States & UTs', hi: 'राज्य व केंद्र शासित', icon: <Map className="h-5 w-5" /> },
    { id: 'industry', en: 'Industry & IIP', hi: 'उद्योग व IIP', icon: <Factory className="h-5 w-5" /> },
    { id: 'ask', en: 'Ask & Fact-Check', hi: 'पूछें व जाँचें', icon: <MessageSquareText className="h-5 w-5" /> },
    { id: 'tools', en: 'Tools & Sources', hi: 'उपकरण व स्रोत', icon: <Calculator className="h-5 w-5" /> },
  ];

  const isLive = liveMeta.status === 'live';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-gov-navy text-white shadow-md dark:border-slate-800 dark:bg-[#0B1A33]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => setTab('home')}
            className="flex min-w-0 items-center gap-3 rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Logo />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[21px] font-extrabold leading-none tracking-tight">
                  Ank<span className="text-gov-saffron">Setu</span>
                </span>
                <span className="num rounded bg-gov-navy2 px-1.5 py-1 text-[11px] font-semibold leading-none text-blue-100 dark:bg-[#13274A]">2.2</span>
              </div>
              <p className="mt-1 hidden truncate text-xs text-blue-100 sm:block">
                {L('India Official Statistics & Business Value Intelligence', 'भारतीय आधिकारिक आँकड़े एवं व्यावसायिक मूल्य विश्लेषण')}
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/fetch.html"
              className="hidden min-h-8 items-center gap-1.5 rounded-lg border border-white/30 px-3 text-xs font-semibold text-blue-50 transition-colors hover:bg-gov-navy2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:inline-flex"
            >
              <span className={cn('h-2 w-2 rounded-full', isLive ? 'bg-[#4CC38A]' : 'bg-gov-saffron')} />
                            {isLive
                ? L(`Live MoSPI API (${liveMeta.applied.length})`, `लाइव MoSPI API (${liveMeta.applied.length})`)
                : L('Verified Snapshot', 'सत्यापित स्नैपशॉट')}
            </a>

            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/30 px-2.5 text-xs font-bold text-white transition-colors hover:bg-gov-navy2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Toggle language"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            <button
              onClick={() => setDark(!dark)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/30 text-white transition-colors hover:bg-gov-navy2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Executive Shell */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20 space-y-4">
            <nav className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="bg-gov-navy2 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white dark:bg-[#13274A]">
                {L('Workspace', 'कार्यक्षेत्र')}
              </div>
              {navItems.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-left text-[15px] font-semibold first-of-type:border-t-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gov-blue dark:border-slate-800',
                      active
                        ? 'bg-[#E8EEFA] text-gov-blue dark:bg-[#182744] dark:text-white'
                        : 'text-slate-900 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span className={active ? 'text-gov-blue dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'}>{item.icon}</span>
                      {L(item.en, item.hi)}
                    </span>
                    {item.badge && (
                      <span className="num rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent dark:bg-[#2B1D0B] dark:text-[#FFA347]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[13px] dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                <span className={cn('h-2.5 w-2.5 rounded-full', isLive ? 'bg-gov-emerald dark:bg-[#4CC38A]' : 'bg-gov-saffron')} />
                {isLive ? L('Live MoSPI API Connected', 'MoSPI API से लाइव जुड़ा') : L('Verified Snapshot Mode', 'सत्यापित स्नैपशॉट मोड')}
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-500 dark:text-slate-400">
                {L(
                  'Independent open-data analytics built on MoSPI releases & Asian Business School research. Not an official Govt. of India portal.',
                  'MoSPI के खुले आँकड़ों व एशियन बिज़नेस स्कूल शोध पर आधारित स्वतंत्र ऐप। यह भारत सरकार की आधिकारिक वेबसाइट नहीं है।'
                )}
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 space-y-6">{children}</main>
      </div>

      {/* Mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-800 dark:bg-slate-900 lg:hidden">
        <div className="mx-auto grid max-w-[640px] grid-cols-6">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-[58px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10.5px] font-semibold',
                  active ? 'text-gov-blue dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {item.icon}
                <span className="w-full truncate text-center">{L(item.en.split(' ')[0], item.hi.split(' ')[0])}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
