import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ExternalLink } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Button,
  RadixTabs,
  RadixTabsList,
  RadixTabsTrigger,
  RadixTabsContent,
} from '../components/ui';

// Year Y in the outlook data is financial year Y-(Y+1); show it as "FY" + last two digits of Y+1.
const fyLabel = (y: number) => `FY${String(y + 1).slice(-2)}`;

export function ToolsPage({ snap, lang }: { snap: any; lang: 'en' | 'hi' }) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [spend, setSpend] = useState<Record<string, number>>(snap.EXAMPLE || {});
  const [geo, setGeo] = useState<'urban' | 'rural'>('urban');

  const outlookKeys: string[] = Object.keys(snap.OUTLOOK || {});
  const [olKey, setOlKey] = useState<string>(outlookKeys.includes('gdp') ? 'gdp' : outlookKeys[0] || '');
  const outlook = snap.OUTLOOK?.[olKey];

  const outlookTabLabel = (k: string) => {
    if (k === 'gdp') return 'GDP';
    if (k === 'gva') return 'GVA';
    if (k === 'cpi') return 'CPI';
    if (k === 'ur') return L('Unemployment', 'बेरोज़गारी');
    return k.toUpperCase();
  };

  const personalInf = useMemo(() => {
    let tot = 0, weighted = 0;
    snap.DATA.cpi.div.forEach((d: any) => {
      const amt = Number(spend[d.c] || 0);
      const rate = geo === 'rural' ? d.r : d.u;
      tot += amt;
      weighted += amt * rate;
    });
    return { tot, rate: tot > 0 ? weighted / tot : 0, extra: tot > 0 ? (weighted / 100) : 0 };
  }, [spend, geo, snap]);

  // Snapshot shape: first/last year, actual[] for first..last, years[] with mean/lo80/hi80 forecasts.
  const outlookSeries = useMemo(() => {
    if (!outlook) return [];
    const actual: number[] = outlook.actual || [];
    const first: number = outlook.first;
    const rows: any[] = actual.map((v, i) => ({ fy: fyLabel(first + i), actual: v, central: null, band: null }));
    // Join the forecast to the last actual point so the lines are continuous.
    if (rows.length) {
      const last = rows[rows.length - 1];
      last.central = last.actual;
      last.band = [last.actual, last.actual];
    }
    (outlook.years || []).forEach((y: number, i: number) => {
      rows.push({
        fy: fyLabel(y),
        actual: null,
        central: outlook.mean?.[i] ?? null,
        band: outlook.lo80?.[i] != null && outlook.hi80?.[i] != null ? [outlook.lo80[i], outlook.hi80[i]] : null,
      });
    });
    return rows;
  }, [outlook]);

  const outlookRange =
    outlook?.years?.length > 0
      ? `${fyLabel(outlook.years[0])}–${fyLabel(outlook.years[outlook.years.length - 1])}`
      : '';

  const fmtPct = (v: any) => (v == null || Number.isNaN(Number(v)) ? '–' : `${Number(v).toFixed(2)}%`);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
          {L('Calculators, Forecasts & Provenance', 'कैलकुलेटर, पूर्वानुमान एवं स्रोत')}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {L('Personal Inflation, ARIMA Outlook & Official Sources', 'व्यक्तिगत महँगाई, ARIMA पूर्वानुमान व आधिकारिक स्रोत')}
        </h1>
      </div>

      <RadixTabs defaultValue="prices" className="space-y-4">
        <RadixTabsList>
          <RadixTabsTrigger value="prices">{L('My Prices Calculator', 'मेरी महँगाई कैलकुलेटर')}</RadixTabsTrigger>
          <RadixTabsTrigger value="outlook">{L('ARIMA Outlook (FY27–31)', 'ARIMA पूर्वानुमान (FY27–31)')}</RadixTabsTrigger>
          <RadixTabsTrigger value="sources">{L('Official Sources & API', 'आधिकारिक स्रोत व API')}</RadixTabsTrigger>
        </RadixTabsList>

        <RadixTabsContent value="prices">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle>{L('Personal Household Inflation Calculator', 'व्यक्तिगत घरेलू महँगाई कैलकुलेटर')}</CardTitle>
                  <CardDescription>
                    {L(
                      'All entries stay strictly in your browser; weighted by official MoSPI CPI division rates',
                      'सभी प्रविष्टियाँ केवल आपके ब्राउज़र में रहती हैं; आधिकारिक MoSPI CPI वर्ग दरों से भारित'
                    )}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label={L('Area', 'क्षेत्र')}
                    className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
                  >
                    {(['urban', 'rural'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={geo === g}
                        onClick={() => setGeo(g)}
                        className={`min-h-10 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-gov-blue ${
                          geo === g
                            ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {g === 'urban' ? L('Urban', 'शहरी') : L('Rural', 'ग्रामीण')}
                      </button>
                    ))}
                  </div>
                  <Button variant="ghost" className="min-h-10" onClick={() => setSpend({})}>
                    {L('Clear', 'साफ़ करें')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="min-w-0 p-4">
                  <div className="num whitespace-nowrap text-xl font-semibold text-slate-900 dark:text-white sm:text-2xl">
                    ₹{Math.round(personalInf.tot).toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{L('Your Monthly Spend', 'मासिक खर्च')}</div>
                </div>
                <div className="min-w-0 p-4">
                  <div className="num whitespace-nowrap text-xl font-semibold text-gov-blue dark:text-blue-300 sm:text-2xl">
                    {personalInf.rate.toFixed(2)}%
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{L('Your Personal Inflation', 'आपकी व्यक्तिगत महँगाई')}</div>
                </div>
                <div className="min-w-0 p-4">
                  <div className="num whitespace-nowrap text-xl font-semibold text-slate-900 dark:text-white sm:text-2xl">
                    ₹{Math.round(personalInf.extra).toLocaleString('en-IN')}
                    <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{L('/mo', '/माह')}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{L('Extra Monthly Impact', 'अतिरिक्त मासिक प्रभाव')}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {snap.DATA.cpi.div.map((d: any) => {
                  const name = lang === 'hi' ? d.hi : d.en;
                  return (
                    <label key={d.c} className="block min-w-0 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                      <span className="mb-2 flex items-start justify-between gap-2 text-xs font-semibold">
                        <span className="min-w-0 text-slate-700 dark:text-slate-200">{name}</span>
                        <span className="num shrink-0 whitespace-nowrap text-gov-blue dark:text-blue-300">
                          {(geo === 'rural' ? d.r : d.u).toFixed(2)}%
                        </span>
                      </span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={500}
                        value={spend[d.c] || ''}
                        onChange={(e) => setSpend({ ...spend, [d.c]: Math.max(0, Number(e.target.value) || 0) })}
                        placeholder="₹ 0"
                        aria-label={`${name}: ${L('monthly spend in ₹', 'मासिक खर्च ₹ में')}`}
                        className="num min-h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-gov-blue/30 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-400"
                      />
                    </label>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </RadixTabsContent>

        <RadixTabsContent value="outlook">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle>{L('ARIMA Macro Projections (FY2026-27 to FY2030-31)', 'ARIMA मैक्रो पूर्वानुमान (FY2026-27 से FY2030-31)')}</CardTitle>
                  <p className="mt-0.5 text-xs font-semibold text-accent dark:text-[#FFA347]">
                    {L('Research model · not an official forecast', 'शोध मॉडल · आधिकारिक पूर्वानुमान नहीं')}
                  </p>
                  <CardDescription className="mt-1">
                    {L('Historical annual series + 80% statistical projection band', 'ऐतिहासिक वार्षिक आँकड़े + 80% सांख्यिकीय बैंड')}
                  </CardDescription>
                </div>
                {outlookKeys.length > 0 && (
                  <RadixTabs value={olKey} onValueChange={(v) => setOlKey(v)}>
                    <RadixTabsList>
                      {outlookKeys.map((k) => (
                        <RadixTabsTrigger key={k} value={k}>
                          {outlookTabLabel(k)}
                        </RadixTabsTrigger>
                      ))}
                    </RadixTabsList>
                  </RadixTabs>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {outlook ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'hi' ? outlook.name?.hi : outlook.name?.en}
                    </h4>
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <li className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="inline-block h-0.5 w-4 rounded-full bg-[#2F5FC4]" />
                        {L('Actual', 'वास्तविक')}
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="inline-block h-0.5 w-4 rounded-full bg-[#FF9933]" />
                        {L('Central forecast', 'मध्य पूर्वानुमान')}
                      </li>
                      <li className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="inline-block h-2.5 w-4 rounded-sm bg-[#2F5FC4]/25" />
                        {L('80% band', '80% बैंड')}
                        {outlookRange && <span className="num whitespace-nowrap">({outlookRange})</span>}
                      </li>
                    </ul>
                  </div>
                  <div className="h-72 w-full min-w-0 text-slate-500 dark:text-slate-400">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={outlookSeries} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#D9E0EC" vertical={false} />
                        <XAxis
                          dataKey="fy"
                          stroke="#7C8BA8"
                          tick={{ fill: 'currentColor' }}
                          fontSize={11}
                          interval="preserveStartEnd"
                          minTickGap={8}
                        />
                        <YAxis
                          stroke="#7C8BA8"
                          tick={{ fill: 'currentColor' }}
                          fontSize={11}
                          width={44}
                          tickFormatter={(v) => `${v}%`}
                        />
                        <Tooltip
                          contentStyle={{ background: '#0B1A33', border: '1px solid #23314D', borderRadius: 8, color: '#fff', fontSize: 12 }}
                          labelStyle={{ color: '#fff', fontWeight: 600 }}
                          itemStyle={{ color: '#fff' }}
                          formatter={(v: any, key: any) => {
                            if (key === 'band') {
                              return Array.isArray(v) ? [`${fmtPct(v[0])} – ${fmtPct(v[1])}`, L('80% band', '80% बैंड')] : null;
                            }
                            if (key === 'central') return [fmtPct(v), L('Central forecast', 'मध्य पूर्वानुमान')];
                            return [fmtPct(v), L('Actual', 'वास्तविक')];
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="band"
                          stroke="none"
                          fill="#2F5FC4"
                          fillOpacity={0.18}
                          isAnimationActive={false}
                          connectNulls
                        />
                        <Line
                          type="monotone"
                          dataKey="actual"
                          stroke="#2F5FC4"
                          strokeWidth={2.5}
                          dot={{ r: 2.5, fill: '#2F5FC4', stroke: '#2F5FC4' }}
                          connectNulls={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="central"
                          stroke="#FF9933"
                          strokeWidth={2.5}
                          strokeDasharray="6 4"
                          dot={false}
                          connectNulls={false}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                  {(outlook.note?.en || outlook.note?.hi) && (
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {lang === 'hi' ? outlook.note?.hi : outlook.note?.en}
                    </p>
                  )}
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {L('No projection data available.', 'पूर्वानुमान आँकड़े उपलब्ध नहीं हैं।')}
                </div>
              )}
            </CardContent>
          </Card>
        </RadixTabsContent>

        <RadixTabsContent value="sources">
          <Card>
            <CardHeader>
              <CardTitle>{L('Official MoSPI & DPIIT Releases', 'आधिकारिक MoSPI व DPIIT रिलीज़')}</CardTitle>
              <CardDescription>
                {L(
                  'Direct links to source releases and the live API status monitor (/fetch.html)',
                  'स्रोत रिलीज़ के सीधे लिंक और लाइव API स्थिति पृष्ठ (/fetch.html)'
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(snap.SRC).map(([k, s]: [string, any]) => (
                <div key={k} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{lang === 'hi' ? s.name.hi : s.name.en}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {s.period && <>{lang === 'hi' ? s.period.hi : s.period.en} · </>}
                      {lang === 'hi' ? s.status.hi : s.status.en} · {L('Released', 'जारी')}{' '}
                      <span className="num whitespace-nowrap font-normal">{s.rel}</span>
                    </div>
                  </div>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold text-gov-blue hover:underline dark:text-blue-300"
                  >
                    {L('Official release', 'आधिकारिक रिलीज़')} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-slate-100 p-3.5 dark:bg-slate-800">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{L('Live API status monitor', 'लाइव API स्थिति पृष्ठ')}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {L('Shows which figures are live and which come from the snapshot', 'कौन-से आँकड़े लाइव हैं और कौन-से स्नैपशॉट से')}
                  </div>
                </div>
                <a
                  href="/fetch.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 text-sm font-semibold text-gov-blue hover:underline dark:text-blue-300"
                >
                  {L('Open status page', 'स्थिति पृष्ठ खोलें')} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>
            </CardContent>
          </Card>
        </RadixTabsContent>
      </RadixTabs>
    </div>
  );
}
