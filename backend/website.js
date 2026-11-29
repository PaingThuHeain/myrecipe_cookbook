const { readFileSync } = require('node:fs');
const path = require('node:path');
const express = require('express');
const featured = require('./web-catalog.json');
const cookbookRouter = require('./cookbook');

const csp = "default-src 'self'; img-src 'self' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
const publicDir = path.join(__dirname, 'public');
const indexHtml = readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');

function mountWebsite(app) {
  app.get('/', (req, res, next) => {
    if (req.accepts(['json', 'html']) !== 'html') return next();
    res.set('Content-Security-Policy', csp);
    res.set('X-Content-Type-Options', 'nosniff');
    res.type('html').send(indexHtml);
  });
  app.use(express.static(publicDir, { index: false, setHeaders: (res) => {
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
  } }));

  app.get('/api/catalog', (req, res) => {
    const isEnabled = Boolean(process.env.MEALDB_API_KEY?.trim());
    res.json({ countries: featured, more_available: isEnabled });
  });

  app.get('/api/more', async (req, res) => {
    const key = process.env.MEALDB_API_KEY?.trim();
    const entry = featured.find(item => item.code === req.query.country);
    if (!key || !entry?.area) return res.json({ meals: [] });

    const upstream = new URL('https://www.themealdb.com/api/json/v1/' + encodeURIComponent(key) + '/filter.php');
    upstream.searchParams.set('a', entry.area);
    try {
      const result = await fetch(upstream, { signal: AbortSignal.timeout(5000), redirect: 'error' });
      if (!result.ok) throw new Error('Provider unavailable');
      const data = await result.json();
      res.json({ meals: (data.meals || []).filter(meal =>
        /^\d{1,12}$/.test(meal.idMeal) && typeof meal.strMeal === 'string'
      ).slice(0, 12).map(meal => ({
        name: meal.strMeal,
        image_url: meal.strMealThumb,
        source_url: 'https://www.themealdb.com/meal/' + meal.idMeal
      })) });
    } catch {
      res.status(502).json({ error: 'Extra recipes are temporarily unavailable.' });
    }
  });

  app.use('/api/cookbook', cookbookRouter());
}

module.exports = mountWebsite;
