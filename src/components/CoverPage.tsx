import React from 'react';
import { ArrowRight, Languages, Moon, Sun } from 'lucide-react';
import { Logo } from './Layout';

interface CoverPageProps {
  lang: 'en' | 'hi';
  setLang: (l: 'en' | 'hi') => void;
  dark: boolean;
  setDark: (d: boolean) => void;
  onEnter: () => void;
}

/** Opening screen shown every time the app loads, before the workspace. */
export function CoverPage({ lang, setLang, dark, setDark, onEnter }: CoverPageProps) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const toggleCls =
    'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/30 px-3 text-xs font-bold text-white transition-colors hover:bg-gov-navy2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="bg-gov-navy text-white dark:bg-[#0B1A33]">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 px-4 py-3 sm:px-6">
          <button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} className={toggleCls} aria-label="Toggle language">
            <Languages className="h-3.5 w-3.5" />
            {lang === 'en' ? 'हिंदी' : 'EN'}
          </button>
          <button onClick={() => setDark(!dark)} className={`${toggleCls} w-10 px-0`} aria-label="Toggle theme">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900 sm:p-10">
          <Logo className="mx-auto h-20 w-20" />

          <p className="mt-6 text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
            {L('Open data from MoSPI', 'MoSPI के खुले आँकड़े')}
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Ank<span className="text-gov-saffron">Setu</span>
          </h1>
          <p className="mt-3 text-base font-semibold text-slate-700 dark:text-slate-200">
            {L('India Official Statistics & Business Value Intelligence', 'भारतीय आधिकारिक आँकड़े एवं व्यावसायिक मूल्य विश्लेषण')}
          </p>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
            {L(
              'Inflation, growth, jobs, industry and state figures from official MoSPI releases, in English and हिंदी.',
              'MoSPI की आधिकारिक रिलीज़ से महँगाई, विकास, रोज़गार, उद्योग और राज्यों के आँकड़े, हिंदी और अंग्रेज़ी में।'
            )}
          </p>

          <button
            onClick={onEnter}
            autoFocus
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gov-blue px-6 text-base font-semibold text-white transition-colors hover:bg-gov-navy2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gov-blue dark:focus-visible:outline-blue-300"
          >
            {L('Enter AnkSetu', 'AnkSetu खोलें')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>

      <footer className="px-4 pb-6 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:px-6">
        {L(
          'Independent app built on MoSPI releases. Not an official Govt. of India portal.',
          'MoSPI रिलीज़ पर आधारित स्वतंत्र ऐप। यह भारत सरकार की आधिकारिक वेबसाइट नहीं है।'
        )}
      </footer>
    </div>
  );
}
