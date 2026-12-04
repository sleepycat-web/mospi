import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Sparkles, ChevronRight, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Button } from '../components/ui';
import { VALUE_STUDY } from '../data/valueStudy';
import type { TabKey } from '../components/Layout';

export function HomePage({
  snap,
  lang,
  onNavigate,
  onOpenSector,
}: {
  snap: any;
  lang: 'en' | 'hi';
  onNavigate: (tab: TabKey, presetQ?: string) => void;
  onOpenSector: (sectorId: string) => void;
}) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [selectedState, setSelectedState] = useState<string>('IN');
  const [area, setArea] = useState<'all' | 'rural' | 'urban'>('all');

  const d = snap.DATA;
  const M = VALUE_STUDY.meta;

  const kpis = [
    {
      id: 'cpi',
      label: L('Retail Inflation (CPI)', 'खुदरा महँगाई (CPI)'),
      val: `${d.cpi.headline.all[0].toFixed(2)}%`,
      prev: d.cpi.headline.all[1],
      cur: d.cpi.headline.all[0],
      badUp: true,
      sub: L('All India · Provisional', 'अखिल भारत · अनंतिम'),
      q: 'What is retail inflation?',
    },
    {
      id: 'wpi',
      label: L('Wholesale Inflation (WPI)', 'थोक महँगाई (WPI)'),
      val: `${d.wpi.headline[0].toFixed(2)}%`,
      prev: d.wpi.headline[1],
      cur: d.wpi.headline[0],
      badUp: true,
      sub: L(`Index ${d.wpi.index.toFixed(1)} · Base 2011-12`, `सूचकांक ${d.wpi.index.toFixed(1)}`),
      q: 'What is wholesale inflation WPI?',
    },
    {
      id: 'gdp',
      label: L('Real GDP Growth', 'वास्तविक GDP वृद्धि'),
      val: `${d.gdp.real[0].toFixed(1)}%`,
      prev: d.gdp.real[1],
      cur: d.gdp.real[0],
      badUp: false,
      sub: L('Q1 FY2026-27 · YoY', 'Q1 FY2026-27 · वार्षिक'),
      q: 'How fast is GDP growing?',
    },
    {
      id: 'iip',
      label: L('Industrial Output (IIP)', 'औद्योगिक उत्पादन (IIP)'),
      val: `${d.iip.overall[0].toFixed(1)}%`,
      prev: d.iip.overall[1],
      cur: d.iip.overall[0],
      badUp: false,
      sub: L('Quick Estimate · YoY', 'त्वरित अनुमान · वार्षिक'),
      q: 'How is industrial output?',
    },
    {
      id: 'plfs',
      label: L('Unemployment Rate', 'बेरोज़गारी दर'),
      val: `${d.plfs.ur.all[0].toFixed(1)}%`,
      prev: d.plfs.ur.all[1],
      cur: d.plfs.ur.all[0],
      badUp: true,
      sub: L('PLFS Monthly · Age 15+', 'PLFS मासिक · आयु 15+'),
      q: 'What is the unemployment rate?',
    },
  ];

  const sectorChartData = VALUE_STUDY.sectors.map((s: any) => ({
    id: s.id,
    name: lang === 'hi' ? s.hi : s.en,
    annual: s.detYr,
    threeYr: s.det3Yr,
  }));

  const stateList = [...snap.STATES].sort((a: any, b: any) => a.en.localeCompare(b.en));
  const areaIdx = area === 'rural' ? 0 : area === 'urban' ? 1 : 2;
  const stCpi = selectedState === 'IN' ? d.cpi.headline[area][0] : snap.CPI_ST[selectedState]?.[areaIdx];
  const stLfpr = selectedState === 'IN' ? d.plfs.lfpr[area][0] : snap.LFPR_ST[selectedState]?.[areaIdx];
  const stWpr = selectedState === 'IN' ? d.plfs.wpr[area][0] : snap.WPR_ST[selectedState]?.[areaIdx];

  return (
    <div className="space-y-6">
      {/* Top Intro */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gov-blue dark:text-blue-400">
            {L('India Official Statistics · Command Center', 'भारत आधिकारिक आँकड़े · कमांड सेंटर')}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {L('Macroeconomic Pulse & Business Value', 'समष्टि आर्थिक नब्ज़ एवं व्यावसायिक मूल्य')}
          </h1>
        </div>
        <Button variant="primary" size="sm" onClick={() => onNavigate('ask')}>
          {L('Ask AnkSetu / Fact-Check →', 'AnkSetu से पूछें / जाँचें →')}
        </Button>
      </div>

      {/* 5 Live Macro KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => {
          const diff = k.cur - k.prev;
          const up = diff > 0.001;
          const good = up ? !k.badUp : k.badUp;
          return (
            <button
              key={k.id}
              onClick={() => onNavigate('ask', k.q)}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-gov-blue/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{k.label}</div>
              <div className="num mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{k.val}</div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] text-slate-400">{k.sub}</span>
                <Badge variant={good ? 'good' : 'bad'} className="num px-2 py-0 text-[10px]">
                  {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {diff >= 0 ? '+' : ''}
                  {diff.toFixed(1)}
                </Badge>
              </div>
            </button>
          );
        })}
      </div>

      {/* Hero Spotlight Banner: 4-Sector MoSPI Business Value Study */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gov-navy via-gov-blue to-slate-900 p-6 text-white shadow-xl sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-gov-saffron/15 blur-3xl" />
        <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {L('MoSPI Research Grant · Asian Business School · 2014–2026 Full Parity', 'MoSPI शोध अनुदान · एशियन बिज़नेस स्कूल · 2014–2026 पूर्ण समता')}
            </div>
            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
              {L(
                `Official Statistics Generate ₹${M.detYr.toFixed(2)} Cr/Year in Quantified Corporate Forecast Value`,
                `आधिकारिक आँकड़ों से ₹${M.detYr.toFixed(2)} करोड़/वर्ष का कॉर्पोरेट पूर्वानुमान मूल्य`
              )}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-blue-100">
              {L(
                'Audited across 4 sectors & 20 listed Indian companies using Explicit 2-Step FWL Partial Ridge, Clark–West (2007) nested inference, 3-tier VIF diagnostics, and 5,000-draw Monte Carlo valuation (zero grant cost in CBA).',
                '4 भारतीय क्षेत्रों और 20 सूचीबद्ध कंपनियों में FWL पार्शियल रिज, क्लार्क-वेस्ट परीक्षण, 3-स्तरीय VIF और 5,000-ड्रॉ मोंटे कार्लो मूल्यांकन।'
              )}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <div className="num text-lg font-extrabold text-white">₹{M.detYr.toFixed(2)} Cr</div>
                <div className="text-[11px] text-blue-200">{L('Annual Value', 'वार्षिक मूल्य')}</div>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <div className="num text-lg font-extrabold text-gov-saffron">₹{M.det3Yr.toFixed(2)} Cr</div>
                <div className="text-[11px] text-blue-200">{L('3-Yr Holdout', '3-वर्षीय मूल्य')}</div>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <div className="num text-lg font-extrabold text-emerald-300">
                  {M.sig} / {M.models}
                </div>
                <div className="text-[11px] text-blue-200">{L('Clark–West Sig.', 'क्लार्क-वेस्ट सार्थक')}</div>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                <div className="num text-lg font-extrabold text-white">20 Firms</div>
                <div className="text-[11px] text-blue-200">{L('100% 2014–26', '2014–2026 समता')}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="accent" onClick={() => onNavigate('value')}>
                {L('Open Interactive Value Study & CFO Simulator', 'इंटरैक्टिव मूल्य अध्ययन व सिम्युलेटर खोलें')}
                <ChevronRight className="h-4 w-4" />
              </Button>
              {VALUE_STUDY.sectors.map((s: any) => (
                <button
                  key={s.id}
                  onClick={() => onOpenSector(s.id)}
                  className="rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  {lang === 'hi' ? s.hi : s.en} · ₹{s.detYr.toFixed(1)} Cr
                </button>
              ))}
            </div>
          </div>

          {/* Embedded Sector Value Bar Chart inside Hero */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur lg:col-span-5">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-blue-100">
              <span>{L('Annual Layer 2 Potential Value (₹ Cr/yr)', 'वार्षिक स्तर 2 संभावित मूल्य (₹ करोड़/वर्ष)')}</span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Research Model
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectorChartData} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 4 }}>
                  <XAxis type="number" stroke="#93C5FD" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                  <YAxis type="category" dataKey="name" stroke="#E2E8F0" fontSize={11} width={110} />
                  <Tooltip
                    formatter={(v: any) => [`₹${Number(v).toFixed(2)} Cr/yr`, L('Potential Value', 'संभावित मूल्य')]}
                    contentStyle={{ background: '#0F172A', border: '1px solid #334155', borderRadius: 10, color: '#fff', fontSize: 12 }}
                  />
                  <Bar dataKey="annual" radius={[0, 6, 6, 0]} barSize={22}>
                    {sectorChartData.map((entry: any, idx: number) => (
                      <Cell key={entry.id} fill={idx === 2 ? '#FF9933' : idx === 3 ? '#34D399' : '#60A5FA'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Analytical Grid: State Snapshot + CPI Movers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>{L('Your State / UT Snapshot', 'आपका राज्य / केंद्र शासित प्रदेश')}</CardTitle>
                <CardDescription>{L('Official CPI inflation & quarterly PLFS labour indicators', 'आधिकारिक CPI महँगाई व तिमाही PLFS श्रम आँकड़े')}</CardDescription>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                {(['all', 'rural', 'urban'] as const).map((a) => (
                  <button
                    key={a}
                    onClick={() => setArea(a)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition ${
                      area === a ? 'bg-white text-gov-navy shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500'
                    }`}
                  >
                    {a === 'all' ? L('All', 'कुल') : a === 'rural' ? L('Rural', 'ग्रामीण') : L('Urban', 'शहरी')}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-gov-blue focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="IN">{L('All India (National Average)', 'पूरा भारत (राष्ट्रीय औसत)')}</option>
              {stateList.map((s: any) => (
                <option key={s.c} value={s.c}>
                  {lang === 'hi' ? s.hi : s.en}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="text-[11px] font-semibold text-slate-500">{L('CPI Inflation', 'CPI महँगाई')}</div>
                <div className="num mt-1 text-xl font-extrabold text-gov-blue dark:text-blue-400">
                  {stCpi != null ? `${Number(stCpi).toFixed(2)}%` : '–'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="text-[11px] font-semibold text-slate-500">{L('LFPR (15+)', 'श्रम बल भागीदारी')}</div>
                <div className="num mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                  {stLfpr != null ? `${Number(stLfpr).toFixed(1)}%` : '–'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                <div className="text-[11px] font-semibold text-slate-500">{L('Worker Ratio', 'कार्यकर्ता अनुपात')}</div>
                <div className="num mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  {stWpr != null ? `${Number(stWpr).toFixed(1)}%` : '–'}
                </div>
              </div>
            </div>

            <Button variant="secondary" size="sm" onClick={() => onNavigate('states')}>
              {L('Explore all 36 States & UTs →', 'सभी 36 राज्य व UT देखें →')}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{L('Biggest Retail Price Movers (CPI Items)', 'प्रमुख खुदरा कीमत बदलाव (CPI वस्तुएँ)')}</CardTitle>
            <CardDescription>{L('Top rising and falling items in latest MoSPI CPI release (YoY %)', 'ताज़ा MoSPI CPI रिलीज़ में सबसे अधिक बढ़ी व घटी वस्तुएँ')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={d.cpi.items.slice(0, 8).map((it: any) => ({ name: lang === 'hi' ? it.hi : it.en, v: it.v }))}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" fontSize={11} width={115} />
                  <Tooltip formatter={(v: any) => [`${Number(v).toFixed(2)}%`, 'YoY']} />
                  <Bar dataKey="v" radius={[0, 4, 4, 0]} barSize={16}>
                    {d.cpi.items.slice(0, 8).map((it: any, idx: number) => (
                      <Cell key={idx} fill={it.v >= 0 ? '#E11D48' : '#10B981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
