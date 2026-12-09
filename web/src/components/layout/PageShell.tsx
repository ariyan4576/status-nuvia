import type { ReactNode } from 'react';
import { PageFooter } from './PageFooter';
import { PageHeader } from './PageHeader';

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16">
      <PageHeader />
      <main className="space-y-8">{children}</main>
      <PageFooter />
    </div>
  );
}
