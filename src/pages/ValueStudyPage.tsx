import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell,
} from 'recharts';
import { Download, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Badge,
  Button,
  RadixSlider,
  RadixTabs,
  RadixTabsList,
  RadixTabsTrigger,
} from '../components/ui';
import { VALUE_STUDY } from '../data/valueStudy';

// Chart tokens (AGENTS.md): brand-blue series, one saffron highlight, dashed light gridlines, muted axis text.
const GRID = '#D9E0EC';
const AXIS = '#7C8BA8';
const TOOLTIP_STYLE = { background: '#0B1A33', border: '1px solid #23314D', borderRadius: 8, color: '#fff', fontSize: 12 };
const TOOLTIP_ITEM = { color: '#fff' };
const BAR_CURSOR = { fill: 'rgba(124,139,168,0.15)' };

// A figure whose number never splits; the smaller unit may drop beneath it as a whole on narrow tiles.
function Figure({ value, unit, className = '' }: { value: string; unit?: string; className?: string }) {
  return (
    <div className={`num flex flex-wrap items-baseline gap-x-1 font-semibold ${className}`}>
      <span className="whitespace-nowrap">{value}</span>
      {unit ? <span className="whitespace-nowrap text-xs font-semibold text-slate-500 dark:text-slate-400">{unit}</span> : null}
    </div>
  );
}

const NBSP = ' ';
const SELECTED_ROW = 'bg-[#E8EEFA] dark:bg-[#182744]';
const TH = 'text-slate-500 dark:text-slate-400';
const GOOD_TEXT = 'text-gov-emerald dark:text-[#4CC38A]';
const BAD_TEXT = 'text-[#B42318] dark:text-[#FF8A7A]';

export function ValueStudyPage({
  lang,
  initialSector,
}: {
  lang: 'en' | 'hi';
  initialSector: string;
}) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const M = VALUE_STUDY.meta;
  const CR = L('Cr', 'करोड़');
  const CR_YR = L('Cr/yr', 'करोड़/वर्ष');

  const [secId, setSecId] = useState<string>(initialSector || 'bank');
  const [goalIdx, setGoalIdx] = useState<number>(0);
  const [entIdx, setEntIdx] = useState<number>(0);

  const sec = useMemo(
    () => VALUE_STUDY.sectors.find((s: any) => s.id === secId) || VALUE_STUDY.sectors[3],
    [secId]
  );

  const [kVals, setKVals] = useState<number[]>(sec.kb);

  const handleSectorChange = (newId: string) => {
    const found = VALUE_STUDY.sectors.find((s: any) => s.id === newId) || VALUE_STUDY.sectors[3];
    setSecId(newId);
    setGoalIdx(0);
    setEntIdx(0);
    setKVals([...found.kb]);
  };

  const goal = sec.goals[Math.min(goalIdx, sec.goals.length - 1)];
  const ent = goal.ents[Math.min(entIdx, goal.ents.length - 1)];
  const signed = (v: number, digits?: number) => `${v >= 0 ? '+' : ''}${digits === undefined ? v : v.toFixed(digits)}`;
  const tickerLabel = (c: string) => c.replace(/_/g, ' ');

  // 5-Stage Progression Data: M1 baseline in brand blue, failed intermediate stages in a light brand shade, the winning M2 in saffron.
  const stageData = [
    { stage: L('M1 Baseline OLS', 'M1 आधार OLS'), rmse: goal.st[0], fill: '#2F5FC4' },
    { stage: L('Raw Macro OLS', 'कच्चा मैक्रो OLS'), rmse: goal.st[1], fill: '#8FA6D6' },
    { stage: L('All-Macro OLS', 'सर्व-मैक्रो OLS'), rmse: goal.st[2], fill: '#8FA6D6' },
    { stage: L('Full Ridge', 'पूर्ण रिज'), rmse: goal.st[3], fill: '#8FA6D6' },
    { stage: L('FWL Partial Ridge (M2)', 'FWL पार्शियल रिज (M2)'), rmse: goal.st[4], fill: '#FF9933' },
  ];

  // 12-Quarter Rolling Holdout Data
  const holdoutData = ent.q.map((qtr: string, i: number) => ({
    qtr: qtr.replace('FY20', ''),
    Actual: ent.a[i],
    'M1 Corporate': ent.p1[i],
    'M2 FWL Ridge': ent.p2[i],
  }));

  // Live CFO Simulator Calculation
  const sim = useMemo(() => {
    const [k1, k2, k3] = kVals;
    let totYr = 0;
    const rows = sec.val.map((r: any) => {
      const c1 = 4 * r.l1a * k1;
      const c2 = sec.isBank ? r.l1b * k2 : 4 * r.l1b * k2;
      const c3 = 4 * r.l1c * k3;
      const yr = c1 + c2 + c3;
      totYr += yr;
      return { ...r, c1, c2, c3, yr, y3: yr * 3 };
    });
    return { totYr, tot3Yr: totYr * 3, rows };
  }, [sec, kVals]);

  const channelChartData = useMemo(() => {
    const sum1 = sim.rows.reduce((a: number, r: any) => a + r.c1, 0);
    const sum2 = sim.rows.reduce((a: number, r: any) => a + r.c2, 0);
    const sum3 = sim.rows.reduce((a: number, r: any) => a + r.c3, 0);
    return [
      { channel: sec.ch[0], value: Number(sum1.toFixed(2)) },
      { channel: sec.ch[1], value: Number(sum2.toFixed(2)) },
      { channel: sec.ch[2], value: Number(sum3.toFixed(2)) },
    ];
  }, [sec, sim]);

  const downloadAuditCsv = () => {
    const lines = ['Sector,Entity,Ch1_Annual_Cr,Ch2_Annual_Cr,Ch3_Annual_Cr,Total_Annual_Cr,Total_3Yr_Cr'];
    VALUE_STUDY.sectors.forEach((sc: any) => {
      sc.val.forEach((r: any) => {
        lines.push([sc.en, `"${r.n}"`, r.c1, r.c2, r.c3, r.yr, r.y3].join(','));
      });
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'anksetu-mospi-4sector-value-study-audit.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
            {L('Value Study', 'मूल्य अध्ययन')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {L('MoSPI Official Statistics Value Assessment Studio', 'MoSPI आधिकारिक आँकड़ा व्यावसायिक मूल्य स्टूडियो')}
          </h1>
          <p className="mt-1 text-xs font-semibold text-accent dark:text-[#FFA347]">
            {L('Research model', 'शोध मॉडल')}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              {' · '}
              {L(
                'Asian Business School · Zero Grant Cost in CBA · 2014–2026 Full Parity',
                'एशियन बिज़नेस स्कूल · CBA में शून्य अनुदान लागत · 2014–2026 पूर्ण समता'
              )}
            </span>
          </p>
          <p className="mt-2 max-w-3xl text-sm text-slate-500 dark:text-slate-400">
            {L(
              'Interactive 4-sector, 20-company econometric workbench comparing Corporate-Only OLS (M1) against Explicit 2-Step FWL Partial Ridge augmented with official MoSPI & RBI statistics (M2).',
              '4 क्षेत्रों व 20 सूचीबद्ध कंपनियों में केवल-कॉर्पोरेट मॉडल (M1) बनाम MoSPI/RBI FWL पार्शियल रिज मॉडल (M2) का इंटरैक्टिव विश्लेषण।'
            )}
          </p>
        </div>
        <Button variant="secondary" size="sm" className="min-h-10" onClick={downloadAuditCsv}>
          <Download className="h-4 w-4" />
          {L('Export 20-Company Audit CSV', 'ऑडिट CSV डाउनलोड करें')}
        </Button>
      </div>

      {/* 4-Sector Executive KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Card className="p-3 sm:p-4">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{L('4-Sector Potential Value', '4-क्षेत्र संभावित मूल्य')}</div>
          <Figure
            value={`₹${M.detYr.toFixed(2)}`}
            unit={CR_YR}
            className="mt-1 text-lg text-gov-blue dark:text-blue-300 sm:text-2xl"
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {L(`3-Yr Holdout: ₹${M.det3Yr.toFixed(2)}${NBSP}Cr`, `3 वर्ष: ₹${M.det3Yr.toFixed(2)}${NBSP}करोड़`)}
          </div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{L('Monte Carlo 90% Band', 'मोंटे कार्लो 90% बैंड')}</div>
          <Figure
            value={`₹${M.p5Yr.toFixed(0)}–${M.p95Yr.toFixed(0)}`}
            unit={CR}
            className="mt-1 text-lg text-slate-900 dark:text-white sm:text-2xl"
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{L('5,000 triangular draws · Seed 2026', '5,000 ड्रॉ · बीज 2026')}</div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{L('Clark–West Proof', 'क्लार्क-वेस्ट प्रमाण')}</div>
          <Figure value={`${M.sig} / ${M.models}`} className={`mt-1 text-lg sm:text-2xl ${GOOD_TEXT}`} />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{L('Models significant (p < 0.05)', 'मॉडल सार्थक (p < 0.05)')}</div>
        </Card>
        <Card className="p-3 sm:p-4">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{L('Layer 1 Error Reduction', 'स्तर 1 त्रुटि कमी')}</div>
          <Figure
            value={`₹${M.l1Yr.toLocaleString('en-IN')}`}
            unit={CR_YR}
            className="mt-1 text-lg text-slate-900 dark:text-white sm:text-2xl"
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {L(`+ ₹${M.l1Gnpa.toLocaleString('en-IN')}${NBSP}Cr GNPA Vol`, `+ ₹${M.l1Gnpa.toLocaleString('en-IN')}${NBSP}करोड़ GNPA मात्रा`)}
          </div>
        </Card>
      </div>

      {/* Sector Selector (Radix UI Tabs) + Master Scorecard */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle>{L('Select Sector to Inspect', 'निरीक्षण के लिए क्षेत्र चुनें')}</CardTitle>
              <CardDescription>{L('All 4 sectors standardized on 2014–2026 timelines with 15-feature parity', 'सभी 4 क्षेत्र 2014–2026 समयावधि पर मानकीकृत')}</CardDescription>
            </div>
            <RadixTabs value={secId} onValueChange={handleSectorChange}>
              <RadixTabsList>
                {VALUE_STUDY.sectors.map((s: any) => (
                  <RadixTabsTrigger key={s.id} value={s.id}>
                    {lang === 'hi' ? s.hi : s.en}{' '}
                    <span className="num whitespace-nowrap">(₹{s.detYr.toFixed(1)}{NBSP}{CR})</span>
                  </RadixTabsTrigger>
                ))}
              </RadixTabsList>
            </RadixTabs>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className={`border-b border-slate-200 bg-slate-50 text-xs font-bold dark:border-slate-800 dark:bg-slate-800/60 ${TH}`}>
                  <th className="px-3 py-2.5 text-left">{L('Sector (2014–2026)', 'क्षेत्र (2014–2026)')}</th>
                  <th className="px-3 py-2.5 text-right">{L('Panel Rows', 'पंक्तियाँ')}</th>
                  <th className="px-3 py-2.5 text-right">{L('Layer 1 Cut/yr', 'स्तर 1 कमी/वर्ष')}</th>
                  <th className="px-3 py-2.5 text-right">{L('Layer 2 /yr', 'स्तर 2 /वर्ष')}</th>
                  <th className="px-3 py-2.5 text-right">{L('3-Yr Holdout', '3-वर्षीय मूल्य')}</th>
                  <th className="px-3 py-2.5 text-right">{L('MC P5–P95 (/yr)', 'MC P5–P95 (/वर्ष)')}</th>
                </tr>
              </thead>
              <tbody>
                {VALUE_STUDY.sectors.map((s: any) => (
                  <tr
                    key={s.id}
                    onClick={() => handleSectorChange(s.id)}
                    className={`cursor-pointer border-b border-slate-200 transition-colors dark:border-slate-800 ${
                      s.id === secId ? SELECTED_ROW : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">{lang === 'hi' ? s.hi : s.en}</td>
                    <td className="num px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">{s.rows}</td>
                    <td className="num whitespace-nowrap px-3 py-2.5 text-right">₹{s.l1Yr.toLocaleString('en-IN')}{NBSP}{CR}</td>
                    <td className="num whitespace-nowrap px-3 py-2.5 text-right font-bold text-gov-blue dark:text-blue-300">₹{s.detYr.toFixed(2)}{NBSP}{CR}</td>
                    <td className="num whitespace-nowrap px-3 py-2.5 text-right">₹{s.det3Yr.toFixed(2)}{NBSP}{CR}</td>
                    <td className="num whitespace-nowrap px-3 py-2.5 text-right text-slate-500 dark:text-slate-400">
                      ₹{s.p5.toFixed(1)}–₹{s.p95.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Econometric Lab: Goal Selector + 5-Stage BarChart + VIF/Clark-West */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <CardTitle>{L(`5-Stage Econometric Progression — ${sec.en}`, `5-चरणीय अर्थमितीय प्रगति — ${sec.hi}`)}</CardTitle>
                <CardDescription>{L('Why naive macro OLS and Full Ridge fail, and why Explicit 2-Step FWL Partial Ridge wins', 'साधारण मैक्रो OLS व पूर्ण रिज क्यों विफल होते हैं, और FWL पार्शियल रिज क्यों श्रेष्ठ है')}</CardDescription>
              </div>
              <Badge variant={goal.cwp < 0.05 ? 'good' : 'outline'}>
                {goal.cwp < 0.05 ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                <span className="num">
                  CW t = {signed(goal.cwt, 2)} · p = {goal.cwp < 0.0001 ? '<0.0001' : goal.cwp.toFixed(4)}
                </span>
              </Badge>
            </div>
            <div className="pt-2">
              <RadixTabs value={String(goalIdx)} onValueChange={(v) => { setGoalIdx(Number(v)); setEntIdx(0); }}>
                <RadixTabsList>
                  {sec.goals.map((g: any, i: number) => (
                    <RadixTabsTrigger key={g.id} value={String(i)}>
                      {g.lbl} <span className="num whitespace-nowrap">({signed(g.rg, 2)}%)</span>
                    </RadixTabsTrigger>
                  ))}
                </RadixTabsList>
              </RadixTabs>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Stat strip: figures separated by 1px rules */}
            <div className="grid grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 sm:grid-cols-4">
              <div className="min-w-0 p-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">{L('RMSE Gain', 'RMSE सुधार')}</div>
                <div className={`num text-base font-semibold sm:text-lg ${goal.rg >= 0 ? GOOD_TEXT : BAD_TEXT}`}>{signed(goal.rg, 2)}%</div>
              </div>
              <div className="min-w-0 border-l border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">{L('MAE Gain', 'MAE सुधार')}</div>
                <div className="num text-base font-semibold text-gov-blue dark:text-blue-300 sm:text-lg">{signed(goal.mg, 2)}%</div>
              </div>
              <div className="min-w-0 border-t border-slate-200 p-3 dark:border-slate-800 sm:border-l sm:border-t-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">{L('Holdout R²', 'होल्डआउट R²')}</div>
                <div className="num text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
                  <span className="whitespace-nowrap">{goal.r21.toFixed(1)}%</span> → <span className="whitespace-nowrap">{goal.r22.toFixed(1)}%</span>
                </div>
              </div>
              <div className="min-w-0 border-l border-t border-slate-200 p-3 dark:border-slate-800 sm:border-t-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">{L('Firm RMSE Wins', 'कंपनी RMSE जीत')}</div>
                <div className="num text-base font-semibold text-slate-900 dark:text-white sm:text-lg">{goal.wr} / 5</div>
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData} layout="vertical" margin={{ top: 4, right: 20, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                  <XAxis type="number" stroke={AXIS} tick={{ fill: AXIS }} fontSize={11} />
                  <YAxis type="category" dataKey="stage" stroke={AXIS} tick={{ fill: AXIS }} fontSize={11} width={132} />
                  <Tooltip
                    cursor={BAR_CURSOR}
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM}
                    formatter={(v: any) => [Number(v).toFixed(4), `RMSE (${goal.u})`]}
                  />
                  <Bar dataKey="rmse" radius={[0, 4, 4, 0]} barSize={22}>
                    {stageData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>{L('3-Tier VIF Multicollinearity Audit', '3-स्तरीय VIF बहु-सहरेखता ऑडिट')}</CardTitle>
            <CardDescription>{L(`Optimal Partial Ridge Penalty λ = ${goal.lam} applied strictly to orthogonalized Z̃₂`, `इष्टतम पार्शियल रिज λ = ${goal.lam}, केवल ऑर्थोगोनलाइज़्ड Z̃₂ पर लागू`)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className={`border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 ${TH}`}>
                    <th className="px-2.5 py-2 text-left">{L('MoSPI / RBI Predictor (Z₂)', 'MoSPI / RBI सूचक (Z₂)')}</th>
                    <th className="px-2 py-2 text-right">{L('Raw', 'कच्चा')}</th>
                    <th className="px-2 py-2 text-right">{L('Joint', 'संयुक्त')}</th>
                    <th className="px-2 py-2 text-right">{L('Post-FWL', 'FWL के बाद')}</th>
                  </tr>
                </thead>
                <tbody>
                  {goal.z2.map((z: string, i: number) => (
                    <tr key={z} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="break-all px-2.5 py-2 font-medium text-slate-700 dark:text-slate-300">{z}</td>
                      <td className="num px-2 py-2 text-right text-slate-500 dark:text-slate-400">{goal.vr[i].toFixed(2)}</td>
                      <td className="num px-2 py-2 text-right text-slate-500 dark:text-slate-400">{goal.vj[i].toFixed(2)}</td>
                      <td className={`num px-2 py-2 text-right font-bold ${GOOD_TEXT}`}>{goal.vo[i].toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
              <b>MAPE:</b> <span className="num whitespace-nowrap">{goal.m1mp}% → {goal.m2mp}%</span> · <b>WAPE:</b>{' '}
              <span className="num whitespace-nowrap">{goal.m1wp}% → {goal.m2wp}%</span> · <b className="whitespace-nowrap">N = 60</b>{' '}
              {L('rolling holdout quarters (zero holdout imputation).', 'रोलिंग होल्डआउट तिमाहियाँ (होल्डआउट में कोई इम्प्यूटेशन नहीं)।')}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 12-Quarter Rolling Holdout Interactive LineChart + Company Scorecard */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle>{L(`12-Quarter Rolling Holdout Trajectory & Live Q1 FY2026-27`, `12-तिमाही रोलिंग होल्डआउट एवं लाइव Q1 FY2026-27`)}</CardTitle>
              <CardDescription>
                {ent.n} · {goal.lbl} · M1 RMSE <span className="num">{ent.m1r}</span> → M2 RMSE <b className="num">{ent.m2r}</b>{' '}
                <span className="num whitespace-nowrap">({signed(ent.rg)}%)</span>
              </CardDescription>
            </div>
            <RadixTabs value={String(entIdx)} onValueChange={(v) => setEntIdx(Number(v))}>
              <RadixTabsList>
                {goal.ents.map((e: any, idx: number) => (
                  <RadixTabsTrigger key={e.c} value={String(idx)}>
                    {tickerLabel(e.c)}
                  </RadixTabsTrigger>
                ))}
              </RadixTabsList>
            </RadixTabs>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={holdoutData} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
                <XAxis dataKey="qtr" stroke={AXIS} tick={{ fill: AXIS }} fontSize={11} />
                <YAxis
                  stroke={AXIS}
                  tick={{ fill: AXIS }}
                  fontSize={11}
                  width={56}
                  domain={['auto', 'auto']}
                  tickFormatter={(v) => Number(v).toLocaleString('en-IN')}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={TOOLTIP_ITEM} />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-slate-600 dark:text-slate-300">{value}</span>}
                />
                <Line type="monotone" dataKey="Actual" name={L('Actual', 'वास्तविक')} stroke="#FF9933" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line
                  type="monotone"
                  dataKey="M1 Corporate"
                  name={L('M1 Corporate', 'M1 कॉर्पोरेट')}
                  stroke="#8FA6D6"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                />
                <Line type="monotone" dataKey="M2 FWL Ridge" name={L('M2 FWL Ridge', 'M2 FWL रिज')} stroke="#2F5FC4" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className={`border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 ${TH}`}>
                  <th className="px-3 py-2 text-left">{sec.isBank ? L('Bank', 'बैंक') : L('Company', 'कंपनी')}</th>
                  <th className="px-2.5 py-2 text-right">M1 RMSE</th>
                  <th className="px-2.5 py-2 text-right">M2 RMSE</th>
                  <th className="px-2.5 py-2 text-right">{L('RMSE Gain', 'RMSE सुधार')}</th>
                  <th className="px-2.5 py-2 text-right">M1 MAE</th>
                  <th className="px-2.5 py-2 text-right">M2 MAE</th>
                  <th className="px-2.5 py-2 text-right">{L('Live Q1 FY27 Actual', 'लाइव Q1 FY27 वास्तविक')}</th>
                  <th className="px-2.5 py-2 text-right">{L('Live M2 Forecast', 'लाइव M2 पूर्वानुमान')}</th>
                </tr>
              </thead>
              <tbody>
                {goal.ents.map((e: any, idx: number) => (
                  <tr
                    key={e.c}
                    onClick={() => setEntIdx(idx)}
                    className={`cursor-pointer border-b border-slate-200 transition-colors dark:border-slate-800 ${
                      idx === entIdx ? SELECTED_ROW : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{e.n}</td>
                    <td className="num px-2.5 py-2 text-right">{e.m1r}</td>
                    <td className="num px-2.5 py-2 text-right font-semibold">{e.m2r}</td>
                    <td className={`num px-2.5 py-2 text-right font-bold ${e.rg >= 0 ? GOOD_TEXT : BAD_TEXT}`}>{signed(e.rg)}%</td>
                    <td className="num px-2.5 py-2 text-right">{e.m1m}</td>
                    <td className="num px-2.5 py-2 text-right">{e.m2m}</td>
                    <td className="num px-2.5 py-2 text-right text-slate-600 dark:text-slate-300">{e.la}</td>
                    <td className="num px-2.5 py-2 text-right font-bold text-gov-blue dark:text-blue-300">{e.l2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Two-Layer CFO & Monte Carlo Simulator */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle>
                {L(`Interactive Two-Layer Valuation & CFO Simulator — ${sec.en}`, `इंटरैक्टिव CFO मूल्यांकन सिम्युलेटर — ${sec.hi}`)}
              </CardTitle>
              <CardDescription>
                {L(
                  'Layer 1 observed Rupee MAE reductions remain fixed (zero assumptions). Stress-test Layer 2 potential financial value across the 5,000-draw Monte Carlo triangular ranges.',
                  'स्तर 1 की प्रत्यक्ष त्रुटि कमी स्थिर रहती है। स्तर 2 का संभावित मूल्य जाँचने के लिए k₁, k₂, k₃ समायोजित करें।'
                )}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" className="min-h-10" onClick={() => setKVals([sec.kr[0][0], sec.kr[1][0], sec.kr[2][0]])}>
                {L('Conservative (Low)', 'रूढ़िवादी')}
              </Button>
              <Button size="sm" variant="primary" className="min-h-10" onClick={() => setKVals([...sec.kb])}>
                {L('Base Deterministic', 'आधार मान')}
              </Button>
              <Button size="sm" variant="secondary" className="min-h-10" onClick={() => setKVals([sec.kr[0][1], sec.kr[1][1], sec.kr[2][1]])}>
                {L('Optimistic (High)', 'आशावादी')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <RadixSlider
                key={`${sec.id}-${idx}`}
                label={`k${idx + 1}: ${sec.ch[idx]}`}
                value={kVals[idx]}
                min={sec.kr[idx][0]}
                max={sec.kr[idx][1]}
                step={(sec.kr[idx][1] - sec.kr[idx][0]) / 40}
                onChange={(nv) => {
                  const next = [...kVals];
                  next[idx] = nv;
                  setKVals(next);
                }}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="min-w-0 space-y-3 lg:col-span-5">
              <div className="rounded-2xl border border-[#C9D6EE] bg-[#EEF3FC] p-4 dark:border-slate-800 dark:bg-[#13274A]/50">
                <div className="text-xs font-bold uppercase tracking-wider text-gov-navy2 dark:text-blue-300">
                  {L('Live Simulated Layer 2 Value', 'लाइव अनुमानित स्तर 2 मूल्य')}
                </div>
                <Figure
                  value={`₹${sim.totYr.toFixed(2)}`}
                  unit={CR_YR}
                  className="mt-1 text-2xl text-gov-navy dark:text-white sm:text-3xl"
                />
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {L('3-Year Holdout:', '3-वर्षीय कुल:')} <b className="num whitespace-nowrap">₹{sim.tot3Yr.toFixed(2)}{NBSP}{CR}</b> ·{' '}
                  {L('MC 90% Band:', 'MC 90% बैंड:')}{' '}
                  <span className="num whitespace-nowrap">₹{sec.p5.toFixed(1)}–₹{sec.p95.toFixed(1)}{NBSP}{CR_YR}</span>
                </div>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={channelChartData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
                    <XAxis type="number" stroke={AXIS} tick={{ fill: AXIS }} fontSize={11} tickFormatter={(v) => `₹${v}`} />
                    <YAxis type="category" dataKey="channel" stroke={AXIS} tick={{ fill: AXIS }} fontSize={11} width={116} />
                    <Tooltip
                      cursor={BAR_CURSOR}
                      contentStyle={TOOLTIP_STYLE}
                      itemStyle={TOOLTIP_ITEM}
                      formatter={(v: any) => [`₹${Number(v).toFixed(2)} ${CR_YR}`, L('Channel Value', 'चैनल मूल्य')]}
                    />
                    <Bar dataKey="value" fill="#2F5FC4" radius={[0, 4, 4, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="min-w-0 overflow-x-auto lg:col-span-7">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className={`border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 ${TH}`}>
                    <th className="px-3 py-2 text-left">{sec.isBank ? L('Bank', 'बैंक') : L('Company', 'कंपनी')}</th>
                    <th className="px-2 py-2 text-right" title={sec.ch[0]}>{L('Ch1 (/yr)', 'चैनल 1 (/वर्ष)')}</th>
                    <th className="px-2 py-2 text-right" title={sec.ch[1]}>{L('Ch2 (/yr)', 'चैनल 2 (/वर्ष)')}</th>
                    <th className="px-2 py-2 text-right" title={sec.ch[2]}>{L('Ch3 (/yr)', 'चैनल 3 (/वर्ष)')}</th>
                    <th className="px-2 py-2 text-right">{L('Simulated /yr', 'वार्षिक')}</th>
                    <th className="px-2 py-2 text-right">{L('3-Yr Total', '3-वर्ष कुल')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.rows.map((r: any) => (
                    <tr key={r.c} className="border-b border-slate-200 dark:border-slate-800">
                      <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{r.n}</td>
                      <td className="num whitespace-nowrap px-2 py-2 text-right">₹{r.c1.toFixed(2)}</td>
                      <td className="num whitespace-nowrap px-2 py-2 text-right">₹{r.c2.toFixed(2)}</td>
                      <td className="num whitespace-nowrap px-2 py-2 text-right">₹{r.c3.toFixed(2)}</td>
                      <td className="num whitespace-nowrap px-2 py-2 text-right font-bold text-gov-blue dark:text-blue-300">₹{r.yr.toFixed(2)}{NBSP}{CR}</td>
                      <td className="num whitespace-nowrap px-2 py-2 text-right">₹{r.y3.toFixed(2)}{NBSP}{CR}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
