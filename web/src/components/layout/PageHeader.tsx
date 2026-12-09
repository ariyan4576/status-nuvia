import { SITE } from '@/config/site.config';

export function PageHeader() {
  return (
    <header className="flex items-center justify-between gap-4 py-6">
      <a href={SITE.appUrl} className="text-lg font-bold tracking-tight">
        Nuvia <span className="font-normal text-slate-500 dark:text-slate-400">Status</span>
      </a>
      <a
        href={SITE.contactUrl}
        className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-900"
      >
        Contact support
      </a>
    </header>
  );
}
