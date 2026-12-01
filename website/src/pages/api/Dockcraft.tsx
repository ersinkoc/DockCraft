import { DocsLayout } from '../../components/layout';
import { CodeBlock } from '../../components/ui';

const signature = `function dockcraft(
  config: DockcraftConfig,
  options?: { dryRun?: boolean }
): Promise<DockcraftResult>`;

const basicExample = `import { dockcraft } from '@oxog/dockcraft';

const result = await dockcraft({
  name: 'my-api',
  app: {
    port: 3000,
  },
});

console.log(result.written);
// ['Dockerfile', 'docker-compose.yml', '.dockerignore', '.env.example']`;

const fullExample = `import { dockcraft } from '@oxog/dockcraft';

const result = await dockcraft({
  name: 'my-api',
  preset: 'express-postgres',

  app: {
    port: 3000,
    node: '20-alpine',
    env: ['JWT_SECRET', 'API_KEY'],
    healthcheck: '/health',
  },

  services: {
    postgres: {
      version: '16',
      database: 'myapp',
    },
    redis: {
      version: '7-alpine',
    },
  },

  output: {
    dir: './',
    files: ['dockerfile', 'compose', 'env'],
    overwrite: true,
  },
});`;

const resultExample = `// DockcraftResult structure
{
  // Map of file name -> content
  files: Map {
    'Dockerfile' => '# Builder stage\\nFROM node:20-alpine AS builder\\n...',
    'docker-compose.yml' => 'services:\\n  app:\\n...',
    '.dockerignore' => '...',
    '.env.example' => '...',
  },

  // Paths written to disk (output.dir joined with the file name)
  written: [
    'Dockerfile',
    'docker-compose.yml',
    '.dockerignore',
    '.env.example',
  ],

  // Resolved configuration (preset merged, defaults and ports applied)
  config: {
    name: 'my-api',
    app: { port: 3000, node: '20-alpine', workdir: '/app', ... },
    services: { postgres: { ... }, redis: { ... } },
    output: { dir: './', files: [...], overwrite: false },
  },
}`;

const dryRunExample = `import { dockcraft } from '@oxog/dockcraft';

const result = await dockcraft(
  {
    name: 'my-api',
    app: { port: 3000 },
    services: { postgres: {} },
  },
  { dryRun: true } // Don't write any files
);

// Access generated content without writing to disk
const dockerfile = result.files.get('Dockerfile');
const compose = result.files.get('docker-compose.yml');

console.log(dockerfile);
console.log(result.written); // []`;

const errorHandlingExample = `import {
  dockcraft,
  DockcraftError,
  ValidationErrorClass,
  PresetNotFoundError,
  ServiceNotFoundError,
  type DockcraftConfig,
} from '@oxog/dockcraft';

declare const config: DockcraftConfig;

try {
  const result = await dockcraft(config);
  console.log('Generated:', result.written);
} catch (error) {
  if (error instanceof ValidationErrorClass) {
    console.error('Configuration validation failed:');
    error.errors.forEach(e => {
      console.error(\`  - \${e.path ?? ''}: \${e.message}\`);
    });
  } else if (error instanceof PresetNotFoundError || error instanceof ServiceNotFoundError) {
    console.error(error.message);
  } else if (error instanceof DockcraftError) {
    console.error(\`\${error.code}: \${error.message}\`);
  } else {
    throw error; // e.g. an error thrown by a plugin's generate()
  }
}`;

export function DockcraftFn() {
  return (
    <DocsLayout type="api">
      <h1>dockcraft()</h1>

      <p>
        The main function that generates Docker files from your configuration. This is the primary entry point for programmatic usage.
      </p>

      <h2>Signature</h2>

      <CodeBlock code={signature} language="typescript" />

      <h2>Parameters</h2>

      <table>
        <thead>
          <tr>
            <th>Parameter</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>config</code></td>
            <td><code>DockcraftConfig</code></td>
            <td>Configuration object defining your Docker setup</td>
          </tr>
        </tbody>
      </table>

      <h2>Returns</h2>

      <p>
        Returns a <code>Promise&lt;DockcraftResult&gt;</code> containing the generated files and metadata.
      </p>

      <h2>Basic Example</h2>

      <CodeBlock code={basicExample} language="typescript" filename="generate.ts" />

      <h2>Full Example</h2>

      <p>
        A complete example with all configuration options:
      </p>

      <CodeBlock code={fullExample} language="typescript" filename="generate.ts" />

      <h2>Result Structure</h2>

      <p>
        The function returns a <code>DockcraftResult</code> object:
      </p>

      <CodeBlock code={resultExample} language="typescript" />

      <h3>Result Properties</h3>

      <table>
        <thead>
          <tr>
            <th>Property</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>files</code></td>
            <td><code>Map&lt;string, string&gt;</code></td>
            <td>Map of filename to file content</td>
          </tr>
          <tr>
            <td><code>written</code></td>
            <td><code>string[]</code></td>
            <td>List of files written to disk</td>
          </tr>
          <tr>
            <td><code>config</code></td>
            <td><code>ResolvedConfig</code></td>
            <td>Fully resolved configuration</td>
          </tr>
        </tbody>
      </table>

      <h2>Dry Run (Preview)</h2>

      <p>
        To preview generated files without writing to disk, pass <code>{'{'} dryRun: true {'}'}</code> as the second argument:
      </p>

      <CodeBlock code={dryRunExample} language="typescript" />

      <h2>Error Handling</h2>

      <p>
        The function throws specific error types for different failure scenarios:
      </p>

      <CodeBlock code={errorHandlingExample} language="typescript" />

      <h3>Error Types</h3>

      <table>
        <thead>
          <tr>
            <th>Error</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>ValidationErrorClass</code></td>
            <td>Configuration validation failed; <code>errors</code> lists every problem</td>
          </tr>
          <tr>
            <td><code>PresetNotFoundError</code></td>
            <td>Specified preset does not exist</td>
          </tr>
          <tr>
            <td><code>ServiceNotFoundError</code></td>
            <td>A service without <code>image</code> is neither built-in nor provided by a plugin</td>
          </tr>
          <tr>
            <td><code>ConfigError</code></td>
            <td>Invalid plugin output (unsafe path, or it would replace a generated file)</td>
          </tr>
          <tr>
            <td><code>NoPortAvailableError</code></td>
            <td>No free host port for <code>'auto'</code> or a port range</td>
          </tr>
          <tr>
            <td><code>FileWriteError</code></td>
            <td>A file could not be written; <code>cause</code> is the file system error</td>
          </tr>
        </tbody>
      </table>

      <h2>Behavior</h2>

      <ul>
        <li>
          <strong>Preset Resolution</strong>: If a preset is specified, it's merged with provided config
        </li>
        <li>
          <strong>Default Values</strong>: Missing optional fields are filled with sensible defaults
        </li>
        <li>
          <strong>Port Resolution</strong>: If <code>port: 'auto'</code> is used, an available port is found
        </li>
        <li>
          <strong>Connection Strings</strong>: Generated automatically for all services
        </li>
        <li>
          <strong>File Overwrite</strong>: By default, existing files are skipped (not listed in <code>written</code>) unless <code>output.overwrite: true</code>
        </li>
      </ul>

      <h2>See Also</h2>

      <ul>
        <li><a href="/api/define-config">defineConfig()</a> - Type-safe configuration helper</li>
        <li><a href="/api/types">Type Definitions</a> - Complete type definitions</li>
        <li><a href="/docs/config">Configuration Guide</a> - Configuration options explained</li>
      </ul>
    </DocsLayout>
  );
}
