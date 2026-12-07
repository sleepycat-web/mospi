import { createRequire } from 'node:module';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const require = createRequire(import.meta.url);

/**
 * Dev only: serve /data.json by running the Vercel function api/data.js in-process,
 * so `npm run dev` shows live MoSPI data exactly as production does. Production uses
 * the vercel.json rewrite (/data.json -> /api/data) instead.
 */
function mospiApi(): Plugin {
  return {
    name: 'mospi-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (url !== '/data.json' && url !== '/api/data') return next();
        const file = require.resolve('./api/data.js');
        delete require.cache[file]; // pick up edits to api/data.js without a restart
        const handler = require(file);
        const vercelRes = {
          setHeader: (k: string, v: string) => res.setHeader(k, v),
          status(code: number) {
            res.statusCode = code;
            return vercelRes;
          },
          send: (body: string) => res.end(body),
        };
        Promise.resolve(handler(req, vercelRes)).catch((e: unknown) => {
          res.statusCode = 500;
          res.end(String(e));
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mospiApi()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
