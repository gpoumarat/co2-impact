import { Hono } from 'hono';
import { populateCache, cache, entriesCached, totalMappings, getCacheDetails } from '../services/ademe-cache.js';

const ademe = new Hono();

ademe.get('/status', (c) => {
  return c.json({
    populatedAt: cache.populatedAt,
    entriesCached: entriesCached(),
    totalMappings: totalMappings(),
  });
});

ademe.get('/refresh', async (c) => {
  await populateCache();
  return c.json({
    populatedAt: cache.populatedAt,
    entriesCached: entriesCached(),
    totalMappings: totalMappings(),
  });
});

ademe.get('/entries', (c) => {
  const sections = getCacheDetails();
  const totalCached = Object.values(sections).reduce((sum, s) => sum + s.cached.length, 0);
  return c.json({
    populatedAt: cache.populatedAt,
    totalCached,
    sections,
  });
});

export default ademe;
