const express = require('express');
const catalog = require('./world-catalog.json');

const router = express.Router();
const countries = new Map(catalog.map((entry) => [entry.code, entry]));
const cache = new Map();

function providerKey() {
  return process.env.MEALDB_API_KEY?.trim() || (process.env.VERCEL ? '' : '1');
}

async function mealsFrom(path, query) {
  const key = providerKey();
  if (!key) return [];
  const address = new URL(
    'https://www.themealdb.com/api/json/v1/' + encodeURIComponent(key) + '/' + path
  );
  address.search = new URLSearchParams(query).toString();
  const cacheKey = path + address.search;
  const existing = cache.get(cacheKey);
  if (existing && existing.expires > Date.now()) return existing.meals;

  const response = await fetch(address, {
    signal: AbortSignal.timeout(5000),
    redirect: 'error'
  });
  if (!response.ok) throw new Error('TheMealDB returned ' + response.status);
  const body = await response.json();
  if (!body || (body.meals !== null && !Array.isArray(body.meals))) {
    throw new Error('Unexpected recipe provider response');
  }
  const meals = body.meals || [];
  if (cache.size >= 200) cache.delete(cache.keys().next().value);
  cache.set(cacheKey, { meals, expires: Date.now() + 10 * 60 * 1000 });
  return meals;
}

function mealSummary(meal) {
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    image_url: meal.strMealThumb || null,
    source_url: 'https://www.themealdb.com/meal/' + meal.idMeal,
    credit: 'TheMealDB'
  };
}

router.get('/catalog', (req, res) => {
  res.json({ countries: catalog, provider_enabled: Boolean(providerKey()) });
});

router.get('/countries/:code/meals', async (req, res) => {
  const country = countries.get(req.params.code.toUpperCase());
  if (!country) return res.status(404).json({ error: 'Country not found.' });
  if (!country.area || !providerKey()) return res.json({ meals: [] });

  try {
    const meals = await mealsFrom('filter.php', { a: country.area });
    const featured = country.dish.name.toLowerCase();
    res.json({
      meals: meals
        .filter((meal) => typeof meal.strMeal === 'string' &&
          /^\d+$/.test(meal.idMeal) && meal.strMeal.toLowerCase() !== featured)
        .slice(0, 24)
        .map(mealSummary)
    });
  } catch {
    res.status(502).json({ error: 'TheMealDB recipes are temporarily unavailable.' });
  }
});

router.get('/meals/:mealId', async (req, res) => {
  const id = req.params.mealId;
  if (!/^\d{1,12}$/.test(id)) return res.status(400).json({ error: 'Invalid meal ID.' });
  try {
    const [meal] = await mealsFrom('lookup.php', { i: id });
    if (!meal || String(meal.idMeal) !== id || typeof meal.strMeal !== 'string') {
      return res.status(404).json({ error: 'Recipe not found.' });
    }
    const ingredients = [];
    for (let n = 1; n <= 20; n++) {
      const ingredient = meal['strIngredient' + n]?.trim();
      const measure = meal['strMeasure' + n]?.trim();
      if (ingredient) ingredients.push([measure, ingredient].filter(Boolean).join(' '));
    }
    res.json({
      ...mealSummary(meal),
      category: meal.strCategory || 'Recipe',
      ingredients,
      instructions: (meal.strInstructions || '').split(/\r?\n+/).map((line) => line.trim()).filter(Boolean),
      cooking_time: null
    });
  } catch {
    res.status(502).json({ error: 'TheMealDB recipe details are temporarily unavailable.' });
  }
});

module.exports = router;
