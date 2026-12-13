import { FEED_URL, SITE } from '@/config/site.config';

const LEGAL = 'https://legal-nuvia.pages.dev';

const SECTIONS = [
  {
    title: 'Company',
    links: [
      { label: 'About Nuvia', href: 'https://nuvia-about.pages.dev/about' },
      { label: 'Newsroom', href: 'https://news-nuvia.pages.dev/en/' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Help Center', href: SITE.helpUrl },
      { label: 'Legal Center', href: `${LEGAL}/` },
      { label: 'Research Center', href: 'https://research-nuvia.pages.dev/en/' },
      { label: 'Status feed', href: FEED_URL },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: `${LEGAL}/privacy-policy/` },
      { label: 'Terms of Service', href: `${LEGAL}/terms-of-service/` },
      { label: 'Community Guidelines', href: `${LEGAL}/community-guidelines/` },
      { label: 'Copyright Policy', href: `${LEGAL}/copyright-policy/` },
      { label: 'Cookie Policy', href: `${LEGAL}/cookie-policy/` },
      { label: 'Open Source Licenses', href: `${LEGAL}/licenses/` },
    ],
  },
];

export function PageFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 pt-8 text-center text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <nav aria-label="Footer" className="grid gap-8 sm:grid-cols-3 sm:text-start">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{s.title}</h2>
            <ul className="space-y-2.5 text-sm">
              {s.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-slate-900 hover:underline dark:hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <p className="mt-2 text-xs">© {new Date().getFullYear()} Nuvia. All rights reserved.</p>
    </footer>
  );
}
