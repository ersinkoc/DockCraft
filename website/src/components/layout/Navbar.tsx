import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Github, Package, Terminal, BookOpen, Play, ExternalLink } from 'lucide-react';

const navLinks = [
  { path: '/docs', label: 'Docs', icon: BookOpen },
  { path: '/api', label: 'API', icon: Package },
  { path: '/cli', label: 'CLI', icon: Terminal },
  { path: '/playground', label: 'Playground', icon: Play },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => {
    if (path === '/docs') {
      return location.pathname.startsWith('/docs') || location.pathname.startsWith('/guide');
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'glass border-b border-[var(--color-border)] shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-[var(--color-accent)] via-[var(--color-cyan)] to-[var(--color-docker)] rounded-xl flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 group-hover:shadow-[var(--color-accent)]/40 transition-all">
              <Package size={18} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-light)] transition-colors text-sm leading-tight">
                Dockcraft
              </span>
              <span className="text-[10px] text-[var(--color-text-muted)] leading-tight">
                Docker orchestration toolkit
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'text-[var(--color-accent-light)]'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {active && (
                    <span className="absolute inset-0 bg-gradient-to-r from-[var(--color-accent)]/10 to-[var(--color-cyan)]/10 rounded-xl" />
                  )}
                  <Icon size={16} className="relative z-10" />
                  <span className="relative z-10">{link.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-cyan)] rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href="https://github.com/ersinkoc/DockCraft"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-all group"
            >
              <Github size={18} />
              <span>GitHub</span>
              <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <div className="h-5 w-px bg-[var(--color-border)]" />
            <div className="relative group">
              <code className="px-3 py-2 bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-tertiary)] rounded-xl text-xs font-mono text-[var(--color-cyan-light)] cursor-pointer transition-all border border-[var(--color-border)] hover:border-[var(--color-border-hover)]">
                npm i @oxog/dockcraft
              </code>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-xl text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-all"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden border-t border-[var(--color-border)] glass animate-fadeIn">
          <div className="px-4 py-4 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive(link.path)
                      ? 'text-[var(--color-accent-light)] bg-gradient-to-r from-[var(--color-accent)]/10 to-[var(--color-cyan)]/10'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)]'
                  }`}
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
            <div className="border-t border-[var(--color-border)] pt-4 mt-4">
              <a
                href="https://github.com/ersinkoc/DockCraft"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-all"
              >
                <Github size={18} />
                View on GitHub
                <ExternalLink size={12} className="ml-auto" />
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
