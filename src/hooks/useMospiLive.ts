import { useEffect, useState } from 'react';
import { MOSPI_SNAPSHOT } from '../data/mospiSnapshot';

export interface LiveMeta {
  status: 'loading' | 'live' | 'snapshot';
  applied: string[];
  generated: string | null;
}

export function useMospiLive() {
  const [snap, setSnap] = useState<any>(() => structuredClone(MOSPI_SNAPSHOT));
  const [meta, setMeta] = useState<LiveMeta>({ status: 'loading', applied: [], generated: null });

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const ctrl = new AbortController();
        // Matches the 30 s maxDuration of api/data.js on Vercel; a cold MoSPI fetch can take well over 8 s.
        const t = setTimeout(() => ctrl.abort(), 30000);
        const res = await fetch('/data.json', { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(t);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const json = await res.json();
        const blocks = json?.blocks || {};
        const next = structuredClone(MOSPI_SNAPSHOT);
        const applied: string[] = [];

        if (blocks.cpi?.data?.headline?.all) {
          next.DATA.cpi.headline = blocks.cpi.data.headline;
          if (blocks.cpi.data.food) next.DATA.cpi.food = blocks.cpi.data.food;
          if (blocks.cpi.data.index) next.DATA.cpi.index = blocks.cpi.data.index;
          if (blocks.cpi.states?.values) next.CPI_ST = blocks.cpi.states.values;
          if (blocks.cpi.period) next.PD.c = blocks.cpi.period;
          applied.push('CPI');
        }
        if (blocks.wpi?.data?.headline) {
          next.DATA.wpi.headline = blocks.wpi.data.headline;
          if (blocks.wpi.data.index) next.DATA.wpi.index = blocks.wpi.data.index;
          if (blocks.wpi.data.groups) {
            next.DATA.wpi.groups = next.DATA.wpi.groups.map((g: any) => ({
              ...g,
              v: blocks.wpi.data.groups[g.en] ?? g.v,
            }));
          }
          if (blocks.wpi.period) next.PD.w = blocks.wpi.period;
          applied.push('WPI');
        }
        if (blocks.gdp?.data?.real) {
          next.DATA.gdp.real = blocks.gdp.data.real;
          next.DATA.gdp.gva = blocks.gdp.data.gva ?? next.DATA.gdp.gva;
          next.DATA.gdp.nominal = blocks.gdp.data.nominal ?? next.DATA.gdp.nominal;
          if (blocks.gdp.period) next.PD.g = blocks.gdp.period;
          applied.push('GDP');
        }
        if (blocks.iip?.data?.overall) {
          next.DATA.iip.overall = blocks.iip.data.overall;
          if (blocks.iip.period) next.PD.i = blocks.iip.period;
          applied.push('IIP');
        }
        if (blocks.plfs?.data?.ur) {
          next.DATA.plfs.ur = blocks.plfs.data.ur;
          if (blocks.plfs.data.lfpr) next.DATA.plfs.lfpr = blocks.plfs.data.lfpr;
          if (blocks.plfs.data.wpr) next.DATA.plfs.wpr = blocks.plfs.data.wpr;
          if (blocks.plfs.period) next.PD.p = blocks.plfs.period;
          applied.push('PLFS');
        }
        if (active) {
          setSnap(next);
          setMeta({
            status: applied.length ? 'live' : 'snapshot',
            applied,
            generated: json?.generated || null,
          });
        }
      } catch {
        if (active) {
          setMeta({ status: 'snapshot', applied: [], generated: null });
        }
      }
    }
    refresh();
    const id = setInterval(refresh, 5 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  return { snap, meta };
}
