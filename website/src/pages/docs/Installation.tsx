import { useState } from 'react';
import { Copy, Check, Info } from 'lucide-react';
import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const installCommands = {
  npm: 'npm install @oxog/dockcraft',
  yarn: 'yarn add @oxog/dockcraft',
  pnpm: 'pnpm add @oxog/dockcraft',
};

const globalInstall = {
  npm: 'npm install -g @oxog/dockcraft',
  yarn: 'yarn global add @oxog/dockcraft',
  pnpm: 'pnpm add -g @oxog/dockcraft',
};

const npxUsage = `# Use without installing
npx @oxog/dockcraft init
npx @oxog/dockcraft generate`;

const devDependency = `# Install as dev dependency
npm install -D @oxog/dockcraft`;

const packageJsonExample = `{
  "scripts": {
    "docker:init": "dockcraft init",
    "docker:generate": "dockcraft generate",
    "docker:generate:force": "dockcraft generate --force"
  }
}`;

export function Installation() {
  const [pkgManager, setPkgManager] = useState<'npm' | 'yarn' | 'pnpm'>('npm');
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <DocsLayout type="docs">
      <h1>Installation</h1>

      <p>
        <strong>@oxog/dockcraft</strong> can be installed globally, as a project dependency, or used directly with npx.
      </p>

      <h2>Requirements</h2>

      <ul>
        <li>
          <strong>Node.js</strong> version 18 or higher (TypeScript config files such as <code>dockcraft.config.mts</code> are loaded with Node.js type stripping: 22.18+ or 23.6+; on older versions use <code>dockcraft.config.mjs</code>)
        </li>
        <li>
          <strong>Docker</strong> with the Compose v2 plugin (<code>docker compose</code>) to run the generated files
        </li>
        <li>
          <strong>npm</strong>, <strong>yarn</strong>, or <strong>pnpm</strong> package manager
        </li>
      </ul>

      <h2>Package Manager</h2>

      <p>Choose your preferred package manager:</p>

      {/* Package Manager Tabs */}
      <div className="flex bg-[var(--color-bg-tertiary)] rounded-lg p-1 border border-[var(--color-border)] w-fit mb-6">
        {(['npm', 'yarn', 'pnpm'] as const).map((pm) => (
          <button
            key={pm}
            onClick={() => setPkgManager(pm)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              pkgManager === pm
                ? 'bg-[var(--color-accent)] text-white'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {pm}
          </button>
        ))}
      </div>

      <h3>Install as Project Dependency</h3>

      <p>
        This is the recommended approach for most projects:
      </p>

      <div className="code-block overflow-hidden">
        <div className="code-header">
          <div className="flex items-center gap-3">
            <div className="terminal-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span className="text-sm text-[var(--color-text-muted)] font-mono">
              Terminal
            </span>
          </div>
          <button
            onClick={() => handleCopy(installCommands[pkgManager], 'install')}
            className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            {copied === 'install' ? (
              <>
                <Check size={14} className="text-[var(--color-success)]" />
                <span className="text-[var(--color-success)]">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <div className="p-4 font-mono text-sm">
          <span className="text-[var(--color-text-muted)]">$ </span>
          <span className="text-[var(--color-text-primary)]">
            {installCommands[pkgManager]}
          </span>
        </div>
      </div>

      <h3>Install Globally</h3>

      <p>
        Install globally if you want to use the CLI from anywhere:
      </p>

      <div className="code-block overflow-hidden">
        <div className="code-header">
          <div className="flex items-center gap-3">
            <div className="terminal-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span className="text-sm text-[var(--color-text-muted)] font-mono">
              Terminal
            </span>
          </div>
          <button
            onClick={() => handleCopy(globalInstall[pkgManager], 'global')}
            className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            {copied === 'global' ? (
              <>
                <Check size={14} className="text-[var(--color-success)]" />
                <span className="text-[var(--color-success)]">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <div className="p-4 font-mono text-sm">
          <span className="text-[var(--color-text-muted)]">$ </span>
          <span className="text-[var(--color-text-primary)]">
            {globalInstall[pkgManager]}
          </span>
        </div>
      </div>

      <h2>Using npx (No Installation)</h2>

      <p>
        You can use npx to run commands without installing:
      </p>

      <CodeBlock code={npxUsage} language="bash" filename="Terminal" />

      <div className="my-6 p-4 bg-[var(--color-info)]/10 border border-[var(--color-info)]/30 rounded-xl">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-[var(--color-info)] shrink-0 mt-0.5" />
          <div>
            <p className="text-[var(--color-text-primary)] font-medium">
              Tip: npx is great for quick usage
            </p>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              Use npx when you just want to quickly generate Docker files without adding a dependency to your project.
            </p>
          </div>
        </div>
      </div>

      <h2>As Dev Dependency</h2>

      <p>
        If you only need dockcraft during development:
      </p>

      <CodeBlock code={devDependency} language="bash" filename="Terminal" />

      <h2>Adding NPM Scripts</h2>

      <p>
        Add these scripts to your <code>package.json</code> for convenience:
      </p>

      <CodeBlock code={packageJsonExample} language="json" filename="package.json" />

      <h2>Verify Installation</h2>

      <p>
        After installation, verify it works:
      </p>

      <CodeBlock
        code={`# Check version
dockcraft --version
# @oxog/dockcraft v1.1.0

# Show help
dockcraft --help`}
        language="bash"
        filename="Terminal"
      />

      <h2>What's Next?</h2>

      <p>
        Now that you have @oxog/dockcraft installed, you're ready to generate your first Docker configuration:
      </p>

      <ul>
        <li>
          <a href="/docs/quick-start">Quick Start Guide</a> - Generate your first Docker files
        </li>
        <li>
          <a href="/cli">CLI Reference</a> - Learn all available commands
        </li>
        <li>
          <a href="/docs/config">Configuration</a> - Understand the config file format
        </li>
      </ul>
    </DocsLayout>
  );
}
