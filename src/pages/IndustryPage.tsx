import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  ReferenceLine,
  Text,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, RadixTabs, RadixTabsList, RadixTabsTrigger } from '../components/ui';

// Chart tokens (AGENTS.md "Design language"): brand-blue series, semantic red only for contraction,
// muted axis text that switches with the theme, flat navy tooltip.
const SERIES = '#2F5FC4';
const CONTRACTION = '#DC4A3D';
const AXIS_LINE = '#7C8BA8';
// Recharts drops className from an object `tick`, so a small tick element carries the theme-aware fill
// (muted #566480 light / #9AA9C2 dark) and keeps recharts' wrapping via `width`.
function AxisTick(props: any) {
  const { payload, tickFormatter, index, fill, className, ...rest } = props;
  const value = tickFormatter ? tickFormatter(payload?.value, index) : payload?.value;
  return (
    <Text {...rest} className="fill-slate-500 dark:fill-slate-400">
      {value}
    </Text>
  );
}
const TICK = <AxisTick />;
const TOOLTIP_STYLE = { background: '#0B1A33', border: '1px solid #23314D', borderRadius: 8, color: '#fff', fontSize: 12 };
const TOOLTIP_TEXT = { color: '#fff' };

// Phones get narrower category axes so the bars keep a usable width at 360px.
function useIsNarrow() {
  const query = '(max-width: 639px)';
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setNarrow(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return narrow;
}

export function IndustryPage({ snap, lang }: { snap: any; lang: 'en' | 'hi' }) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [view, setView] = useState<'gva' | 'iip' | 'wpi'>('gva');
  const narrow = useIsNarrow();

  const gvaData = snap.INDUSTRY.gva.map((r: any) => {
    const full = lang === 'hi' ? r.hi : r.en;
    const short = (lang === 'hi' ? r.hs : r.s) || full;
    return {
      key: r.id ?? r.en,
      // Phones show the official short sector name on the axis; the tooltip always shows the full name.
      name: narrow ? short : full,
      full,
      growth: r.g[0],
      level: r.l[1],
    };
  });

  const iipData = [...snap.INDUSTRY.iip]
    .sort((a: any, b: any) => b.g - a.g)
    .map((r: any) => ({
      key: r.id ?? r.en,
      name: lang === 'hi' ? r.hi : r.en,
      full: lang === 'hi' ? r.hi : r.en,
      growth: r.g,
      idx: r.i[1],
    }));

  const wpiData = snap.DATA.wpi.groups.map((g: any) => ({
    key: g.en,
    name: lang === 'hi' ? g.hi : g.en,
    full: lang === 'hi' ? g.hi : g.en,
    growth: g.v,
  }));

  // Release periods. GVA and the 23 IIP groups come from the embedded snapshot, so they use its source periods;
  // WPI groups are refreshed live, so they follow the live WPI period.
  const gvaPeriod: string = snap.SRC?.gdp?.period?.[lang] ?? L('Q1 FY2026-27', 'Q1 FY2026-27');
  const iipPeriod: string = snap.SRC?.iip?.period?.[lang] ?? '';
  const wpiPeriod = (() => {
    const p = snap.PD?.w;
    if (!p?.y || !p?.m) return snap.SRC?.wpi?.period?.[lang] ?? '';
    return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long', year: 'numeric' }).format(
      new Date(p.y, p.m - 1, 1)
    );
  })();

  const pct = (v: any, d = 1) => `${Number(v).toFixed(d)}%`;
  const fullLabel = (label: any, payload: any) => payload?.[0]?.payload?.full ?? label;
  const growthLabel = L('YoY growth', 'वार्षिक वृद्धि');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
            {L('Sectoral Output & Wholesale Prices', 'क्षेत्रीय उत्पादन एवं थोक मूल्य')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {L('Industry GVA, IIP (23 NIC Groups) & WPI', 'उद्योग GVA, IIP (23 NIC समूह) एवं WPI')}
          </h1>
        </div>
        <RadixTabs value={view} onValueChange={(v) => setView(v as any)}>
          <RadixTabsList>
            <RadixTabsTrigger value="gva">{L('GDP / GVA (8 Industries)', 'GDP / GVA (8 उद्योग)')}</RadixTabsTrigger>
            <RadixTabsTrigger value="iip">{L('IIP (23 NIC Groups)', 'IIP (23 NIC समूह)')}</RadixTabsTrigger>
            <RadixTabsTrigger value="wpi">{L('WPI Wholesale Groups', 'WPI थोक समूह')}</RadixTabsTrigger>
          </RadixTabsList>
        </RadixTabs>
      </div>

      {view === 'gva' && (
        <Card>
          <CardHeader>
            <CardTitle>{L('Quarterly Real GVA Growth by Industry (YoY %)', 'उद्योग-वार तिमाही वास्तविक GVA वृद्धि (वार्षिक %)')}</CardTitle>
            <CardDescription>
              {L('Official MoSPI National Accounts Statistics', 'आधिकारिक MoSPI राष्ट्रीय लेखा आँकड़े')}
              {gvaPeriod ? `, ${gvaPeriod}` : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full text-slate-200 dark:text-slate-800" style={{ height: narrow ? 320 : 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gvaData} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" horizontal={false} />
                  <XAxis type="number" stroke={AXIS_LINE} tick={TICK} fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke={AXIS_LINE}
                    tick={TICK}
                    fontSize={narrow ? 10.5 : 11}
                    width={narrow ? 112 : 180}
                    interval={0}
                  />
                  <ReferenceLine x={0} stroke={AXIS_LINE} />
                  <Tooltip
                    cursor={{ fill: 'currentColor', fillOpacity: 0.5 }}
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_TEXT}
                    itemStyle={TOOLTIP_TEXT}
                    labelFormatter={fullLabel}
                    formatter={(v: any) => [pct(v), growthLabel]}
                  />
                  <Bar dataKey="growth" barSize={20}>
                    {gvaData.map((r: any) => (
                      <Cell key={r.key} fill={r.growth >= 0 ? SERIES : CONTRACTION} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {view === 'iip' && (
        <Card>
          <CardHeader>
            <CardTitle>{L('IIP Manufacturing — 23 NIC Industry Groups (YoY %)', 'IIP विनिर्माण — 23 NIC उद्योग समूह (वार्षिक %)')}</CardTitle>
            <CardDescription>
              {L('Manufacturing total', 'कुल विनिर्माण')}:{' '}
              <span className="num whitespace-nowrap text-slate-700 dark:text-slate-200">
                {L(`${Number(snap.INDUSTRY.iipTotal.g).toFixed(1)}% YoY`, `${Number(snap.INDUSTRY.iipTotal.g).toFixed(1)}% वार्षिक`)}
              </span>
              {iipPeriod ? `, ${iipPeriod}` : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full text-slate-200 dark:text-slate-800" style={{ height: narrow ? 800 : 560 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={iipData} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" horizontal={false} />
                  <XAxis type="number" stroke={AXIS_LINE} tick={TICK} fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke={AXIS_LINE}
                    tick={TICK}
                    fontSize={narrow ? 10 : 10.5}
                    width={narrow ? 124 : 190}
                    interval={0}
                  />
                  <ReferenceLine x={0} stroke={AXIS_LINE} />
                  <Tooltip
                    cursor={{ fill: 'currentColor', fillOpacity: 0.5 }}
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_TEXT}
                    itemStyle={TOOLTIP_TEXT}
                    labelFormatter={fullLabel}
                    formatter={(v: any) => [pct(v), L('IIP, YoY', 'IIP, वार्षिक')]}
                  />
                  <Bar dataKey="growth" barSize={14}>
                    {iipData.map((r: any) => (
                      <Cell key={r.key} fill={r.growth >= 0 ? SERIES : CONTRACTION} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {view === 'wpi' && (
        <Card>
          <CardHeader>
            <CardTitle>{L('Wholesale Price Index (WPI) Major Groups (YoY %)', 'थोक मूल्य सूचकांक (WPI) प्रमुख समूह (वार्षिक %)')}</CardTitle>
            <CardDescription>
              {L('All commodities headline', 'सभी वस्तुएँ (मुख्य)')}:{' '}
              <span className="num whitespace-nowrap text-slate-700 dark:text-slate-200">
                {pct(snap.DATA.wpi.headline[0], 2)}
              </span>{' '}
              <span className="whitespace-nowrap">
                ({L('Index', 'सूचकांक')} <span className="num">{snap.DATA.wpi.index}</span>)
              </span>
              {wpiPeriod ? `, ${wpiPeriod}` : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full text-slate-200 dark:text-slate-800">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wpiData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke={AXIS_LINE}
                    tick={<AxisTick width={narrow ? 84 : 140} />}
                    fontSize={11}
                    interval={0}
                    height={44}
                  />
                  <YAxis stroke={AXIS_LINE} tick={TICK} fontSize={11} width={44} tickFormatter={(v) => `${v}%`} />
                  <ReferenceLine y={0} stroke={AXIS_LINE} />
                  <Tooltip
                    cursor={{ fill: 'currentColor', fillOpacity: 0.5 }}
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_TEXT}
                    itemStyle={TOOLTIP_TEXT}
                    labelFormatter={fullLabel}
                    formatter={(v: any) => [pct(v, 2), L('WPI, YoY', 'WPI, वार्षिक')]}
                  />
                  <Bar dataKey="growth" fill={SERIES} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
