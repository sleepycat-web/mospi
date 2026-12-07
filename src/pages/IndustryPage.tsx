import React, { useState } from 'react';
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

export function IndustryPage({ snap, lang }: { snap: any; lang: 'en' | 'hi' }) {
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en);
  const [view, setView] = useState<'gva' | 'iip' | 'wpi'>('gva');

  const gvaData = snap.INDUSTRY.gva.map((r: any) => ({
    name: lang === 'hi' ? r.hi : r.en,
    growth: r.g[0],
    level: r.l[1],
  }));

  const iipData = [...snap.INDUSTRY.iip]
    .sort((a: any, b: any) => b.g - a.g)
    .map((r: any) => ({
      name: lang === 'hi' ? r.hi : r.en,
      growth: r.g,
      idx: r.i[1],
    }));

  const wpiData = snap.DATA.wpi.groups.map((g: any) => ({
    name: lang === 'hi' ? g.hi : g.en,
    growth: g.v,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gov-blue dark:text-blue-400">
            {L('Sectoral Output & Wholesale Prices', 'क्षेत्रीय उत्पादन एवं थोक मूल्य')}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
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
            <CardTitle>{L('Quarterly Real GVA Growth by Industry (YoY %)', 'उद्योग-वार तिमाही वास्तविक GVA वृद्धि (%)')}</CardTitle>
            <CardDescription>{L('Official MoSPI National Accounts Statistics (Q1 FY2026-27)', 'आधिकारिक MoSPI राष्ट्रीय लेखा आँकड़े')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gvaData} layout="vertical" margin={{ top: 4, right: 24, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" fontSize={11} width={170} />
                  <Tooltip formatter={(v: any) => [`${Number(v).toFixed(1)}%`, 'YoY Growth']} />
                  <Bar dataKey="growth" radius={[0, 6, 6, 0]} barSize={22}>
                    {gvaData.map((r: any, i: number) => (
                      <Cell key={i} fill={r.growth >= 0 ? '#17724A' : '#E11D48'} />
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
            <CardTitle>{L('IIP Manufacturing — 23 NIC Industry Groups (YoY %)', 'IIP विनिर्माण — 23 NIC उद्योग समूह (%)')}</CardTitle>
            <CardDescription>{L(`Manufacturing Total: ${snap.INDUSTRY.iipTotal.g}% YoY`, `कुल विनिर्माण: ${snap.INDUSTRY.iipTotal.g}%`)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[540px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={iipData} layout="vertical" margin={{ top: 4, right: 24, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" fontSize={10.5} width={180} />
                  <Tooltip formatter={(v: any) => [`${Number(v).toFixed(1)}%`, 'IIP YoY']} />
                  <Bar dataKey="growth" radius={[0, 4, 4, 0]} barSize={15}>
                    {iipData.map((r: any, i: number) => (
                      <Cell key={i} fill={r.growth >= 0 ? '#1C3F94' : '#E11D48'} />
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
            <CardTitle>{L('Wholesale Price Index (WPI) Major Groups (YoY %)', 'थोक मूल्य सूचकांक (WPI) प्रमुख समूह (%)')}</CardTitle>
            <CardDescription>{L(`All Commodities Headline: ${snap.DATA.wpi.headline[0].toFixed(2)}% (Index ${snap.DATA.wpi.index})`, `सभी वस्तुएँ: ${snap.DATA.wpi.headline[0].toFixed(2)}%`)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wpiData} margin={{ top: 8, right: 24, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v: any) => [`${Number(v).toFixed(2)}%`, 'WPI YoY']} />
                  <Bar dataKey="growth" radius={[6, 6, 0, 0]} barSize={46}>
                    {wpiData.map((r: any, i: number) => (
                      <Cell key={i} fill={r.growth >= 0 ? '#D97706' : '#10B981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
