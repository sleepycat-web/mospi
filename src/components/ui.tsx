import React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('flex flex-col space-y-1 p-5 pb-3', className)}>{children}</div>;
}

export function CardTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return <h3 className={cn('text-base font-bold tracking-tight text-slate-900 dark:text-slate-50', className)}>{children}</h3>;
}

export function CardDescription({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn('text-xs text-slate-500 dark:text-slate-400', className)}>{children}</p>;
}

export function CardContent({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('p-5 pt-2', className)}>{children}</div>;
}

export function Badge({
  variant = 'default',
  className,
  children,
}: {
  variant?: 'default' | 'good' | 'bad' | 'accent' | 'outline';
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    default: 'bg-[#E8EEFA] text-gov-blue dark:bg-[#182744] dark:text-[#8FB0FF]',
    good: 'bg-[#E2F3EA] text-gov-emerald dark:bg-[#123426] dark:text-[#4CC38A]',
    bad: 'bg-[#FCE6E3] text-[#B42318] dark:bg-[#3A1A17] dark:text-[#FF8A7A]',
    accent: 'bg-accent-soft text-accent dark:bg-[#2B1D0B] dark:text-[#FFA347]',
    outline: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
}) {
  const variants = {
    primary: 'bg-gov-blue text-white hover:bg-gov-navy',
    secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
  };
  const sizes = {
    sm: 'min-h-10 px-3.5 text-sm rounded-lg',
    md: 'min-h-11 px-4 text-sm rounded-lg',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-1.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-gov-blue/40 disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function RadixSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="mb-2.5 flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="text-slate-700 dark:text-slate-200">{label}</span>
        <span className="num rounded-md bg-white px-2 py-0.5 text-gov-blue dark:bg-slate-900 dark:text-blue-300">
          {(value * 100).toFixed(2)}%
        </span>
      </div>
      <SliderPrimitive.Root
        className="relative flex h-5 w-full touch-none select-none items-center"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(vals) => onChange(vals[0])}
      >
        <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <SliderPrimitive.Range className="absolute h-full bg-gov-blue dark:bg-blue-400" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block h-4 w-4 cursor-pointer rounded-full border-2 border-gov-blue bg-white focus:outline-none focus:ring-2 focus:ring-gov-blue dark:border-blue-400 dark:bg-slate-900" />
      </SliderPrimitive.Root>
      <div className="mt-1 flex justify-between text-[10px] text-slate-500 dark:text-slate-400 num">
        <span>{(min * 100).toFixed(2)}%</span>
        <span>{(max * 100).toFixed(2)}%</span>
      </div>
    </div>
  );
}

export const RadixTabs = TabsPrimitive.Root;
export const RadixTabsList = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <TabsPrimitive.List
    className={cn(
      'inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/90',
      className
    )}
  >
    {children}
  </TabsPrimitive.List>
);
export const RadixTabsTrigger = ({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <TabsPrimitive.Trigger
    value={value}
    className={cn(
      'min-h-10 rounded-lg px-3 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gov-blue data-[state=active]:bg-white data-[state=active]:text-slate-900 dark:text-slate-300 dark:hover:text-white dark:data-[state=active]:bg-slate-900 dark:data-[state=active]:text-white',
      className
    )}
  >
    {children}
  </TabsPrimitive.Trigger>
);
export const RadixTabsContent = TabsPrimitive.Content;
