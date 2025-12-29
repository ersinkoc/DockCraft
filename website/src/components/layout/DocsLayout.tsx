import { memo, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';

interface DocsLayoutProps {
  children: ReactNode;
  type: 'docs' | 'api' | 'cli';
}

export const DocsLayout = memo(function DocsLayout({ children, type }: DocsLayoutProps) {
  return (
    <div className="flex gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Sidebar type={type} />
      <main className="flex-1 min-w-0">
        <article className="prose-dark max-w-none">{children}</article>
      </main>
    </div>
  );
});
