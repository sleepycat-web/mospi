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
  Activity,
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

export function Layout({ tab, setTab, lang, setLang, dark, setDark, liveMeta, children }: LayoutProps) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  const navItems: { id: TabKey; en: string; hi: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', en: 'Command Center', hi: 'डैशबोर्ड', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'value', en: 'Value Study', hi: 'मूल्य अध्ययन', icon: <TrendingUp className="h-4 w-4" />, badge: '₹340 Cr' },
    { id: 'states', en: 'States & UTs', hi: 'राज्य व केंद्र शासित', icon: <Map className="h-4 w-4" /> },
    { id: 'industry', en: 'Industry & IIP', hi: 'उद्योग व IIP', icon: <Factory className="h-4 w-4" /> },
    { id: 'ask', en: 'Ask & Fact-Check', hi: 'पूछें व जाँचें', icon: <MessageSquareText className="h-4 w-4" /> },
    { id: 'tools', en: 'Tools & Sources', hi: 'उपकरण व स्रोत', icon: <Calculator className="h-4 w-4" /> },
  ];

  const isLive = liveMeta.status === 'live';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-gov-navy text-white shadow-sm backdrop-blur dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => setTab('home')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
              <svg viewBox="0 0 30 22" className="h-5 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M2 14C8 2 22 2 28 14" stroke="#FF9933" />
                <path d="M1 17h28" stroke="#FFFFFF" />
                <path d="M8 17v3M15 17v3M22 17v3" stroke="#93C5FD" strokeWidth="1.6" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight">
                  Ank<span className="text-gov-saffron">Setu</span>
                </span>
                <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                  2.0
                </span>
              </div>
              <p className="hidden text-[11px] text-blue-200 sm:block">
                {L('India Official Statistics & Business Value Intelligence', 'भारतीय आधिकारिक आँकड़े एवं व्यावसायिक मूल्य विश्लेषण')}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <a
              href="/fetch.html"
              className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 transition hover:bg-white/20 md:inline-flex"
            >
              <span className={cn('h-2 w-2 rounded-full', isLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400')} />
              <Activity className="h-3.5 w-3.5" />
              {isLive
                ? L(`Live MoSPI API (${liveMeta.applied.length})`, `लाइव MoSPI API (${liveMeta.applied.length})`)
                : L('Verified Snapshot', 'सत्यापित स्नैपशॉट')}
            </a>

            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
              aria-label="Toggle language"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            <button
              onClick={() => setDark(!dark)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-blue-100" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Executive Shell */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20 space-y-4">
            <nav className="space-y-1 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {L('Workspace', 'कार्यक्षेत्र')}
              </div>
              {navItems.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
                      active
                        ? 'bg-gov-blue text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {L(item.en, item.hi)}
                    </span>
                    {item.badge && (
                      <span
                        className={cn(
                          'num rounded-full px-2 py-0.5 text-[10px] font-bold',
                          active ? 'bg-gov-saffron text-gov-navy' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                <span className={cn('h-2.5 w-2.5 rounded-full', isLive ? 'bg-emerald-500' : 'bg-amber-500')} />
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

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <div className="grid grid-cols-6">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition-colors',
                  active ? 'text-gov-blue dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {item.icon}
                <span className="truncate max-w-[56px]">{L(item.en.split(' ')[0], item.hi.split(' ')[0])}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
