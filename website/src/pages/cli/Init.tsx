import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const basicUsage = `# Start interactive wizard
dockcraft init

# Initialize with preset
dockcraft init --preset express-postgres-redis

# Initialize with options (skip wizard)
dockcraft init --name my-api --port 3000 --services postgres,redis --yes`;

const helpOutput = `USAGE:
  dockcraft init [options]

OPTIONS:
  --preset <name>     Use a preset configuration
  --name <name>       Project name
  --port <port>       App port
  --services <list>   Comma-separated service list
  --output <dir>      Directory to write dockcraft.config.mts to
  --force             Overwrite an existing config file
  -y, --yes           Skip prompts, use defaults (required without a terminal)`;

const wizardExample = `$ dockcraft init
Dockcraft Init
==============
Project name (my-project): my-api
App port (3000):
Output directory (./):
ℹ Creating config for "my-api"
Use a preset? (y/N): n

Select services:
  (comma-separated, e.g., 1,3,5)
  1. postgres
  2. mysql
  3. mongo
  4. redis

Select (1-4): 1,4
✓ Config file created: dockcraft.config.mts
ℹ Run "dockcraft generate" to generate Docker files`;

const presetExample = `# Initialize with express-postgres-redis preset
dockcraft init --preset express-postgres-redis

# The config references the preset, which provides:
# - app: port 3000, node 20-alpine, npm run build / npm start, healthcheck /health
# - PostgreSQL 16
# - Redis 7-alpine`;

const nonInteractive = `# Fully non-interactive initialization
dockcraft init \\
  --name my-api \\
  --port 3000 \\
  --services postgres,redis \\
  --yes

# --yes answers every remaining prompt with its default.
# Without a terminal (CI, piped stdin) and without --yes, init cannot prompt:
$ dockcraft init < /dev/null
✗ Cannot ask "Project name": stdin is not a terminal. Run "dockcraft init" in a terminal, or pass -y/--yes to use the defaults (and --name, --port, --preset, --services, --output to set values).
# (exit code 1, nothing written)`;

const outputExample = `$ dockcraft init --preset express-postgres --name my-api --yes
Dockcraft Init
==============
ℹ Creating config for "my-api"
✓ Config file created: dockcraft.config.mts
ℹ Run "dockcraft generate" to generate Docker files

// dockcraft.config.mts
import type { DockcraftConfig } from '@oxog/dockcraft';

export default {
  name: "my-api",
  preset: "express-postgres",
  app: {
    port: 3000,
  },
} satisfies DockcraftConfig;`;

export function Init() {
  return (
    <DocsLayout type="cli">
      <h1>init</h1>

      <p>
        Initialize a new Docker configuration for your project. This command creates a <code>dockcraft.config.mts</code> file with your settings. It refuses to overwrite an existing config unless you pass <code>--force</code>.
      </p>

      <h2>Usage</h2>

      <CodeBlock code={basicUsage} language="bash" filename="Terminal" />

      <h2>Options</h2>

      <CodeBlock code={helpOutput} language="text" filename="dockcraft init --help" />

      <h3>Option Details</h3>

      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>--preset &lt;name&gt;</code></td>
            <td>string</td>
            <td>Use a preset configuration as base</td>
          </tr>
          <tr>
            <td><code>--name &lt;name&gt;</code></td>
            <td>string</td>
            <td>Project name (default: directory name)</td>
          </tr>
          <tr>
            <td><code>--port &lt;port&gt;</code></td>
            <td>number</td>
            <td>Application port (default: 3000)</td>
          </tr>
          <tr>
            <td><code>--services &lt;list&gt;</code></td>
            <td>string</td>
            <td>Comma-separated list of services</td>
          </tr>
          <tr>
            <td><code>--yes, -y</code></td>
            <td>boolean</td>
            <td>Skip prompts, use defaults (required when stdin is not a terminal, unless every value is given)</td>
          </tr>
          <tr>
            <td><code>--output &lt;dir&gt;</code></td>
            <td>string</td>
            <td>Directory to write <code>dockcraft.config.mts</code> to (default: current)</td>
          </tr>
          <tr>
            <td><code>--force</code></td>
            <td>boolean</td>
            <td>Overwrite an existing config file</td>
          </tr>
        </tbody>
      </table>

      <h2>Interactive Wizard</h2>

      <p>
        Running <code>dockcraft init</code> without options starts an interactive wizard:
      </p>

      <CodeBlock code={wizardExample} language="text" filename="Terminal" />

      <p>
        The wizard asks about:
      </p>

      <ul>
        <li>Project name (default: directory name)</li>
        <li>Application port</li>
        <li>Output directory for the config file</li>
        <li>Whether to use a preset (then which one)</li>
        <li>Otherwise, services to include (postgres, mysql, mongo, redis)</li>
      </ul>

      <h2>Using Presets</h2>

      <p>
        Use the <code>--preset</code> flag to start with a pre-configured setup:
      </p>

      <CodeBlock code={presetExample} language="bash" filename="Terminal" />

      <p>
        Available presets:
      </p>

      <ul>
        <li><code>express-postgres</code></li>
        <li><code>express-postgres-redis</code></li>
        <li><code>express-mongo</code></li>
        <li><code>express-mongo-redis</code></li>
        <li><code>express-mysql</code></li>
        <li><code>express-mysql-redis</code></li>
        <li><code>fastify-postgres</code></li>
        <li><code>fastify-postgres-redis</code></li>
        <li><code>nest-postgres</code></li>
        <li><code>nest-mongo</code></li>
        <li><code>node-minimal</code></li>
      </ul>

      <h2>Non-Interactive Mode</h2>

      <p>
        For CI/CD or scripting, use <code>--yes</code> to skip all prompts:
      </p>

      <CodeBlock code={nonInteractive} language="bash" filename="Terminal" />

      <h2>Output</h2>

      <p>
        The command creates a TypeScript configuration file:
      </p>

      <CodeBlock code={outputExample} language="text" filename="Terminal" />

      <h2>Examples</h2>

      <h3>Express with PostgreSQL and Redis</h3>

      <CodeBlock
        code={`dockcraft init --preset express-postgres-redis`}
        language="bash"
        filename="Terminal"
      />

      <h3>Custom Configuration</h3>

      <CodeBlock
        code={`dockcraft init --name api-server --port 8080 --services postgres,redis,mongo`}
        language="bash"
        filename="Terminal"
      />

      <h3>Minimal Setup</h3>

      <CodeBlock
        code={`dockcraft init --preset node-minimal --yes`}
        language="bash"
        filename="Terminal"
      />

      <h2>Next Steps</h2>

      <p>
        After initialization, generate your Docker files:
      </p>

      <CodeBlock
        code={`dockcraft generate`}
        language="bash"
        filename="Terminal"
      />

      <h2>See Also</h2>

      <ul>
        <li><a href="/cli/generate">generate</a> - Generate Docker files</li>
        <li><a href="/cli/presets">presets</a> - List available presets</li>
        <li><a href="/docs/config">Configuration</a> - Configuration options</li>
      </ul>
    </DocsLayout>
  );
}
