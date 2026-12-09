import type { ComponentStatus, IncidentStage } from '@nuvia-status/shared';

interface StatusMeta {
  label: string;
  dot: string;
  text: string;
  bar: string;
  banner: string;
}

export const STATUS_META: Record<ComponentStatus, StatusMeta> = {
  operational: {
    label: 'Operational',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    banner:
      'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
  },
  degraded: {
    label: 'Degraded performance',
    dot: 'bg-amber-500',
    text: 'text-amber-700 dark:text-amber-400',
    bar: 'bg-amber-400',
    banner:
      'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200',
  },
  partial_outage: {
    label: 'Partial outage',
    dot: 'bg-orange-500',
    text: 'text-orange-700 dark:text-orange-400',
    bar: 'bg-orange-500',
    banner:
      'border-orange-200 bg-orange-50 text-orange-900 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-200',
  },
  major_outage: {
    label: 'Major outage',
    dot: 'bg-red-500',
    text: 'text-red-700 dark:text-red-400',
    bar: 'bg-red-500',
    banner: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200',
  },
  maintenance: {
    label: 'Under maintenance',
    dot: 'bg-blue-500',
    text: 'text-blue-700 dark:text-blue-400',
    bar: 'bg-blue-500',
    banner: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200',
  },
  unknown: {
    label: 'No data',
    dot: 'bg-slate-400',
    text: 'text-slate-600 dark:text-slate-400',
    bar: 'bg-slate-300 dark:bg-slate-700',
    banner: 'border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200',
  },
};

export const BANNER_TEXT: Record<ComponentStatus, string> = {
  operational: 'All systems operational',
  degraded: 'Some services are slower than usual',
  partial_outage: 'Some services are partly unavailable',
  major_outage: 'Some services are down',
  maintenance: 'Scheduled maintenance in progress',
  unknown: 'Status information may be out of date',
};

export const STAGE_LABELS: Record<IncidentStage, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};
