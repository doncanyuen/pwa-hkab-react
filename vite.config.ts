import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const HKAB_URL = 'https://www.hkab.org.hk/ExchangeRateDisplayAction.do';

function hkabApiProxy() {
  return {
    name: 'vite:hkab-api-proxy',
    configureServer(server) {
      server.middlewares.use('/api/hkab-rates', async (req, res, next) => {
        if (req.method !== 'GET') {
          return next();
        }

        try {
          const response = await fetch(HKAB_URL, {
            headers: {
              Accept: 'application/json, text/plain, */*'
            }
          });
          const text = await response.text();
          let json;

          try {
            json = JSON.parse(text);
          } catch (err) {
            const match = text.match(/(\{[\s\S]*\})/);
            if (match) {
              json = JSON.parse(match[1]);
            } else {
              throw new Error('Unable to parse HKAB response');
            }
          }

          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(json));
        } catch (error) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Failed to fetch HKAB data', details: String(error) }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    hkabApiProxy(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'HKAB Exchange Rates',
        short_name: 'HKAB Rates',
        description: 'Fetch Hong Kong AB exchange rates through a proxy endpoint and display mid rates.',
        theme_color: '#1f2937',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    port: 4173
  }
});
