const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

// Simple per-IP rate limiter (max 20 requests per minute)
const rateLimitMap = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || 'local';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 20;

  const timestamps = (rateLimitMap.get(ip) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    return res.status(429).render('index', {
      city: '',
      weather: null,
      error: 'Too many requests. Please wait a moment and try again.'
    });
  }

  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  next();
}

async function fetchJsonWithTimeout(url, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`External API responded with status ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function getCityWeather(cityName) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    cityName
  )}&count=1&language=en&format=json`;
  const geoData = await fetchJsonWithTimeout(geoUrl);

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error(`No matching location found for "${cityName}".`);
  }

  const place = geoData.results[0];
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
  const weatherData = await fetchJsonWithTimeout(weatherUrl);

  return {
    name: place.name,
    admin1: place.admin1 || '',
    country: place.country || '',
    temperature: weatherData.current?.temperature_2m,
    humidity: weatherData.current?.relative_humidity_2m,
    windSpeed: weatherData.current?.wind_speed_10m,
    weatherCode: weatherData.current?.weather_code
  };
}

app.get('/', rateLimit, async (req, res) => {
  const city = (req.query.city || 'Hyderabad').trim();
  try {
    const weather = await getCityWeather(city);
    res.render('index', { city, weather, error: null });
  } catch (err) {
    res.render('index', {
      city,
      weather: null,
      error: err.message || 'Failed to fetch data from external API.'
    });
  }
});

app.get('/api/weather', rateLimit, async (req, res) => {
  const city = (req.query.city || '').trim();
  if (!city) {
    return res.status(400).json({ ok: false, error: 'Query parameter "city" is required.' });
  }
  try {
    const weather = await getCityWeather(city);
    return res.json({ ok: true, data: weather });
  } catch (err) {
    return res.status(502).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Task 7 server running at http://localhost:${PORT}`);
});