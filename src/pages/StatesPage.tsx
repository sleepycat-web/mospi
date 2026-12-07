import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, RadixTabs, RadixTabsList, RadixTabsTrigger } from '../components/ui';

type Metric = 'cpi' | 'lfpr' | 'lfprF' | 'wpr';

// Wrap a category label onto at most two lines so long state names are never clipped by the axis.
function wrapLabel(s: string, max: number): string[] {
  const words = s.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= 2) return lines;
  const second = lines.slice(1).join(' ');
  return [lines[0], second.length > max ? second.slice(0, max - 1).trimEnd() + '…' : second];
}

// Axis text: #566480 in light, #7C8BA8 in dark (slate-500 / slate-400 are remapped to these).
function StateTick({ x, y, payload }: any) {
  const lines = wrapLabel(String(payload?.value ?? ''), 18);
  return (
    <text x={x} y={y} textAnchor="end" fontSize={11} className="fill-slate-500 dark:fill-slate-400">
      {lines.map((ln, i) => (
        <tspan key={i} x={x - 2} dy={i === 0 ? (lines.length > 1 ? -2 : 4) : 12}>
          {ln}
        </tspan>
      ))}
    </text>
  );
}

function PercentTick({ x, y, payload }: any) {
  return (
    <text x={x} y={y + 12} textAnchor="middle" fontSize={11} className="fill-slate-500 dark:fill-slate-400">
      {`${payload?.value}%`}
    </text>
  );
}

export function StatesPage({ snap, lang }: { snap: any; lang: 'en' | 'hi' }) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [metric, setMetric] = useState<Metric>('cpi');
  const [area, setArea] = useState<'all' | 'rural' | 'urban'>('all');
  const [selected, setSelected] = useState<string>('MH');
  const [query, setQuery] = useState('');

  const areaIdx = area === 'rural' ? 0 : area === 'urban' ? 1 : 2;
  const tableMap: Record<string, any> = {
    cpi: snap.CPI_ST,
    lfpr: snap.LFPR_ST,
    lfprF: snap.LFPRF_ST,
    wpr: snap.WPR_ST,
  };

  const metricLabel: Record<Metric, string> = {
    cpi: L('CPI Inflation', 'CPI महँगाई'),
    lfpr: L('LFPR', 'LFPR'),
    lfprF: L('Female LFPR', 'महिला LFPR'),
    wpr: L('WPR', 'WPR'),
  };

  // Official release periods: CPI state figures follow the CPI release; LFPR/WPR come from the PLFS quarterly bulletin.
  const cpiPeriod = (() => {
    const p = snap.PD?.c;
    if (!p?.y || !p?.m) return snap.SRC?.cpi?.period?.[lang] ?? '';
    return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' }).format(
      new Date(p.y, p.m - 1, 1)
    );
  })();
  const plfsPeriod: string = snap.SRC?.plfsq?.period?.[lang] ?? '';
  const sourceLine =
    metric === 'cpi'
      ? `${L('Source: MoSPI CPI', 'स्रोत: MoSPI CPI')}${cpiPeriod ? `, ${cpiPeriod}` : ''}`
      : `${L('Source: PLFS quarterly bulletin, age 15+', 'स्रोत: PLFS तिमाही बुलेटिन, आयु 15+')}${plfsPeriod ? `, ${plfsPeriod}` : ''}`;

  const rows = useMemo(() => {
    const src = tableMap[metric] || {};
    return snap.STATES.map((st: any) => ({
      code: st.c,
      en: st.en,
      hi: st.hi,
      short: st.s || st.en,
      hiShort: st.hs || st.hi,
      aliases: Array.isArray(st.al) ? st.al.map((a: string) => String(a).toLowerCase()) : [],
      name: lang === 'hi' ? st.hi : st.en,
      label: lang === 'hi' ? st.hs || st.hi : st.s || st.en,
      val: src[st.c]?.[areaIdx] ?? null,
    }))
      .filter((r: any) => r.val !== null)
      .sort((a: any, b: any) => b.val - a.val);
  }, [snap, metric, areaIdx, lang]);

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r: any) =>
        r.code.toLowerCase() === q ||
        r.en.toLowerCase().includes(q) ||
        r.short.toLowerCase().includes(q) ||
        r.hi.includes(q) ||
        r.hiShort.includes(q) ||
        r.aliases.some((a: string) => a.includes(q))
    );
  }, [rows, query]);

  const topBottom = useMemo(() => {
    if (rows.length <= 14) return rows;
    return [...rows.slice(0, 8), ...rows.slice(-6)];
  }, [rows]);

  const selState = snap.STATES.find((s: any) => s.c === selected) || snap.STATES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
            {L('Sub-National Official Data', 'राज्य-स्तरीय आधिकारिक आँकड़े')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {L('States & Union Territories Explorer', 'राज्य एवं केंद्र शासित प्रदेश')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <RadixTabs value={metric} onValueChange={(v) => setMetric(v as Metric)}>
            <RadixTabsList>
              <RadixTabsTrigger value="cpi">{metricLabel.cpi}</RadixTabsTrigger>
              <RadixTabsTrigger value="lfpr">{metricLabel.lfpr}</RadixTabsTrigger>
              <RadixTabsTrigger value="lfprF">{metricLabel.lfprF}</RadixTabsTrigger>
              <RadixTabsTrigger value="wpr">{metricLabel.wpr}</RadixTabsTrigger>
            </RadixTabsList>
          </RadixTabs>
          <RadixTabs value={area} onValueChange={(v) => setArea(v as any)}>
            <RadixTabsList>
              <RadixTabsTrigger value="all">{L('Combined', 'कुल')}</RadixTabsTrigger>
              <RadixTabsTrigger value="rural">{L('Rural', 'ग्रामीण')}</RadixTabsTrigger>
              <RadixTabsTrigger value="urban">{L('Urban', 'शहरी')}</RadixTabsTrigger>
            </RadixTabsList>
          </RadixTabs>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>{L('Highest & Lowest Ranked States/UTs (%)', 'शीर्ष एवं निम्नतम राज्य/UT (%)')}</CardTitle>
            <CardDescription>{L(`${rows.length} States/UTs with official published figures`, `${rows.length} राज्य/UT प्रकाशित आँकड़ों के साथ`)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-96 w-full dark:[&_.recharts-cartesian-grid_line]:stroke-slate-800">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topBottom} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D9E0EC" horizontal={false} />
                  <XAxis type="number" stroke="#7C8BA8" tick={<PercentTick />} />
                  <YAxis type="category" dataKey="label" stroke="#7C8BA8" tick={<StateTick />} width={120} interval={0} />
                  <Tooltip
                    cursor={{ fill: 'rgba(124,139,168,0.12)' }}
                    formatter={(v: any) => [`${Number(v).toFixed(2)}%`, metricLabel[metric]]}
                    labelFormatter={(label: any, payload: any) => payload?.[0]?.payload?.name ?? label}
                    contentStyle={{ background: '#0B1A33', border: '1px solid #23314D', borderRadius: 8, color: '#fff', fontSize: 12 }}
                    labelStyle={{ color: '#fff', fontWeight: 600 }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Bar dataKey="val" radius={[0, 4, 4, 0]} barSize={18}>
                    {topBottom.map((r: any) => (
                      <Cell key={r.code} fill={r.code === selected ? '#FF9933' : '#2F5FC4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{sourceLine}</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>{lang === 'hi' ? selState.hi : selState.en}</CardTitle>
            <CardDescription>{L('Select any state below to see its four indicators', 'चारों संकेतक देखने के लिए नीचे कोई भी राज्य चुनें')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-800">
                {[
                  { k: 'cpi', l: L('CPI Inflation', 'CPI महँगाई'), d: 2 },
                  { k: 'lfpr', l: L('LFPR (15+)', 'LFPR (15+)'), d: 1 },
                  { k: 'lfprF', l: L('Female LFPR', 'महिला LFPR'), d: 1 },
                  { k: 'wpr', l: L('Worker Population Ratio', 'श्रमिक-जनसंख्या अनुपात'), d: 1 },
                ].map((item) => {
                  const v = tableMap[item.k]?.[selState.c]?.[areaIdx];
                  return (
                    <div key={item.k} className="min-w-0 bg-white p-3 dark:bg-slate-900">
                      <div className="num whitespace-nowrap text-xl font-semibold text-gov-blue dark:text-[#8FB0FF]">
                        {v != null ? `${Number(v).toFixed(item.d)}%` : '–'}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.l}</div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {`CPI: ${cpiPeriod || '–'} · PLFS: ${plfsPeriod || '–'}`}
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={L('Search state', 'राज्य खोजें')}
                aria-label={L('Search states and union territories', 'राज्य और केंद्र शासित प्रदेश खोजें')}
                className="min-h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-gov-blue/30 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="min-h-11 shrink-0 rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  {L('Clear', 'हटाएँ')}
                </button>
              )}
            </div>

            <div className="grid max-h-72 grid-cols-2 gap-1.5 overflow-y-auto pr-1 min-[420px]:grid-cols-3">
              {visibleRows.length === 0 && (
                <p className="col-span-full rounded-lg border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {L('No state or UT matches your search.', 'कोई राज्य या UT नहीं मिला।')}
                </p>
              )}
              {visibleRows.map((r: any) => {
                const active = r.code === selected;
                return (
                  <button
                    key={r.code}
                    type="button"
                    aria-pressed={active}
                    title={r.name}
                    onClick={() => setSelected(r.code)}
                    className={`min-w-0 rounded-lg border p-2 text-left transition-colors ${
                      active
                        ? 'border-gov-blue bg-[#E8EEFA] text-gov-blue dark:border-[#8FB0FF] dark:bg-[#182744] dark:text-[#8FB0FF]'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-gov-blue dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-[#8FB0FF]'
                    }`}
                  >
                    <div className="text-xs font-bold">{r.code}</div>
                    <div className="break-words text-xs leading-snug text-slate-500 dark:text-slate-400">{r.label}</div>
                    <div className="num whitespace-nowrap text-xs font-semibold text-slate-600 dark:text-slate-300">{r.val.toFixed(1)}%</div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
