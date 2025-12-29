import { Link } from 'react-router-dom';
import { Github, Package } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 bg-gradient-to-br from-[var(--color-accent-light)] to-[var(--color-docker)] rounded-lg flex items-center justify-center">
                <Package size={18} className="text-white" />
              </div>
              <span className="font-semibold text-[var(--color-text-primary)]">
                Dockcraft
              </span>
            </Link>
            <p className="mt-4 text-sm text-[var(--color-text-muted)]">
              Zero-dependency Docker orchestration toolkit for Node.js projects.
            </p>
          </div>

          {/* Docs */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
              Documentation
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/docs"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Introduction
                </Link>
              </li>
              <li>
                <Link
                  to="/docs/quick-start"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Quick Start
                </Link>
              </li>
              <li>
                <Link
                  to="/docs/config"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Configuration
                </Link>
              </li>
              <li>
                <Link
                  to="/docs/presets"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Presets
                </Link>
              </li>
            </ul>
          </div>

          {/* API */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
              API Reference
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/api/dockcraft"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  dockcraft()
                </Link>
              </li>
              <li>
                <Link
                  to="/api/services"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Services
                </Link>
              </li>
              <li>
                <Link
                  to="/cli"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  CLI Commands
                </Link>
              </li>
              <li>
                <Link
                  to="/playground"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Playground
                </Link>
              </li>
            </ul>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--color-text-primary)] mb-4">
              Resources
            </h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://github.com/ersinkoc/dockcraft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  <Github size={14} />
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://www.npmjs.com/package/@oxog/dockcraft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  <Package size={14} />
                  npm
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ersinkoc/dockcraft/blob/main/CHANGELOG.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  Changelog
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ersinkoc/dockcraft/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors"
                >
                  MIT License
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--color-text-muted)]">
            Built with zero dependencies. MIT License.
          </p>
          <p className="text-sm text-[var(--color-text-muted)]">
            Made by{' '}
            <a
              href="https://github.com/ersinkoc"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] hover:underline"
            >
              ersinkoc
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
