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

export function StatesPage({ snap, lang }: { snap: any; lang: 'en' | 'hi' }) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [metric, setMetric] = useState<'cpi' | 'lfpr' | 'lfprF' | 'wpr'>('cpi');
  const [area, setArea] = useState<'all' | 'rural' | 'urban'>('all');
  const [selected, setSelected] = useState<string>('MH');

  const areaIdx = area === 'rural' ? 0 : area === 'urban' ? 1 : 2;
  const tableMap: Record<string, any> = {
    cpi: snap.CPI_ST,
    lfpr: snap.LFPR_ST,
    lfprF: snap.LFPRF_ST,
    wpr: snap.WPR_ST,
  };

  const rows = useMemo(() => {
    const src = tableMap[metric] || {};
    return snap.STATES.map((st: any) => ({
      code: st.c,
      name: lang === 'hi' ? st.hi : st.en,
      val: src[st.c]?.[areaIdx] ?? null,
    }))
      .filter((r: any) => r.val !== null)
      .sort((a: any, b: any) => b.val - a.val);
  }, [snap, metric, areaIdx, lang]);

  const topBottom = useMemo(() => {
    if (rows.length <= 14) return rows;
    return [...rows.slice(0, 8), ...rows.slice(-6)];
  }, [rows]);

  const selState = snap.STATES.find((s: any) => s.c === selected) || snap.STATES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gov-blue dark:text-blue-400">
            {L('Sub-National Official Data', 'राज्य-स्तरीय आधिकारिक आँकड़े')}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {L('States & Union Territories Explorer', 'राज्य एवं केंद्र शासित प्रदेश')}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <RadixTabs value={metric} onValueChange={(v) => setMetric(v as any)}>
            <RadixTabsList>
              <RadixTabsTrigger value="cpi">{L('CPI Inflation', 'CPI महँगाई')}</RadixTabsTrigger>
              <RadixTabsTrigger value="lfpr">{L('LFPR', 'LFPR')}</RadixTabsTrigger>
              <RadixTabsTrigger value="lfprF">{L('Female LFPR', 'महिला LFPR')}</RadixTabsTrigger>
              <RadixTabsTrigger value="wpr">{L('WPR', 'WPR')}</RadixTabsTrigger>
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
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topBottom} layout="vertical" margin={{ top: 4, right: 24, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" fontSize={11} width={125} />
                  <Tooltip formatter={(v: any) => [`${Number(v).toFixed(2)}%`, metric.toUpperCase()]} />
                  <Bar dataKey="val" radius={[0, 5, 5, 0]} barSize={18}>
                    {topBottom.map((r: any) => (
                      <Cell key={r.code} fill={r.code === selected ? '#FF9933' : '#1C3F94'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>{lang === 'hi' ? selState.hi : selState.en}</CardTitle>
            <CardDescription>{L('Click any state below to compare against India average', 'भारत औसत से तुलना के लिए कोई भी राज्य चुनें')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { k: 'cpi', l: L('CPI Inflation', 'CPI महँगाई'), d: 2 },
                { k: 'lfpr', l: L('LFPR (15+)', 'LFPR (15+)'), d: 1 },
                { k: 'lfprF', l: L('Female LFPR', 'महिला LFPR'), d: 1 },
                { k: 'wpr', l: L('Worker Ratio', 'कार्यकर्ता अनुपात'), d: 1 },
              ].map((item) => {
                const v = tableMap[item.k]?.[selState.c]?.[areaIdx];
                return (
                  <div key={item.k} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                    <div className="text-[11px] font-semibold text-slate-500">{item.l}</div>
                    <div className="num mt-1 text-lg font-extrabold text-gov-blue dark:text-blue-400">
                      {v != null ? `${Number(v).toFixed(item.d)}%` : '–'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid max-h-64 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
              {rows.map((r: any) => (
                <button
                  key={r.code}
                  onClick={() => setSelected(r.code)}
                  className={`rounded-lg border p-2 text-left transition ${
                    r.code === selected
                      ? 'border-gov-blue bg-blue-50 text-gov-navy dark:bg-blue-950/60 dark:text-white'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="text-[11px] font-bold">{r.code}</div>
                  <div className="num text-xs font-semibold text-slate-600 dark:text-slate-300">{r.val.toFixed(1)}%</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
