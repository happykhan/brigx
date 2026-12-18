import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'
import { readFileSync } from 'fs'
import { execFileSync } from 'node:child_process'
import { visibleHits } from './lib/rendering/visibleHits'
import type { ResultSnapshot } from './lib/resultSnapshot'
const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'))

function buildCommit(): string | null {
  const provided = process.env.BRIGX_BUILD_COMMIT || process.env.CF_PAGES_COMMIT_SHA
  if (provided) {
    if (!/^[a-f0-9]{40}$/i.test(provided)) throw new Error('Expected a full Git commit SHA for this build')
    return provided.toLowerCase()
  }
  try {
    return execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return null // Source archives may have no Git metadata.
  }
}

// The interactive landing figure needs the painted arcs, not the full editor session.
function landingFigure() {
  const { result }: { result: ResultSnapshot } = JSON.parse(
    readFileSync('public/examples/ecoli-comparison.brigx-session.json', 'utf8'),
  )
  for (const ring of result.plot.rings) {
    ring.hits = visibleHits(ring.hits)
    delete ring.alignmentOutput
  }
  return JSON.stringify(result)
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'landing-figure',
      configureServer(server) {
        server.middlewares.use('/examples/landing.json', (_req, res) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(landingFigure())
        })
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'examples/landing.json', source: landingFigure() })
      },
    },
    react(),
    {
      name: 'manual-directory-index',
      configureServer(server) {
        // Serve Zensical's directory URLs before Vite's SPA fallback.
        server.middlewares.use((request, _response, next) => {
          if (request.url?.startsWith('/docs/')) {
            request.url = request.url.replace(/\/(?=\?|$)/, '/index.html')
          }
          next()
        })
      },
    },
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, '.'),
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_COMMIT__: JSON.stringify(buildCommit()),
  },
  optimizeDeps: {
    // The parser imports pako from a worker. Optimise it at server startup so
    // the first reference upload does not invalidate the development graph.
    include: ['pako'],
  },
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2020',
    outDir: 'out',
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // Several integration tests intentionally parse 5-6 Mbp real genome
    // fixtures. Leave enough headroom when CI runs those files in parallel.
    testTimeout: 15_000,
    hookTimeout: 30_000,
    include: ['**/__tests__/**/*.{ts,tsx}', '**/*.{spec,test}.{ts,tsx}'],
    exclude: ['**/node_modules/**', '**/tests/e2e/**'],
    alias: {
      '@': resolve(__dirname, '.'),
    },
  },
})
