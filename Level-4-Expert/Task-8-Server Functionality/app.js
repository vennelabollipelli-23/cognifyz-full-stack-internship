const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-memory TTL cache (30 seconds)
const cacheStore = new Map();
const TTL_MS = 30 * 1000;

function getCached(key) {
  const entry = cacheStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cacheStore.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value, ttlMs = TTL_MS) {
  cacheStore.set(key, {
    value,
    expiresAt: Date.now() + ttlMs
  });
}

// Request logger middleware (keeps last 25 requests in memory)
const recentLogs = [];
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    recentLogs.unshift({
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toLocaleTimeString()
    });
    if (recentLogs.length > 25) {
      recentLogs.pop();
    }
  });
  next();
});

const catalogItems = [
  { id: 1, name: 'Express Middleware Pipeline', category: 'Backend', latencyMs: 120 },
  { id: 2, name: 'In-Memory TTL Cache Strategy', category: 'Performance', latencyMs: 150 },
  { id: 3, name: 'Structured Error Boundaries', category: 'Reliability', latencyMs: 110 }
];

async function computeReport(filterCategory = 'All') {
  const cacheKey = `report:${filterCategory}`;
  const cached = getCached(cacheKey);
  if (cached) {
    return { ...cached, cacheStatus: 'HIT' };
  }

  // Simulate heavier server work on cache MISS
  await new Promise((resolve) => setTimeout(resolve, 180));

  const items =
    filterCategory && filterCategory !== 'All'
      ? catalogItems.filter((item) => item.category === filterCategory)
      : catalogItems;

  const payload = {
    generatedAt: new Date().toISOString(),
    filterCategory,
    count: items.length,
    items
  };

  setCached(cacheKey, payload);
  return { ...payload, cacheStatus: 'MISS' };
}

app.get('/', async (req, res, next) => {
  try {
    const category = (req.query.category || 'All').trim();
    const report = await computeReport(category);
    res.render('index', {
      category,
      report,
      logs: recentLogs.slice(0, 10),
      cacheSize: cacheStore.size
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/report', async (req, res, next) => {
  try {
    const category = (req.query.category || 'All').trim();
    const report = await computeReport(category);
    res.json({ ok: true, report });
  } catch (err) {
    next(err);
  }
});

app.post('/api/cache/clear', (req, res) => {
  cacheStore.clear();
  res.json({ ok: true, message: 'Server cache cleared.' });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    uptimeSeconds: Math.floor(process.uptime()),
    cacheEntries: cacheStore.size
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Route not found.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Task 8 server running at http://localhost:${PORT}`);
});