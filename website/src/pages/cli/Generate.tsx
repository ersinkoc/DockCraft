import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const basicUsage = `# Generate from dockcraft.config.ts
dockcraft generate

# Generate with custom config file
dockcraft generate --config custom.config.ts

# Force overwrite existing files
dockcraft generate --force

# Preview without writing (dry run)
dockcraft generate --dry-run`;

const helpOutput = `Usage: dockcraft generate [options]

Generate Docker files from configuration

Options:
  --config <file>     Config file path (default: dockcraft.config.ts)
  --dry-run           Preview without writing files
  --force             Overwrite existing files
  --output <dir>      Output directory
  --help, -h          Show help`;

const dryRunExample = `$ dockcraft generate --dry-run

Dry run mode - no files will be written

Generated files:
┌─────────────────────┬───────────┐
│ File                │ Size      │
├─────────────────────┼───────────┤
│ Dockerfile          │ 1.2 KB    │
│ docker-compose.yml  │ 1.8 KB    │
│ .dockerignore       │ 256 B     │
│ .env.example        │ 512 B     │
│ Makefile            │ 1.1 KB    │
└─────────────────────┴───────────┘

Run without --dry-run to write files.`;

const generateOutput = `$ dockcraft generate

✓ Generated Dockerfile
✓ Generated docker-compose.yml
✓ Generated .dockerignore
✓ Generated .env.example
✓ Generated Makefile

5 files generated successfully.

Next steps:
  docker-compose up -d    Start services
  docker-compose logs -f  View logs`;

const forceExample = `# By default, existing files are not overwritten
$ dockcraft generate
! Skipped Dockerfile (already exists)
✓ Generated docker-compose.yml
! Skipped .dockerignore (already exists)

# Use --force to overwrite
$ dockcraft generate --force
✓ Generated Dockerfile (overwritten)
✓ Generated docker-compose.yml
✓ Generated .dockerignore (overwritten)`;

const outputDirExample = `# Generate to a specific directory
dockcraft generate --output ./docker

# Creates:
# ./docker/Dockerfile
# ./docker/docker-compose.yml
# ./docker/.dockerignore
# ./docker/.env.example`;

export function Generate() {
  return (
    <DocsLayout type="cli">
      <h1>generate</h1>

      <p>
        Generate Docker files from your configuration file. This command reads <code>dockcraft.config.ts</code> and creates all the necessary Docker-related files.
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
            <td><code>Makefile</code></td>
            <td>Convenient Docker commands</td>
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
        <li><code>dockcraft.config.js</code></li>
        <li><code>dockcraft.config.mjs</code></li>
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
            <td>General error</td>
          </tr>
          <tr>
            <td><code>2</code></td>
            <td>Config file not found</td>
          </tr>
          <tr>
            <td><code>3</code></td>
            <td>Validation error</td>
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
