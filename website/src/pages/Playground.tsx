import { useState, useEffect, useMemo, Suspense } from 'react';
import { Download, Copy, Check, RefreshCw, Sparkles, FileCode, Layers, FileText, Shield } from 'lucide-react';
import { Button, Badge } from '../components/ui';
// The real generator from this repository (built package, see vite.config.ts)
import { dockcraft, type DockcraftConfig } from '@oxog/dockcraft';

// Lazy load Monaco Editor
import Editor from '@monaco-editor/react';

const defaultConfig = `{
  "name": "my-api",
  "app": {
    "port": 3000,
    "node": "20-alpine",
    "healthcheck": "/health"
  },
  "services": {
    "postgres": {
      "version": "16",
      "database": "myapp"
    },
    "redis": {
      "version": "7-alpine"
    }
  }
}`;

const presetConfigs: Record<string, string> = {
  'express-postgres': `{
  "name": "express-api",
  "preset": "express-postgres"
}`,
  'express-postgres-redis': `{
  "name": "express-api",
  "preset": "express-postgres-redis"
}`,
  'express-mongo': `{
  "name": "express-api",
  "preset": "express-mongo"
}`,
  'node-minimal': `{
  "name": "node-app",
  "preset": "node-minimal"
}`,
};

type OutputTab = 'dockerfile' | 'compose' | 'env' | 'dockerignore';

const outputFiles: Record<OutputTab, string> = {
  dockerfile: 'Dockerfile',
  compose: 'docker-compose.yml',
  env: '.env.example',
  dockerignore: '.dockerignore',
};

const tabs: { id: OutputTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  { id: 'dockerfile', label: 'Dockerfile', icon: FileCode },
  { id: 'compose', label: 'docker-compose.yml', icon: Layers },
  { id: 'env', label: '.env.example', icon: FileText },
  { id: 'dockerignore', label: '.dockerignore', icon: Shield },
];

function EditorLoading() {
  return (
    <div className="h-full flex items-center justify-center bg-[var(--color-bg-code)]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-[var(--color-text-muted)]">Loading editor...</span>
      </div>
    </div>
  );
}

export function Playground() {
  const [config, setConfig] = useState(defaultConfig);
  const [result, setResult] = useState<{ files: Map<string, string> | null; error: string | null }>({
    files: null,
    error: null,
  });
  const [activeTab, setActiveTab] = useState<OutputTab>('dockerfile');
  const [copied, setCopied] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>('');

  const parsed = useMemo((): DockcraftConfig | null => {
    try {
      return JSON.parse(config) as DockcraftConfig;
    } catch {
      return null;
    }
  }, [config]);

  // Run the actual @oxog/dockcraft generator (dry run: nothing is written)
  useEffect(() => {
    if (!parsed) return;
    let cancelled = false;
    dockcraft(parsed, { dryRun: true }).then(
      (generated) => {
        if (!cancelled) setResult({ files: generated.files, error: null });
      },
      (e: unknown) => {
        if (!cancelled) setResult({ files: null, error: e instanceof Error ? e.message : String(e) });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [parsed]);

  const files = parsed ? result.files : null;
  const error = parsed ? result.error : 'Invalid JSON configuration';

  // With output.dir set to a subdirectory the ignore file is Dockerfile.dockerignore
  const fileName = (tab: OutputTab): string =>
    tab === 'dockerignore' && files?.has('Dockerfile.dockerignore') ? 'Dockerfile.dockerignore' : outputFiles[tab];

  const getOutput = (): string => {
    if (!files) return '// Invalid configuration - see the message below the editor';
    return files.get(fileName(activeTab)) ?? '';
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(getOutput());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setConfig(defaultConfig);
    setSelectedPreset('');
  };

  const handlePresetChange = (preset: string) => {
    if (preset && presetConfigs[preset]) {
      setConfig(presetConfigs[preset]);
      setSelectedPreset(preset);
    }
  };

  const handleDownload = () => {
    const output = getOutput();
    const filename = fileName(activeTab);

    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    if (!files) return;

    files.forEach((content, name) => {
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-[var(--color-border)]">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent)]/5 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-cyan)] flex items-center justify-center">
                  <Sparkles size={20} className="text-white" />
                </div>
                <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
                  Playground
                </h1>
                <Badge variant="docker">Interactive</Badge>
              </div>
              <p className="text-[var(--color-text-secondary)] max-w-xl">
                Edit the configuration and see the files @oxog/dockcraft 1.3.0 generates, produced in your browser by the package's own generator (dry run). Download individual files or all at once.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedPreset}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="px-4 py-2.5 bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-xl text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
              >
                <option value="">Load preset...</option>
                <option value="express-postgres">Express + PostgreSQL</option>
                <option value="express-postgres-redis">Express + PostgreSQL + Redis</option>
                <option value="express-mongo">Express + MongoDB</option>
                <option value="node-minimal">Minimal (No services)</option>
              </select>
              <Button
                variant="secondary"
                onClick={handleDownloadAll}
                icon={<Download size={16} />}
                disabled={!files}
              >
                Download All
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
                <h2 className="text-sm font-semibold text-[var(--color-text-primary)] uppercase tracking-wider">
                  Configuration
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                icon={<RefreshCw size={14} />}
              >
                Reset
              </Button>
            </div>
            <div className="ide-window flex-1">
              <div className="ide-titlebar">
                <div className="terminal-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="text-xs text-[var(--color-text-muted)] font-mono">
                  dockcraft.config.json
                </span>
                <div className="w-16" />
              </div>
              <div className="h-[500px]">
                <Suspense fallback={<EditorLoading />}>
                  <Editor
                    height="100%"
                    defaultLanguage="json"
                    value={config}
                    onChange={(value) => setConfig(value || '')}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      lineNumbers: 'on',
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      padding: { top: 16, bottom: 16 },
                      renderLineHighlight: 'all',
                      cursorBlinking: 'smooth',
                      smoothScrolling: true,
                    }}
                  />
                </Suspense>
              </div>
              {error && (
                <div className="px-4 py-3 bg-[var(--color-error)]/10 border-t border-[var(--color-error)]/30 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[var(--color-error)]" />
                  <span className="text-sm text-[var(--color-error)]">{error}</span>
                </div>
              )}
              {!error && files && (
                <div className="px-4 py-3 bg-[var(--color-success)]/10 border-t border-[var(--color-success)]/30 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[var(--color-success)]" />
                  <span className="text-sm text-[var(--color-success)]">Valid configuration</span>
                </div>
              )}
            </div>
          </div>

          {/* Output Panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
                <h2 className="text-sm font-semibold text-[var(--color-text-primary)] uppercase tracking-wider">
                  Generated Output
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  icon={copied ? <Check size={14} className="text-[var(--color-success)]" /> : <Copy size={14} />}
                  disabled={!files}
                >
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  icon={<Download size={14} />}
                  disabled={!files}
                >
                  Download
                </Button>
              </div>
            </div>
            <div className="ide-window flex-1">
              <div className="ide-titlebar">
                <div className="terminal-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <span className="text-xs text-[var(--color-text-muted)]">
                  Generated Files
                </span>
                <div className="w-16" />
              </div>
              <div className="ide-tabs">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`ide-tab flex items-center gap-2 ${activeTab === tab.id ? 'active' : ''}`}
                    >
                      <Icon size={14} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <div className="h-[456px]">
                <Suspense fallback={<EditorLoading />}>
                  <Editor
                    height="100%"
                    language={activeTab === 'compose' || activeTab === 'env' ? 'yaml' : 'dockerfile'}
                    value={getOutput()}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                      lineNumbers: 'on',
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      readOnly: true,
                      padding: { top: 16, bottom: 16 },
                      renderLineHighlight: 'none',
                      smoothScrolling: true,
                    }}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 p-6 glass rounded-2xl">
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-6 flex items-center gap-2">
            <Sparkles size={20} className="text-[var(--color-warning-light)]" />
            Configuration Tips
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <h4 className="font-medium text-[var(--color-accent-light)]">Services</h4>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                Add <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">postgres</code>, <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">redis</code>, <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">mongo</code>, or <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">mysql</code> to the services object.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-[var(--color-accent-light)]">Ports</h4>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                Set <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">app.port</code> to your desired application port. Default is 3000.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-[var(--color-accent-light)]">Health Check</h4>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                Add <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">app.healthcheck</code> with your health endpoint path for container health monitoring.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-[var(--color-accent-light)]">Node Version</h4>
              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                Set <code className="px-1.5 py-0.5 bg-[var(--color-bg-elevated)] rounded text-[var(--color-cyan-light)]">app.node</code> to specify Node.js version. Alpine images are recommended.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
