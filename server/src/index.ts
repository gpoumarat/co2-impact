import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Server } from 'node:http';
import vehicleRoute from './routes/vehicle.js';
import itemRoute from './routes/item.js';
import catalogRoute from './routes/catalog.js';
import ademeRoute from './routes/ademe.js';
import realEstateRoute from './routes/real-estate.js';
import machineryRoute from './routes/machinery.js';
import { populateCache } from './services/ademe-cache.js';
import { Scalar } from '@scalar/hono-api-reference';
import { openApiSpec } from './openapi.js';

const app = new Hono();

app.use('*', cors());

app.get('/api/health', (c) => c.json({ status: 'ok', version: '0.1.0' }));

app.route('/api/vehicle', vehicleRoute);
app.route('/api/item', itemRoute);
app.route('/api/real-estate', realEstateRoute);
app.route('/api/catalog', catalogRoute);
app.route('/api/ademe', ademeRoute);
app.route('/api/machinery', machineryRoute);

app.get('/openapi.json', (c) => c.json(openApiSpec));
app.get('/reference', Scalar({ url: '/openapi.json', pageTitle: 'CO2 Impact API' }));

app.notFound((c) => c.json({ error: 'NOT_FOUND' }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'INTERNAL_ERROR' }, 500);
});

const PORT = Number(process.env['PORT'] ?? 3012);

const server = serve({ fetch: app.fetch, port: PORT }, () => {
  console.log(`Server running on http://localhost:${PORT}`);
}) as unknown as Server;

const shutdown = () => {
  server.closeAllConnections();
  server.close(() => process.exit(0));
};

process.on('SIGINT',  shutdown);
process.on('SIGTERM', shutdown);

// Fire-and-forget at startup — server must start even if ADEME is unreachable
populateCache().catch(err => console.warn('[ADEME] Startup cache failed:', err.message));
