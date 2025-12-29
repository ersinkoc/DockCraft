import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen, FileCode, Zap, Cog } from 'lucide-react';
import { DocsLayout } from '../../components/layout';
import { CodeBlock, CardTitle, CardDescription } from '../../components/ui';

const installGlobal = `# Install globally
npm install -g @oxog/dockcraft

# Or use with npx
npx @oxog/dockcraft`;

const helpOutput = `Usage: dockcraft <command> [options]

Commands:
  init        Initialize Docker configuration
  generate    Generate Docker files from config
  ports       Port availability utilities
  presets     List and inspect presets

Options:
  --version   Show version
  --help      Show help`;

const commands = [
  {
    icon: FolderOpen,
    name: 'init',
    description: 'Initialize a new Docker configuration with interactive wizard or preset',
    path: '/cli/init',
  },
  {
    icon: FileCode,
    name: 'generate',
    description: 'Generate Docker files from existing configuration file',
    path: '/cli/generate',
  },
  {
    icon: Zap,
    name: 'ports',
    description: 'Check port availability and find available ports',
    path: '/cli/ports',
  },
  {
    icon: Cog,
    name: 'presets',
    description: 'List available presets and view their details',
    path: '/cli/presets',
  },
];

const quickExamples = `# Initialize with interactive wizard
dockcraft init

# Initialize with preset
dockcraft init --preset express-postgres-redis

# Generate from config file
dockcraft generate

# Generate with force overwrite
dockcraft generate --force

# Check if port is available
dockcraft ports --check 3000,5432

# List presets
dockcraft presets`;

export function CLIOverview() {
  return (
    <DocsLayout type="cli">
      <h1>CLI Reference</h1>

      <p>
        @oxog/dockcraft provides a full-featured command-line interface for generating Docker configurations. You can use it with npx or install it globally.
      </p>

      <h2>Installation</h2>

      <CodeBlock code={installGlobal} language="bash" filename="Terminal" />

      <h2>Usage</h2>

      <CodeBlock code={helpOutput} language="text" filename="dockcraft --help" />

      <h2>Commands</h2>

      <div className="grid gap-4 my-6">
        {commands.map((command) => {
          const Icon = command.icon;
          return (
            <Link
              key={command.path}
              to={command.path}
              className="card flex items-center gap-4 group"
            >
              <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center shrink-0 group-hover:bg-[var(--color-accent)]/20 transition-colors">
                <Icon size={20} className="text-[var(--color-accent)]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-mono">{command.name}</CardTitle>
                  <ArrowRight size={16} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors" />
                </div>
                <CardDescription>{command.description}</CardDescription>
              </div>
            </Link>
          );
        })}
      </div>

      <h2>Quick Examples</h2>

      <CodeBlock code={quickExamples} language="bash" filename="Terminal" />

      <h2>Global Options</h2>

      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>--version, -v</code></td>
            <td>Show version number</td>
          </tr>
          <tr>
            <td><code>--help, -h</code></td>
            <td>Show help for command</td>
          </tr>
        </tbody>
      </table>

      <h2>Configuration File</h2>

      <p>
        By default, the CLI looks for a configuration file in this order:
      </p>

      <ol>
        <li><code>dockcraft.config.ts</code></li>
        <li><code>dockcraft.config.js</code></li>
        <li><code>dockcraft.config.mjs</code></li>
      </ol>

      <p>
        You can specify a custom path with the <code>--config</code> option.
      </p>

      <h2>Exit Codes</h2>

      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>0</code></td>
            <td>Success</td>
          </tr>
          <tr>
            <td><code>1</code></td>
            <td>General error</td>
          </tr>
          <tr>
            <td><code>2</code></td>
            <td>Configuration error</td>
          </tr>
          <tr>
            <td><code>3</code></td>
            <td>Validation error</td>
          </tr>
        </tbody>
      </table>
    </DocsLayout>
  );
}
