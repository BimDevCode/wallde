import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const LAYOUT = fileURLToPath(new URL('./layout.json', import.meta.url));
const LIMIT = 2_000_000;

/**
 * layout.json in the project root is the arrangement the app opens with. The development server
 * hands it to the page and lets the page write it back, so a layout made in the browser can be
 * committed with the project; a build copies it into the output. Without the file both answer
 * `null` and the app falls back to its sample layout.
 */
function projectLayout(): Plugin {
  const current = () => (existsSync(LAYOUT) ? readFileSync(LAYOUT, 'utf8') : 'null\n');
  return {
    name: 'project-layout',
    configureServer(server) {
      server.middlewares.use('/layout.json', (req, res) => {
        const send = (status: number, body = '') => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        };
        if (req.method === 'GET') return send(200, current());
        if (req.method !== 'PUT') return send(405);

        // Writing a file is only for the page this server serves, opened on this computer: not for
        // another site in the same browser, nor for another machine on the network.
        const host = String(req.headers.host ?? '');
        const name = host.replace(/:\d+$/, '');
        const local = name === 'localhost' || name === '127.0.0.1' || name === '[::1]' || name.endsWith('.localhost');
        const origin = req.headers.origin;
        const ownPage = (!origin || origin === `http://${host}` || origin === `https://${host}`)
          && (req.headers['sec-fetch-site'] ?? 'same-origin') === 'same-origin';
        const json = String(req.headers['content-type'] ?? '').startsWith('application/json');
        if (!local || !ownPage || !json) return send(403);

        let body = '';
        let done = false;
        req.setEncoding('utf8');
        req.on('data', (chunk: string) => {
          if (done) return;
          body += chunk;
          if (body.length > LIMIT) {
            done = true;
            send(413);
          }
        });
        req.on('end', () => {
          if (done) return;
          done = true;
          try {
            const parsed: unknown = JSON.parse(body);
            if (!parsed || typeof parsed !== 'object' || (parsed as { format?: unknown }).format !== 'botanika-layout') return send(400);
          } catch {
            return send(400);
          }
          try {
            // Written beside the file and moved into place, so a failed write never leaves half a layout.
            writeFileSync(`${LAYOUT}.tmp`, body.endsWith('\n') ? body : `${body}\n`);
            renameSync(`${LAYOUT}.tmp`, LAYOUT);
            send(204);
          } catch {
            send(500);
          }
        });
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'layout.json', source: current() });
    },
  };
}

export default defineConfig({
  plugins: [react(), projectLayout()],
  server: { port: 5173, strictPort: false },
});
