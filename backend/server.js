require('dotenv').config();

const express = require('express');
const cors = require('cors');
const getPool = require('./db');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

require('./website')(app);

// The classroom API accepts writes during local development only.
app.use((req, res, next) => {
  if (process.env.VERCEL && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return res.status(403).json({ error: 'Write access is disabled on the deployed API.' });
  }
  next();
});

app.param('id', (req, res, next, id) => {
  if (!/^[1-9][0-9]*$/.test(id) || Number(id) > 2147483647) {
    return res.status(400).json({ error: 'Recipe ID must be a positive integer.' });
  }
  next();
});

function recipeValues(body) {
  const { name, category, ingredients, instructions, cooking_time, image_url } = body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 150 ||
      typeof category !== 'string' || !category.trim() || category.trim().length > 50 ||
      typeof ingredients !== 'string' || !ingredients.trim() ||
      typeof instructions !== 'string' || !instructions.trim() ||
      !Number.isInteger(cooking_time) || cooking_time < 1 || cooking_time > 2147483647 ||
      (image_url != null && typeof image_url !== 'string')) {
    return null;
  }
  for (const value of [ingredients, instructions, image_url || '']) {
    if (Buffer.byteLength(value, 'utf8') > 65535) return null;
  }
  return [name.trim(), category.trim(), ingredients.trim(), instructions.trim(),
    cooking_time, image_url?.trim() || null];
}

async function findRecipe(id) {
  const [rows] = await getPool().execute('SELECT * FROM recipes WHERE id = ?', [id]);
  return rows[0];
}

function sendRecipe(res, recipe, status = 200) {
  if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
  return res.status(status).json(recipe);
}

app.get('/', (req, res) => {
  res.json({ message: 'MyRecipe API is running.' });
});

app.use('/world', require('./world'));

app.get('/recipes', async (req, res) => {
  const [recipes] = await getPool().execute('SELECT * FROM recipes ORDER BY id');
  res.json(recipes);
});

app.get('/recipes/:id', async (req, res) => {
  sendRecipe(res, await findRecipe(req.params.id));
});

app.post('/recipes', async (req, res) => {
  const values = recipeValues(req.body);
  if (!values) return res.status(400).json({ error: 'Invalid recipe fields.' });

  const [result] = await getPool().execute(
    'INSERT INTO recipes (name, category, ingredients, instructions, cooking_time, image_url) VALUES (?, ?, ?, ?, ?, ?)',
    values
  );
  sendRecipe(res, await findRecipe(result.insertId), 201);
});

app.put('/recipes/:id', async (req, res) => {
  const values = recipeValues(req.body);
  if (!values) return res.status(400).json({ error: 'Invalid recipe fields.' });

  await getPool().execute(
    'UPDATE recipes SET name = ?, category = ?, ingredients = ?, instructions = ?, cooking_time = ?, image_url = ? WHERE id = ?',
    [...values, req.params.id]
  );
  sendRecipe(res, await findRecipe(req.params.id));
});

app.delete('/recipes/:id', async (req, res) => {
  const [result] = await getPool().execute('DELETE FROM recipes WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Recipe not found.' });
  res.json({ message: 'Recipe deleted.' });
});

app.patch('/recipes/:id/favorite', async (req, res) => {
  const favorite = req.body?.is_favorite;
  if (typeof favorite !== 'boolean') {
    return res.status(400).json({ error: 'is_favorite must be true or false.' });
  }

  await getPool().execute('UPDATE recipes SET is_favorite = ? WHERE id = ?', [favorite, req.params.id]);
  sendRecipe(res, await findRecipe(req.params.id));
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  console.error('API error:', error.code || error.name);
  res.status(500).json({ error: 'Database request failed. Check the API database settings.' });
});

if (require.main === module && !process.env.VERCEL) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => console.log('MyRecipe API listening on http://127.0.0.1:' + port));
}

module.exports = app;
