import React, { useEffect, useState } from 'react';
import { Search, ShieldCheck, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Button } from '../components/ui';
import { VALUE_STUDY } from '../data/valueStudy';

export function AskAndCheckPage({
  snap,
  lang,
  presetQuery,
  onOpenValue,
}: {
  snap: any;
  lang: 'en' | 'hi';
  presetQuery?: string;
  onOpenValue: (secId?: string) => void;
}) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [query, setQuery] = useState(presetQuery || '');
  const [answer, setAnswer] = useState<any>(null);
  const [claim, setClaim] = useState('');
  const [verdict, setVerdict] = useState<any>(null);

  const runAsk = (q: string) => {
    setQuery(q);
    const s = q.toLowerCase().trim();
    if (!s) return setAnswer(null);
    const d = snap.DATA;
    const M = VALUE_STUDY.meta;

    if (/wpi|wholesale|थोक/.test(s)) {
      return setAnswer({
        badge: L('Official Release · WPI', 'आधिकारिक रिलीज़ · WPI'),
        variant: 'default',
        title: L('Wholesale Inflation (WPI)', 'थोक महँगाई (WPI)'),
        big: `${d.wpi.headline[0].toFixed(2)}%`,
        body: L(
          `All Commodities WPI stands at ${d.wpi.headline[0].toFixed(2)}% YoY (previous: ${d.wpi.headline[1].toFixed(2)}%, index ${d.wpi.index}). Primary articles: ${d.wpi.groups[0].v}%, Fuel & power: ${d.wpi.groups[1].v}%, Manufactured products: ${d.wpi.groups[2].v}%.`,
          `सभी वस्तुओं का WPI ${d.wpi.headline[0].toFixed(2)}% है। प्राथमिक वस्तुएँ: ${d.wpi.groups[0].v}%, ईंधन व बिजली: ${d.wpi.groups[1].v}%, विनिर्मित उत्पाद: ${d.wpi.groups[2].v}%।`
        ),
      });
    }
    if (/value|saving|fwl|clark|monte carlo|fmcg|auto|bank|durable|sbi|maruti|hul|मूल्य|वित्तीय/.test(s)) {
      const sec = VALUE_STUDY.sectors.find((x: any) =>
        new RegExp(x.id === 'cd' ? 'durable|havells|voltas|bluestar' : x.id === 'auto' ? 'auto|maruti|mahindra|bajaj|hero|tvs' : x.id === 'bank' ? 'bank|sbi|hdfc|icici|axis|baroda|gnpa|nii' : 'fmcg|hul|itc|nestle|britannia|dabur').test(s)
      );
      if (sec) {
        return setAnswer({
          badge: L('Research Model · MoSPI Value Study', 'शोध मॉडल · MoSPI मूल्य अध्ययन'),
          variant: 'accent',
          title: `${lang === 'hi' ? sec.hi : sec.en} — 2014–2026 Value Assessment`,
          big: `₹${sec.detYr.toFixed(2)} Cr/yr`,
          body: L(
            `3-Year Holdout Potential Value: ₹${sec.det3Yr.toFixed(2)} Cr (MC 90% Band: ₹${sec.p5.toFixed(1)}–₹${sec.p95.toFixed(1)} Cr/yr). Layer 1 assumption-free error cut: ₹${sec.l1Yr.toLocaleString('en-IN')} Cr/yr. Zero project-grant cost in CBA.`,
            `3-वर्षीय संभावित मूल्य: ₹${sec.det3Yr.toFixed(2)} करोड़ (MC 90% बैंड: ₹${sec.p5.toFixed(1)}–₹${sec.p95.toFixed(1)} करोड़/वर्ष)।`
          ),
          action: () => onOpenValue(sec.id),
        });
      }
      return setAnswer({
        badge: L('Research Model · 4-Sector MoSPI Grant', 'शोध मॉडल · 4-क्षेत्र MoSPI अनुदान'),
        variant: 'accent',
        title: L('Financial Value of Official Statistics (4 Sectors / 20 Firms)', 'आधिकारिक आँकड़ों का वित्तीय मूल्य (4 क्षेत्र / 20 कंपनियाँ)'),
        big: `₹${M.detYr.toFixed(2)} Cr/yr`,
        body: L(
          `Across FMCG, Consumer Durables, Automobile, and Banking (2014–2026), Explicit 2-Step FWL Partial Ridge achieves ${M.sig}/${M.models} statistically significant Clark–West models (p < 0.05), generating ₹${M.det3Yr.toFixed(2)} Cr over the 3-year holdout (MC P5–P95: ₹${M.p5Yr.toFixed(0)}–₹${M.p95Yr.toFixed(0)} Cr/yr).`,
          `4 क्षेत्रों और 20 कंपनियों (2014–2026) में ${M.sig}/${M.models} मॉडल क्लार्क-वेस्ट पर सार्थक (p < 0.05) हैं, जिनका 3-वर्षीय संभावित मूल्य ₹${M.det3Yr.toFixed(2)} करोड़ है।`
        ),
        action: () => onOpenValue(),
      });
    }
    if (/gdp|growth|economy|अर्थव्यवस्था/.test(s)) {
      return setAnswer({
        badge: L('Official Release · NAS / GDP', 'आधिकारिक रिलीज़ · GDP'),
        variant: 'default',
        title: L('Real GDP Growth (Q1 FY2026-27)', 'वास्तविक GDP वृद्धि (Q1 FY2026-27)'),
        big: `${d.gdp.real[0].toFixed(1)}%`,
        body: L(
          `Real GDP grew ${d.gdp.real[0].toFixed(1)}% YoY (Real GVA: ${d.gdp.gva[0].toFixed(1)}%, Nominal GDP: ${d.gdp.nominal[0].toFixed(1)}%, quarterly level: ₹${d.gdp.level} lakh crore).`,
          `वास्तविक GDP ${d.gdp.real[0].toFixed(1)}% बढ़ी (वास्तविक GVA: ${d.gdp.gva[0].toFixed(1)}%, सांकेतिक GDP: ${d.gdp.nominal[0].toFixed(1)}%)।`
        ),
      });
    }
    if (/iip|factory|industrial|औद्योगिक/.test(s)) {
      return setAnswer({
        badge: L('Official Release · IIP', 'आधिकारिक रिलीज़ · IIP'),
        variant: 'default',
        title: L('Industrial Output Growth (IIP)', 'औद्योगिक उत्पादन वृद्धि (IIP)'),
        big: `${d.iip.overall[0].toFixed(1)}%`,
        body: L(
          `Overall IIP grew ${d.iip.overall[0].toFixed(1)}% YoY (previous revised: ${d.iip.overall[1].toFixed(1)}%, index ${d.iip.index}).`,
          `समग्र IIP वृद्धि ${d.iip.overall[0].toFixed(1)}% रही (सूचकांक ${d.iip.index})।`
        ),
      });
    }
    if (/unemploy|job|plfs|बेरोज़गारी|रोज़गार/.test(s)) {
      return setAnswer({
        badge: L('Official Release · PLFS', 'आधिकारिक रिलीज़ · PLFS'),
        variant: 'default',
        title: L('Unemployment Rate (Age 15+, CWS)', 'बेरोज़गारी दर (आयु 15+)'),
        big: `${d.plfs.ur.all[0].toFixed(1)}%`,
        body: L(
          `All-India unemployment is ${d.plfs.ur.all[0].toFixed(1)}% (Rural: ${d.plfs.ur.rural[0].toFixed(1)}%, Urban: ${d.plfs.ur.urban[0].toFixed(1)}%). LFPR: ${d.plfs.lfpr.all[0].toFixed(1)}%, WPR: ${d.plfs.wpr.all[0].toFixed(1)}%.`,
          `अखिल भारत बेरोज़गारी दर ${d.plfs.ur.all[0].toFixed(1)}% (ग्रामीण: ${d.plfs.ur.rural[0].toFixed(1)}%, शहरी: ${d.plfs.ur.urban[0].toFixed(1)}%) है।`
        ),
      });
    }
    if (/food|खाद्य/.test(s)) {
      return setAnswer({
        badge: L('Official Release · CFPI', 'आधिकारिक रिलीज़ · खाद्य महँगाई'),
        variant: 'default',
        title: L('Food Inflation (All India)', 'खाद्य महँगाई (अखिल भारत)'),
        big: `${d.cpi.food.all[0].toFixed(2)}%`,
        body: L(
          `Food inflation stands at ${d.cpi.food.all[0].toFixed(2)}% (Rural: ${d.cpi.food.rural[0].toFixed(2)}%, Urban: ${d.cpi.food.urban[0].toFixed(2)}%).`,
          `खाद्य महँगाई ${d.cpi.food.all[0].toFixed(2)}% (ग्रामीण: ${d.cpi.food.rural[0].toFixed(2)}%, शहरी: ${d.cpi.food.urban[0].toFixed(2)}%) है।`
        ),
      });
    }
    if (/cpi|inflation|price|महँगाई/.test(s)) {
      return setAnswer({
        badge: L('Official Release · CPI', 'आधिकारिक रिलीज़ · CPI'),
        variant: 'default',
        title: L('Retail Inflation (CPI All India)', 'खुदरा महँगाई (CPI अखिल भारत)'),
        big: `${d.cpi.headline.all[0].toFixed(2)}%`,
        body: L(
          `Headline retail inflation is ${d.cpi.headline.all[0].toFixed(2)}% (previous: ${d.cpi.headline.all[1].toFixed(2)}%). Rural: ${d.cpi.headline.rural[0].toFixed(2)}%, Urban: ${d.cpi.headline.urban[0].toFixed(2)}%.`,
          `खुदरा महँगाई ${d.cpi.headline.all[0].toFixed(2)}% (ग्रामीण: ${d.cpi.headline.rural[0].toFixed(2)}%, शहरी: ${d.cpi.headline.urban[0].toFixed(2)}%) है।`
        ),
      });
    }
    return setAnswer({
      badge: L('No Official Figure', 'कोई आधिकारिक आँकड़ा नहीं'),
      variant: 'outline',
      title: L('No verified figure matched that query yet', 'इस प्रश्न के लिए सत्यापित आँकड़ा नहीं मिला'),
      big: '—',
      body: L(
        'Try asking about CPI, WPI, GDP growth, IIP, unemployment, or the 4-sector MoSPI Value Study (FMCG, Consumer Durables, Automobile, Banking).',
        'कृपया CPI, WPI, GDP, IIP, बेरोज़गारी, या 4-क्षेत्र MoSPI मूल्य अध्ययन के बारे में पूछें।'
      ),
    });
  };

  useEffect(() => {
    if (presetQuery) runAsk(presetQuery);
  }, [presetQuery]);

  const runFactCheck = (text: string) => {
    setClaim(text);
    const low = text.toLowerCase();
    const m = text.match(/(-?\d+(?:\.\d+)?)\s*%?/);
    if (!m) {
      return setVerdict({ ok: null, msg: L('Include a number in your claim (e.g. "Inflation is 5.54%").', 'दावे में कोई संख्या लिखें।') });
    }
    const numVal = parseFloat(m[1]);
    const d = snap.DATA;
    const checks: { re: RegExp; official: number; label: string }[] = [
      { re: /wpi|wholesale|थोक/, official: d.wpi.headline[0], label: 'WPI All Commodities' },
      { re: /food|खाद्य/, official: d.cpi.food.all[0], label: 'CPI Food Inflation' },
      { re: /cpi|inflation|महँगाई/, official: d.cpi.headline.all[0], label: 'CPI Retail Inflation' },
      { re: /gdp/, official: d.gdp.real[0], label: 'Real GDP Growth' },
      { re: /iip|industrial/, official: d.iip.overall[0], label: 'IIP Growth' },
      { re: /unemploy|बेरोज़गारी/, official: d.plfs.ur.all[0], label: 'PLFS Unemployment Rate' },
    ];
    const hit = checks.find((c) => c.re.test(low));
    if (!hit) {
      return setVerdict({ ok: null, msg: L('Could not detect CPI, WPI, GDP, IIP, or Unemployment in that claim.', 'इस दावे में कोई समर्थित संकेतक नहीं मिला।') });
    }
    const match = Math.abs(numVal - hit.official) <= 0.15;
    setVerdict({
      ok: match,
      msg: match
        ? L(`Matches official ${hit.label}: ${hit.official}% (within rounding tolerance).`, `आधिकारिक ${hit.label} (${hit.official}%) से मेल खाता है।`)
        : L(`Does not match official ${hit.label}. Your claim says ${numVal}%, while the latest MoSPI figure is ${hit.official}%.`, `आधिकारिक ${hit.label} (${hit.official}%) से मेल नहीं खाता।`),
    });
  };

  const quickChips = [
    L('What is retail inflation?', 'खुदरा महँगाई कितनी है?'),
    L('What is wholesale inflation WPI?', 'थोक महँगाई (WPI) कितनी है?'),
    L('Financial value of official statistics', 'आधिकारिक आँकड़ों का वित्तीय मूल्य'),
    L('Banking Value Study results', 'बैंकिंग मूल्य अध्ययन परिणाम'),
    L('How fast is GDP growing?', 'GDP वृद्धि दर क्या है?'),
    L('What is the unemployment rate?', 'बेरोज़गारी दर क्या है?'),
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle>{L('Ask AnkSetu (EN / हिंदी)', 'AnkSetu से पूछें')}</CardTitle>
          <CardDescription>{L('Instant answers from official MoSPI releases & the audited 4-sector Value Study', 'आधिकारिक MoSPI रिलीज़ व 4-क्षेत्र मूल्य अध्ययन से तुरंत उत्तर')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAsk(query);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={L('Ask about CPI, WPI, GDP, jobs, Banking, Automobile...', 'CPI, WPI, GDP, रोज़गार या मूल्य अध्ययन के बारे में पूछें...')}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <Button type="submit">
              <Search className="h-4 w-4" />
              {L('Ask', 'पूछें')}
            </Button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((c) => (
              <button
                key={c}
                onClick={() => runAsk(c)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-gov-blue hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {c}
              </button>
            ))}
          </div>

          {answer && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <Badge variant={answer.variant}>
                <ShieldCheck className="h-3.5 w-3.5" />
                {answer.badge}
              </Badge>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{answer.title}</h4>
                <span className="num text-2xl font-extrabold text-gov-blue dark:text-blue-400">{answer.big}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{answer.body}</p>
              {answer.action && (
                <div className="mt-3">
                  <Button size="sm" variant="primary" onClick={answer.action}>
                    {L('Open Interactive Value Study →', 'इंटरैक्टिव मूल्य अध्ययन खोलें →')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle>{L('Official Data Fact-Checker', 'आधिकारिक तथ्य जाँचकर्ता')}</CardTitle>
          <CardDescription>{L('Rule-based verification against latest MoSPI releases (no AI guessing)', 'ताज़ा MoSPI आँकड़ों से प्रत्यक्ष सत्यापन')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runFactCheck(claim);
            }}
            className="space-y-3"
          >
            <textarea
              rows={3}
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder={L('Paste a claim, e.g. "Wholesale inflation is 1.84%" or "GDP grew 9%"', 'कोई दावा लिखें...')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-gov-blue focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <Button type="submit" variant="primary" className="w-full">
              {L('Verify Claim Against MoSPI', 'MoSPI आँकड़ों से दावा जाँचें')}
            </Button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {['Wholesale inflation is 1.84%', 'Retail inflation is 9%', 'GDP grew 7.8%'].map((ex) => (
              <button
                key={ex}
                onClick={() => runFactCheck(ex)}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:border-gov-blue dark:border-slate-700 dark:text-slate-300"
              >
                {ex}
              </button>
            ))}
          </div>

          {verdict && (
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-1 flex items-center gap-2 font-bold">
                {verdict.ok === true && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                {verdict.ok === false && <XCircle className="h-4 w-4 text-rose-600" />}
                {verdict.ok === null && <HelpCircle className="h-4 w-4 text-slate-400" />}
                <span>
                  {verdict.ok === true
                    ? L('Matches Official Data', 'आधिकारिक आँकड़े से मेल खाता है')
                    : verdict.ok === false
                    ? L('Not Consistent with Official Data', 'आधिकारिक आँकड़े से मेल नहीं खाता')
                    : L('Cannot Verify', 'जाँचा नहीं जा सका')}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{verdict.msg}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
