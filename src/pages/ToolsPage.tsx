import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
  Badge,
  Button,
  RadixTabs,
  RadixTabsList,
  RadixTabsTrigger,
  RadixTabsContent,
} from '../components/ui';

export function ToolsPage({ snap, lang }: { snap: any; lang: 'en' | 'hi' }) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [spend, setSpend] = useState<Record<string, number>>(snap.EXAMPLE || {});
  const [geo, setGeo] = useState<'urban' | 'rural'>('urban');
  const [olKey, setOlKey] = useState<'gdp' | 'cpi' | 'iip'>('gdp');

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

  const outlookSeries = useMemo(() => {
    const obj = snap.OUTLOOK?.[olKey];
    if (!obj) return [];
    const hist = (obj.hist || []).map((h: any) => ({ fy: h[0], actual: h[1], central: null, low: null, high: null }));
    const fc = (obj.fc || []).map((f: any) => ({ fy: f[0], actual: null, central: f[1], low: f[2], high: f[3] }));
    return [...hist, ...fc];
  }, [snap, olKey]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-gov-blue dark:text-blue-400">
          {L('Calculators, Forecasts & Provenance', 'कैलकुलेटर, पूर्वानुमान एवं स्रोत')}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {L('Personal Inflation, ARIMA Outlook & Official Sources', 'व्यक्तिगत महँगाई, ARIMA पूर्वानुमान व आधिकारिक स्रोत')}
        </h1>
      </div>

      <RadixTabs defaultValue="prices" className="space-y-4">
        <RadixTabsList>
          <RadixTabsTrigger value="prices">{L('My Prices Calculator', 'मेरी महँगाई कैलकुलेटर')}</RadixTabsTrigger>
          <RadixTabsTrigger value="outlook">{L('ARIMA Outlook (FY27–31)', 'ARIMA पूर्वानुमान')}</RadixTabsTrigger>
          <RadixTabsTrigger value="sources">{L('Official Sources & API', 'आधिकारिक स्रोत व API')}</RadixTabsTrigger>
        </RadixTabsList>

        <RadixTabsContent value="prices">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>{L('Personal Household Inflation Calculator', 'व्यक्तिगत घरेलू महँगाई कैलकुलेटर')}</CardTitle>
                  <CardDescription>{L('All entries stay strictly in your browser; weighted by official MoSPI CPI division rates', 'सभी प्रविष्टियाँ केवल आपके ब्राउज़र में रहती हैं')}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant={geo === 'urban' ? 'primary' : 'secondary'} onClick={() => setGeo('urban')}>
                    {L('Urban', 'शहरी')}
                  </Button>
                  <Button size="sm" variant={geo === 'rural' ? 'primary' : 'secondary'} onClick={() => setGeo('rural')}>
                    {L('Rural', 'ग्रामीण')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setSpend({})}>
                    {L('Clear', 'साफ़ करें')}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950/30">
                  <div className="text-xs font-semibold text-slate-500">{L('Your Monthly Spend', 'मासिक खर्च')}</div>
                  <div className="num mt-1 text-2xl font-extrabold text-gov-navy dark:text-white">
                    ₹{Math.round(personalInf.tot).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
                  <div className="text-xs font-semibold text-slate-500">{L('Your Personal Inflation', 'आपकी व्यक्तिगत महँगाई')}</div>
                  <div className="num mt-1 text-2xl font-extrabold text-amber-700 dark:text-amber-300">
                    {personalInf.rate.toFixed(2)}%
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
                  <div className="text-xs font-semibold text-slate-500">{L('Extra Monthly Impact', 'अतिरिक्त मासिक प्रभाव')}</div>
                  <div className="num mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                    ₹{Math.round(personalInf.extra).toLocaleString('en-IN')}/mo
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {snap.DATA.cpi.div.map((d: any) => (
                  <div key={d.c} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span className="truncate pr-2">{lang === 'hi' ? d.hi : d.en}</span>
                      <span className="num text-gov-blue dark:text-blue-400">{(geo === 'rural' ? d.r : d.u).toFixed(2)}%</span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={spend[d.c] || ''}
                      onChange={(e) => setSpend({ ...spend, [d.c]: Math.max(0, Number(e.target.value) || 0) })}
                      placeholder="₹ 0"
                      className="num w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </RadixTabsContent>

        <RadixTabsContent value="outlook">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>{L('ARIMA Macro Projections (FY2026-27 to FY2030-31)', 'ARIMA मैक्रो पूर्वानुमान (FY27–FY31)')}</CardTitle>
                    <Badge variant="accent">Model · Not Official</Badge>
                  </div>
                  <CardDescription>{L('Historical annual series + 80% statistical projection band', 'ऐतिहासिक वार्षिक आँकड़े + 80% सांख्यिकीय बैंड')}</CardDescription>
                </div>
                <RadixTabs value={olKey} onValueChange={(v) => setOlKey(v as any)}>
                  <RadixTabsList>
                    <RadixTabsTrigger value="gdp">GDP</RadixTabsTrigger>
                    <RadixTabsTrigger value="cpi">CPI</RadixTabsTrigger>
                    <RadixTabsTrigger value="iip">IIP</RadixTabsTrigger>
                  </RadixTabsList>
                </RadixTabs>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={outlookSeries} margin={{ top: 10, right: 20, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="fy" fontSize={11} />
                    <YAxis fontSize={11} tickFormatter={(v) => `${v}%`} />
                    <Tooltip />
                    <Area type="monotone" dataKey="high" stroke="none" fill="#93C5FD" fillOpacity={0.28} />
                    <Area type="monotone" dataKey="central" stroke="#FF9933" strokeWidth={2.5} fill="none" />
                    <Area type="monotone" dataKey="actual" stroke="#1C3F94" strokeWidth={2.5} fill="#1C3F94" fillOpacity={0.12} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </RadixTabsContent>

        <RadixTabsContent value="sources">
          <Card>
            <CardHeader>
              <CardTitle>{L('Official MoSPI & DPIIT Releases', 'आधिकारिक MoSPI व DPIIT रिलीज़')}</CardTitle>
              <CardDescription>{L('Direct links to source releases and the live API status monitor (/fetch.html)', 'स्रोत रिलीज़ और लाइव API स्थिति पृष्ठ')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(snap.SRC).map(([k, s]: [string, any]) => (
                <div key={k} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{lang === 'hi' ? s.name.hi : s.name.en}</div>
                    <div className="text-xs text-slate-500">
                      {lang === 'hi' ? s.status.hi : s.status.en} · {L('Released', 'जारी')} {s.rel}
                    </div>
                  </div>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gov-blue hover:underline dark:text-blue-400"
                  >
                    {L('Official release', 'आधिकारिक रिलीज़')} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </CardContent>
          </Card>
        </RadixTabsContent>
      </RadixTabs>
    </div>
  );
}
