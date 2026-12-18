import React, { useEffect, useState } from 'react';
import { Layout, type TabKey } from './components/Layout';
import { CoverPage } from './components/CoverPage';
import { useMospiLive } from './hooks/useMospiLive';
import { HomePage } from './pages/HomePage';
import { ValueStudyPage } from './pages/ValueStudyPage';
import { StatesPage } from './pages/StatesPage';
import { IndustryPage } from './pages/IndustryPage';
import { AskAndCheckPage } from './pages/AskAndCheckPage';
import { ToolsPage } from './pages/ToolsPage';

export default function App() {
  const { snap, meta } = useMospiLive();
  const [tab, setTab] = useState<TabKey>('home');
  const [lang, setLang] = useState<'en' | 'hi'>(() => (localStorage.getItem('anksetu-lang') === 'hi' ? 'hi' : 'en'));
  const [dark, setDark] = useState<boolean>(() => localStorage.getItem('anksetu-theme') === 'dark');
  const [vsSector, setVsSector] = useState<string>('bank');
  const [presetQ, setPresetQ] = useState<string>('');
  const [entered, setEntered] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('anksetu-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('anksetu-lang', lang);
  }, [lang]);

  const handleNavigate = (nextTab: TabKey, q?: string) => {
    if (q) setPresetQ(q);
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSector = (secId: string) => {
    setVsSector(secId);
    setTab('value');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!entered) {
    return (
      <CoverPage
        lang={lang}
        setLang={setLang}
        dark={dark}
        setDark={setDark}
        onEnter={() => {
          setEntered(true);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <Layout tab={tab} setTab={setTab} lang={lang} setLang={setLang} dark={dark} setDark={setDark} liveMeta={meta}>
      {tab === 'home' && <HomePage snap={snap} lang={lang} onNavigate={handleNavigate} onOpenSector={handleOpenSector} />}
      {tab === 'value' && <ValueStudyPage lang={lang} initialSector={vsSector} />}
      {tab === 'states' && <StatesPage snap={snap} lang={lang} />}
      {tab === 'industry' && <IndustryPage snap={snap} lang={lang} />}
      {tab === 'ask' && (
        <AskAndCheckPage
          snap={snap}
          lang={lang}
          presetQuery={presetQ}
          onOpenValue={(secId) => {
            if (secId) setVsSector(secId);
            setTab('value');
          }}
        />
      )}
      {tab === 'tools' && <ToolsPage snap={snap} lang={lang} />}
    </Layout>
  );
}
