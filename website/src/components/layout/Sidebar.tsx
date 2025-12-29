import { memo, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Rocket,
  Download,
  Zap,
  Settings,
  Database,
  Layers,
  FileCode,
  Plug,
  Terminal,
  FolderOpen,
  Package,
  FileText,
  Cog,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';

interface SidebarItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

const docsSections: SidebarSection[] = [
  {
    title: 'Getting Started',
    items: [
      { path: '/docs', label: 'Introduction', icon: BookOpen },
      { path: '/docs/installation', label: 'Installation', icon: Download },
      { path: '/docs/quick-start', label: 'Quick Start', icon: Rocket },
    ],
  },
  {
    title: 'Guide',
    items: [
      { path: '/docs/config', label: 'Configuration', icon: Settings },
      { path: '/docs/services', label: 'Services', icon: Database },
      { path: '/docs/presets', label: 'Presets', icon: Layers },
      { path: '/docs/output', label: 'Output Files', icon: FileCode },
      { path: '/docs/ports', label: 'Port Management', icon: Zap },
      { path: '/docs/plugins', label: 'Plugins', icon: Plug },
    ],
  },
];

const apiSections: SidebarSection[] = [
  {
    title: 'API Reference',
    items: [
      { path: '/api', label: 'Overview', icon: Package },
      { path: '/api/dockcraft', label: 'dockcraft()', icon: FileCode },
      { path: '/api/define-config', label: 'defineConfig()', icon: Settings },
      { path: '/api/services', label: 'Services API', icon: Database },
      { path: '/api/presets', label: 'Presets API', icon: Layers },
      { path: '/api/ports', label: 'Ports API', icon: Zap },
      { path: '/api/types', label: 'Type Definitions', icon: FileText },
    ],
  },
];

const cliSections: SidebarSection[] = [
  {
    title: 'CLI Reference',
    items: [
      { path: '/cli', label: 'Overview', icon: Terminal },
      { path: '/cli/init', label: 'init', icon: FolderOpen },
      { path: '/cli/generate', label: 'generate', icon: FileCode },
      { path: '/cli/ports', label: 'ports', icon: Zap },
      { path: '/cli/presets', label: 'presets', icon: Cog },
    ],
  },
];

// Memoized sidebar item component
const SidebarItem = memo(function SidebarItem({
  item,
  isActive,
}: {
  item: SidebarItem;
  isActive: boolean;
}) {
  const Icon = item.icon;

  return (
    <li>
      <Link
        to={item.path}
        className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-medium'
            : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)]'
        }`}
      >
        <Icon
          size={16}
          className={
            isActive
              ? 'text-[var(--color-accent)]'
              : 'text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)]'
          }
        />
        <span className="flex-1">{item.label}</span>
        {isActive && (
          <ChevronRight size={14} className="text-[var(--color-accent)]" />
        )}
      </Link>
    </li>
  );
});

// Memoized section component
const SidebarSection = memo(function SidebarSection({
  section,
  currentPath,
}: {
  section: SidebarSection;
  currentPath: string;
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-3 px-3">
        {section.title}
      </h4>
      <ul className="space-y-1">
        {section.items.map((item) => (
          <SidebarItem
            key={item.path}
            item={item}
            isActive={currentPath === item.path}
          />
        ))}
      </ul>
    </div>
  );
});

interface SidebarProps {
  type: 'docs' | 'api' | 'cli';
}

export const Sidebar = memo(function Sidebar({ type }: SidebarProps) {
  const location = useLocation();

  const sections = useMemo(() => {
    switch (type) {
      case 'docs':
        return docsSections;
      case 'api':
        return apiSections;
      case 'cli':
        return cliSections;
      default:
        return docsSections;
    }
  }, [type]);

  return (
    <aside className="w-64 shrink-0 hidden lg:block">
      <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto pr-4 pb-8 scrollbar-thin">
        <nav className="space-y-8">
          {sections.map((section) => (
            <SidebarSection
              key={section.title}
              section={section}
              currentPath={location.pathname}
            />
          ))}
        </nav>
      </div>
    </aside>
  );
});
