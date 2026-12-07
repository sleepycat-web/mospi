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
import { ArrowUpRight, ArrowDownRight, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Button } from '../components/ui';
import { VALUE_STUDY } from '../data/valueStudy';
import type { TabKey } from '../components/Layout';

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

const TOOLTIP_STYLE = { background: '#0B1A33', border: '1px solid #23314D', borderRadius: 8, color: '#fff', fontSize: 12 };
const TOOLTIP_TEXT = { color: '#fff' };
const TOOLTIP_CURSOR = { fill: 'rgba(47,95,196,0.08)' };

// Tick text uses currentColor so the chart wrapper's muted text colour (light/dark) applies.
// Category labels wrap onto two lines instead of being clipped by the Y-axis width (full name stays in the tooltip).
function wrapLabel(text: string, maxChars: number, maxLines = 2): string[] {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1];
  kept[maxLines - 1] = (last.length > maxChars - 1 ? last.slice(0, maxChars - 1) : last) + '…';
  return kept;
}

function WrappedTick({ x, y, payload, maxChars = 16 }: any) {
  const lines = wrapLabel(payload?.value, maxChars);
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={-6} y={0} textAnchor="end" fill="currentColor" fontSize={11}>
        {lines.map((ln, i) => (
          <tspan key={i} x={-6} dy={i === 0 ? `${0.355 - (lines.length - 1) * 0.6}em` : '1.2em'}>
            {ln}
          </tspan>
        ))}
      </text>
    </g>
  );
}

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
  const PD = snap.PD || {};
  const monthLabel = (p: any) => (p?.m ? `${(lang === 'hi' ? MONTHS_HI : MONTHS_EN)[p.m - 1]} ${p.y}` : '');
  const quarterLabel = (p: any) => (p?.fy && p?.q ? `Q${p.q} FY${p.fy}-${String((p.fy + 1) % 100).padStart(2, '0')}` : '');
  const gdpQuarter = quarterLabel(PD.g) || 'Q1 FY2026-27';
  const cr = (v: number, digits = 2) => L(`₹${v.toFixed(digits)}\u00a0Cr`, `₹${v.toFixed(digits)}\u00a0करोड़`);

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
      sub: L(`Index ${d.wpi.index.toFixed(1)} · Base 2011-12`, `सूचकांक ${d.wpi.index.toFixed(1)} · आधार 2011-12`),
      q: 'What is wholesale inflation WPI?',
    },
    {
      id: 'gdp',
      label: L('Real GDP Growth', 'वास्तविक GDP वृद्धि'),
      val: `${d.gdp.real[0].toFixed(1)}%`,
      prev: d.gdp.real[1],
      cur: d.gdp.real[0],
      badUp: false,
      sub: L(`${gdpQuarter} · YoY`, `${gdpQuarter} · वार्षिक`),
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

  const maxAnnual = Math.max(...VALUE_STUDY.sectors.map((s: any) => s.detYr));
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
  const plfsPeriod = selectedState === 'IN' ? monthLabel(PD.p) : quarterLabel(PD.q);

  const cpiItems = (d.cpi.items || []).map((it: any) => ({ id: it.id, name: (lang === 'hi' && it.hi) || it.en, v: it.v }));

  return (
    <div className="space-y-6">
      {/* Top Intro */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
            {L('India Official Statistics · Command Center', 'भारत आधिकारिक आँकड़े · कमांड सेंटर')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {L('Macroeconomic Pulse & Business Value', 'समष्टि आर्थिक नब्ज़ एवं व्यावसायिक मूल्य')}
          </h1>
        </div>
        <Button variant="primary" className="min-h-10" onClick={() => onNavigate('ask')}>
          {L('Ask AnkSetu / Fact-Check', 'AnkSetu से पूछें / जाँचें')}
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Button>
      </div>

      {/* 5 Live Macro KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 xl:grid-cols-5">
        {kpis.map((k) => {
          const diff = k.cur - k.prev;
          const flat = Math.abs(diff) < 0.05;
          const up = diff > 0;
          const good = up ? !k.badUp : k.badUp;
          return (
            <button
              key={k.id}
              onClick={() => onNavigate('ask', k.q)}
              className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-gov-blue hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gov-blue sm:p-4 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-300"
            >
              <div className="text-xs font-semibold leading-snug text-slate-500 dark:text-slate-400">{k.label}</div>
              <div className="num mt-2 whitespace-nowrap text-2xl font-semibold text-slate-900 dark:text-white">{k.val}</div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-2">
                <span className="min-w-0 text-xs leading-snug text-slate-500 dark:text-slate-400">{k.sub}</span>
                <Badge variant={flat ? 'outline' : good ? 'good' : 'bad'} className="num gap-0.5 px-2 py-0 text-[11px]">
                  {!flat && (up ? <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> : <ArrowDownRight className="h-3 w-3" aria-hidden="true" />)}
                  <span className="sr-only">{L('Change from previous release:', 'पिछली रिलीज़ से बदलाव:')} </span>
                  {flat ? '0.0' : `${up ? '+' : ''}${diff.toFixed(1)}`}
                </Badge>
              </div>
            </button>
          );
        })}
      </div>

      {/* Hero Spotlight Banner: 4-Sector MoSPI Business Value Study */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="space-y-5 p-4 sm:p-6 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
              {L('MoSPI Research Grant · Asian Business School · 2014–2026 Full Parity', 'MoSPI शोध अनुदान · एशियन बिज़नेस स्कूल · 2014–2026 पूर्ण समता')}
            </p>
            <h2 className="text-xl font-bold leading-snug text-slate-900 dark:text-white sm:text-2xl">
              {L(
                `Official Statistics Generate ₹${M.detYr.toFixed(2)}\u00a0Cr/Year in Quantified Corporate Forecast Value`,
                `आधिकारिक आँकड़ों से ₹${M.detYr.toFixed(2)}\u00a0करोड़/वर्ष का कॉर्पोरेट पूर्वानुमान मूल्य`
              )}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {L(
                'Audited across 4 sectors & 20 listed Indian companies using Explicit 2-Step FWL Partial Ridge, Clark–West (2007) nested inference, 3-tier VIF diagnostics, and 5,000-draw Monte Carlo valuation (zero grant cost in CBA).',
                '4 भारतीय क्षेत्रों और 20 सूचीबद्ध कंपनियों में FWL पार्शियल रिज, क्लार्क-वेस्ट परीक्षण, 3-स्तरीय VIF और 5,000-ड्रॉ मोंटे कार्लो मूल्यांकन।'
              )}
            </p>
            <dl className="grid grid-cols-2 border-y border-slate-200 dark:border-slate-800 md:grid-cols-4 lg:grid-cols-2">
              {[
                { v: cr(M.detYr), l: L('Annual Value', 'वार्षिक मूल्य'), c: 'text-gov-blue dark:text-blue-300' },
                { v: cr(M.det3Yr), l: L('3-Yr Holdout', '3-वर्षीय मूल्य'), c: 'text-gov-blue dark:text-blue-300' },
                { v: `${M.sig} / ${M.models}`, l: L('Clark–West Sig.', 'क्लार्क-वेस्ट सार्थक'), c: 'text-slate-900 dark:text-white' },
                { v: L('20 Firms', '20 कंपनियाँ'), l: L('100% 2014–26', '2014–2026 समता'), c: 'text-slate-900 dark:text-white' },
              ].map((x, i) => (
                <div
                  key={i}
                  className={`flex min-w-0 flex-col-reverse border-slate-200 py-3.5 pr-3 dark:border-slate-800 ${
                    // 2 columns on phones and beside the chart (lg+), 4 in a row on md when the hero is full width.
                    i === 0
                      ? 'pl-0'
                      : i === 1
                        ? 'border-l pl-3'
                        : i === 2
                          ? 'border-t pl-0 md:border-l md:border-t-0 md:pl-3 lg:border-l-0 lg:border-t lg:pl-0'
                          : 'border-l border-t pl-3 md:border-t-0 lg:border-t'
                  }`}
                >
                  <dt className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{x.l}</dt>
                  <dd className={`num whitespace-nowrap text-base font-semibold sm:text-[17px] ${x.c}`}>{x.v}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-3">
              <Button variant="primary" className="min-h-11 text-left" onClick={() => onNavigate('value')}>
                {L('Open Interactive Value Study & CFO Simulator', 'इंटरैक्टिव मूल्य अध्ययन व सिम्युलेटर खोलें')}
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Button>
              <div className="flex flex-wrap gap-2">
                {VALUE_STUDY.sectors.map((s: any) => (
                  <button
                    key={s.id}
                    onClick={() => onOpenSector(s.id)}
                    className="min-h-10 rounded-full border border-slate-200 bg-white px-3.5 text-sm text-slate-900 transition-colors hover:border-gov-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gov-blue dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-300"
                  >
                    {lang === 'hi' ? s.hi : s.en} · <span className="num whitespace-nowrap">{cr(s.detYr, 1)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sector value chart */}
          <div className="min-w-0 border-t border-slate-200 bg-[#EEF3FC] p-4 dark:border-slate-800 dark:bg-[#13274A]/50 sm:p-6 lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {L('Annual Layer 2 Potential Value', 'वार्षिक स्तर 2 संभावित मूल्य')}{' '}
                <span className="whitespace-nowrap font-semibold text-slate-500 dark:text-slate-400">({L('₹\u00a0Cr/yr', '₹\u00a0करोड़/वर्ष')})</span>
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-accent dark:text-[#FFA347]">{L('Research model', 'शोध मॉडल')}</p>
            </div>
            <div className="h-56 w-full text-slate-500 dark:text-slate-400">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectorChartData} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#C9D6EE" horizontal={false} />
                  <XAxis type="number" stroke="#7C8BA8" tick={{ fill: 'currentColor' }} fontSize={11} tickFormatter={(v) => `₹${v}`} />
                  <YAxis type="category" dataKey="name" stroke="#7C8BA8" tick={<WrappedTick maxChars={14} />} interval={0} width={96} />
                  <Tooltip
                    formatter={(v: any) => [L(`₹${Number(v).toFixed(2)}\u00a0Cr/yr`, `₹${Number(v).toFixed(2)}\u00a0करोड़/वर्ष`), L('Potential Value', 'संभावित मूल्य')]}
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_TEXT}
                    itemStyle={TOOLTIP_TEXT}
                    cursor={TOOLTIP_CURSOR}
                  />
                  <Bar dataKey="annual" radius={[0, 4, 4, 0]} barSize={22}>
                    {sectorChartData.map((entry: any) => (
                      <Cell key={entry.id} fill={entry.annual === maxAnnual ? '#FF9933' : '#2F5FC4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Analytical Grid: State Snapshot + CPI Movers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>{L('Your State / UT Snapshot', 'आपका राज्य / केंद्र शासित प्रदेश')}</CardTitle>
                <CardDescription>{L('Official CPI inflation & quarterly PLFS labour indicators', 'आधिकारिक CPI महँगाई व तिमाही PLFS श्रम आँकड़े')}</CardDescription>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800" role="group" aria-label={L('Area', 'क्षेत्र')}>
                {(['all', 'rural', 'urban'] as const).map((a) => (
                  <button
                    key={a}
                    onClick={() => setArea(a)}
                    aria-pressed={area === a}
                    className={`min-h-10 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-gov-blue ${
                      area === a
                        ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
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
              aria-label={L('State or UT', 'राज्य या केंद्र शासित प्रदेश')}
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-gov-blue/30 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-300"
            >
              <option value="IN">{L('All India (National Average)', 'पूरा भारत (राष्ट्रीय औसत)')}</option>
              {stateList.map((s: any) => (
                <option key={s.c} value={s.c}>
                  {lang === 'hi' ? s.hi : s.en}
                </option>
              ))}
            </select>

            <div>
              <dl className="grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {[
                  { l: L('CPI Inflation', 'CPI महँगाई'), v: stCpi != null ? `${Number(stCpi).toFixed(2)}%` : '–', c: 'text-gov-blue dark:text-blue-300' },
                  { l: L('LFPR (15+)', 'श्रम बल भागीदारी'), v: stLfpr != null ? `${Number(stLfpr).toFixed(1)}%` : '–', c: 'text-slate-900 dark:text-white' },
                  { l: L('Worker Ratio', 'कार्यकर्ता अनुपात'), v: stWpr != null ? `${Number(stWpr).toFixed(1)}%` : '–', c: 'text-slate-900 dark:text-white' },
                ].map((x, i) => (
                  <div key={i} className={`flex min-w-0 flex-col-reverse py-3 pr-2 ${i === 0 ? 'pl-0' : 'pl-3'}`}>
                    <dt className="mt-0.5 text-xs leading-snug text-slate-500 dark:text-slate-400">{x.l}</dt>
                    <dd className={`num whitespace-nowrap text-xl font-semibold ${x.c}`}>{x.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {[monthLabel(PD.c) && `CPI: ${monthLabel(PD.c)}`, plfsPeriod && `PLFS: ${plfsPeriod}`].filter(Boolean).join(' · ')}
              </p>
            </div>

            <Button variant="secondary" className="min-h-10" onClick={() => onNavigate('states')}>
              {L('Explore all 36 States & UTs', 'सभी 36 राज्य व UT देखें')}
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{L('Biggest Retail Price Movers (CPI Items)', 'प्रमुख खुदरा कीमत बदलाव (CPI वस्तुएँ)')}</CardTitle>
            <CardDescription>{L('Top rising and falling items in latest MoSPI CPI release (YoY %)', 'ताज़ा MoSPI CPI रिलीज़ में सबसे अधिक बढ़ी व घटी वस्तुएँ')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full text-slate-500 dark:text-slate-400">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cpiItems} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D9E0EC" horizontal={false} />
                  <XAxis type="number" stroke="#7C8BA8" tick={{ fill: 'currentColor' }} fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" stroke="#7C8BA8" tick={<WrappedTick maxChars={16} />} interval={0} width={108} />
                  <Tooltip
                    formatter={(v: any) => [`${Number(v).toFixed(2)}%`, L('YoY', 'वार्षिक')]}
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_TEXT}
                    itemStyle={TOOLTIP_TEXT}
                    cursor={TOOLTIP_CURSOR}
                  />
                  <Bar dataKey="v" radius={[0, 4, 4, 0]} barSize={14}>
                    {cpiItems.map((it: any, idx: number) => (
                      <Cell key={it.id ?? idx} fill={it.v >= 0 ? '#B42318' : '#17724A'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#B42318]" aria-hidden="true" />
                {L('Price rose', 'कीमत बढ़ी')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#17724A]" aria-hidden="true" />
                {L('Price fell', 'कीमत घटी')}
              </span>
              {monthLabel(PD.c) && <span>{L(`CPI ${monthLabel(PD.c)}`, `CPI ${monthLabel(PD.c)}`)}</span>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
