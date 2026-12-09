import { FEED_URL, SITE } from '@/config/site.config';

export function PageFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <p className="space-x-3">
        <a href={SITE.helpUrl} className="hover:underline">Help Center</a>
        <a href={SITE.appUrl} className="hover:underline">Open Nuvia</a>
        <a href={FEED_URL} className="hover:underline">Feed</a>
      </p>
      <p className="mt-2">Times are shown in your local time. This page refreshes automatically.</p>
    </footer>
  );
}
