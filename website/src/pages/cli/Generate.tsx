import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const basicUsage = `# Generate from dockcraft.config.{ts,mts,js,mjs,cjs}
dockcraft generate

# Generate with custom config file
dockcraft generate --config custom.config.mjs

# Force overwrite existing files
dockcraft generate --force

# Preview without writing (dry run)
dockcraft generate --dry-run`;

const helpOutput = `USAGE:
  dockcraft generate [options]

OPTIONS:
  --config <file>     Config file path (default: first of dockcraft.config.{ts,mts,js,mjs,cjs})
  --dry-run           Preview without writing
  --force             Overwrite existing files
  --output <dir>      Output directory`;

const dryRunExample = `$ dockcraft generate --dry-run

Dockcraft Generate
==================

Loading config from: /home/me/my-api/dockcraft.config.mts

Preview (dry-run mode):

File: Dockerfile
──────────────────────────────────────────────────
# Builder stage
FROM node:20-alpine AS builder
...
──────────────────────────────────────────────────

File: docker-compose.yml
──────────────────────────────────────────────────
services:
...`;

const generateOutput = `$ dockcraft generate

Dockcraft Generate
==================

Loading config from: /home/me/my-api/dockcraft.config.mts
✓ Generated 4 files:
  • Dockerfile
  • docker-compose.yml
  • .dockerignore
  • .env.example

✓ Done! Run "docker compose up -d" to start services`;

const forceExample = `# By default, existing files are not overwritten
$ dockcraft generate
...
✓ Generated 0 files:
ℹ Skipped 4 existing file(s); use --force to overwrite them.

# Use --force to overwrite
$ dockcraft generate --force
...
✓ Generated 4 files:
  • Dockerfile
  • docker-compose.yml
  • .dockerignore
  • .env.example`;

const outputDirExample = `# Generate to a specific directory
dockcraft generate --output ./docker

# Creates:
# ./docker/Dockerfile
# ./docker/docker-compose.yml
# ./docker/Dockerfile.dockerignore
# ./docker/.env.example

# The compose file builds from the project root:
#   build:
#     context: ..
#     dockerfile: docker/Dockerfile
# Docker only reads .dockerignore from the context root, so the ignore file is
# the Dockerfile-specific docker/Dockerfile.dockerignore (read by BuildKit).
docker compose -f docker/docker-compose.yml up -d`;

export function Generate() {
  return (
    <DocsLayout type="cli">
      <h1>generate</h1>

      <p>
        Generate Docker files from your configuration file. This command loads the first of <code>dockcraft.config.ts</code>, <code>.mts</code>, <code>.js</code>, <code>.mjs</code>, <code>.cjs</code> in the current directory (its default export) and writes the Docker-related files.
      </p>

      <h2>Usage</h2>

      <CodeBlock code={basicUsage} language="bash" filename="Terminal" />

      <h2>Options</h2>

      <CodeBlock code={helpOutput} language="text" filename="dockcraft generate --help" />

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
            <td><code>--config &lt;file&gt;</code></td>
            <td>string</td>
            <td>Path to config file</td>
          </tr>
          <tr>
            <td><code>--dry-run</code></td>
            <td>boolean</td>
            <td>Preview without writing</td>
          </tr>
          <tr>
            <td><code>--force</code></td>
            <td>boolean</td>
            <td>Overwrite existing files</td>
          </tr>
          <tr>
            <td><code>--output &lt;dir&gt;</code></td>
            <td>string</td>
            <td>Output directory</td>
          </tr>
        </tbody>
      </table>

      <h2>Generated Files</h2>

      <p>
        By default, the following files are generated:
      </p>

      <table>
        <thead>
          <tr>
            <th>File</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>Dockerfile</code></td>
            <td>Multi-stage production build</td>
          </tr>
          <tr>
            <td><code>docker-compose.yml</code></td>
            <td>Service orchestration</td>
          </tr>
          <tr>
            <td><code>.dockerignore</code></td>
            <td>Build context optimization</td>
          </tr>
          <tr>
            <td><code>.env.example</code></td>
            <td>Environment variable template</td>
          </tr>
          <tr>
            <td><code>Makefile</code>, <code>docker-*.sh</code></td>
            <td>Opt-in: add <code>'makefile'</code> / <code>'scripts'</code> to <code>output.files</code></td>
          </tr>
        </tbody>
      </table>

      <h2>Example Output</h2>

      <CodeBlock code={generateOutput} language="text" filename="Terminal" />

      <h2>Dry Run Mode</h2>

      <p>
        Use <code>--dry-run</code> to preview what would be generated without writing files:
      </p>

      <CodeBlock code={dryRunExample} language="text" filename="Terminal" />

      <h2>Force Overwrite</h2>

      <p>
        By default, existing files are not overwritten. Use <code>--force</code> to replace them:
      </p>

      <CodeBlock code={forceExample} language="text" filename="Terminal" />

      <h2>Custom Output Directory</h2>

      <p>
        Generate files to a specific directory:
      </p>

      <CodeBlock code={outputDirExample} language="bash" filename="Terminal" />

      <h2>Configuration File Location</h2>

      <p>
        The command looks for configuration files in this order:
      </p>

      <ol>
        <li><code>dockcraft.config.ts</code></li>
        <li><code>dockcraft.config.mts</code></li>
        <li><code>dockcraft.config.js</code></li>
        <li><code>dockcraft.config.mjs</code></li>
        <li><code>dockcraft.config.cjs</code></li>
      </ol>

      <p>
        Or specify a custom path:
      </p>

      <CodeBlock
        code={`dockcraft generate --config ./configs/docker.config.ts`}
        language="bash"
        filename="Terminal"
      />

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
            <td>Any error: no or invalid config, validation error, unknown command</td>
          </tr>
        </tbody>
      </table>

      <h2>See Also</h2>

      <ul>
        <li><a href="/cli/init">init</a> - Create configuration file</li>
        <li><a href="/docs/config">Configuration</a> - Configuration options</li>
        <li><a href="/docs/output">Output Files</a> - Generated file details</li>
      </ul>
    </DocsLayout>
  );
}
