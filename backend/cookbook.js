const { createHash, randomBytes, randomUUID } = require('node:crypto');
const express = require('express');
const getPool = require('./db');

const columns = 'id, name, country, ingredients, instructions, minutes, created_at';
const ownerTable = `CREATE TABLE IF NOT EXISTS cookbook_web_owners (
  owner CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY
)`;
const recipesTable = `CREATE TABLE IF NOT EXISTS cookbook_web_recipes (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  owner CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  name VARCHAR(120) NOT NULL,
  country VARCHAR(80) NOT NULL,
  ingredients TEXT NOT NULL,
  instructions TEXT NOT NULL,
  minutes SMALLINT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  INDEX cookbook_web_owner_date (owner, created_at)
) CHARACTER SET utf8mb4`;

function cookieOwner(req, res) {
  const secure = Boolean(process.env.VERCEL || req.secure);
  const name = secure ? '__Host-myrecipe_guest' : 'myrecipe_guest';
  const cookies = (req.get('cookie') || '').split(';').map(value => value.trim());
  const supplied = cookies.find(value => value.startsWith(name + '='))?.slice(name.length + 1);
  const valid = /^[a-f0-9]{64}$/.test(supplied || '');
  const token = valid ? supplied : randomBytes(32).toString('hex');
  if (!valid) {
    res.cookie(name, token, {
      httpOnly: true, sameSite: 'strict', secure, path: '/', maxAge: 31536000000
    });
  }
  return createHash('sha256').update(token).digest('hex');
}

function recipeInput(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'Send the recipe as JSON.' });
  }
  const fields = ['name', 'country', 'ingredients', 'instructions'];
  const limits = [120, 80, 4000, 7000];
  const values = fields.map(field =>
    typeof req.body?.[field] === 'string' ? req.body[field].trim() : ''
  );
  if (values.some((value, index) => !value || value.length > limits[index])) {
    return res.status(400).json({ error: 'Complete all fields within their length limits.' });
  }
  const minutes = req.body.minutes;
  if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440)) {
    return res.status(400).json({ error: 'Cooking time must be between 1 and 1,440 minutes.' });
  }
  res.locals.recipeValues = [...values, minutes];
  next();
}

function cookbookRouter(poolFactory = getPool) {
  const router = express.Router();
  let schemaReady;

  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.removeHeader('Access-Control-Allow-Origin');
    const scheme = process.env.VERCEL ? 'https' : req.protocol;
    if (req.method !== 'GET' && req.method !== 'HEAD' &&
        req.get('origin') !== scheme + '://' + req.get('host')) {
      return res.status(403).json({ error: 'Open MyRecipe to make changes.' });
    }
    res.locals.owner = cookieOwner(req, res);
    next();
  });

  router.use(async (req, res, next) => {
    const pool = poolFactory();
    schemaReady ||= Promise.resolve().then(async () => {
      await pool.query(ownerTable);
      await pool.query(recipesTable);
    }).catch(error => {
      schemaReady = null;
      throw error;
    });
    await schemaReady;
    res.locals.pool = pool;
    next();
  });

  router.param('recipeId', (req, res, next, id) => {
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }
    next();
  });

  router.get('/', async (req, res) => {
    const { pool, owner } = res.locals;
    const [recipes] = await pool.execute(
      'SELECT ' + columns + ' FROM cookbook_web_recipes WHERE owner = ? ORDER BY created_at DESC, id',
      [owner]
    );
    res.json({ recipes });
  });

  router.post('/', recipeInput, async (req, res) => {
    const { pool, owner, recipeValues } = res.locals;
    const connection = await pool.getConnection();
    const id = randomUUID();
    try {
      await connection.beginTransaction();
      await connection.execute('INSERT IGNORE INTO cookbook_web_owners (owner) VALUES (?)', [owner]);
      await connection.execute('SELECT owner FROM cookbook_web_owners WHERE owner = ? FOR UPDATE', [owner]);
      const [[{ recipeCount }]] = await connection.execute(
        'SELECT COUNT(*) AS recipeCount FROM cookbook_web_recipes WHERE owner = ?', [owner]
      );
      if (recipeCount >= 100) {
        await connection.rollback();
        return res.status(409).json({ error: 'Your cookbook can hold up to 100 recipes.' });
      }
      await connection.execute(
        'INSERT INTO cookbook_web_recipes (id, owner, name, country, ingredients, instructions, minutes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, owner, ...recipeValues]
      );
      const [[recipe]] = await connection.execute(
        'SELECT ' + columns + ' FROM cookbook_web_recipes WHERE id = ? AND owner = ?', [id, owner]
      );
      await connection.commit();
      res.status(201).json({ recipe });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  });

  router.put('/:recipeId', recipeInput, async (req, res) => {
    const { pool, owner, recipeValues } = res.locals;
    const id = req.params.recipeId;
    await pool.execute(
      'UPDATE cookbook_web_recipes SET name = ?, country = ?, ingredients = ?, instructions = ?, minutes = ? WHERE id = ? AND owner = ?',
      [...recipeValues, id, owner]
    );
    const [[recipe]] = await pool.execute(
      'SELECT ' + columns + ' FROM cookbook_web_recipes WHERE id = ? AND owner = ?', [id, owner]
    );
    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
    res.json({ recipe });
  });

  router.delete('/:recipeId', async (req, res) => {
    const { pool, owner } = res.locals;
    const [result] = await pool.execute(
      'DELETE FROM cookbook_web_recipes WHERE id = ? AND owner = ?', [req.params.recipeId, owner]
    );
    if (!result.affectedRows) return res.status(404).json({ error: 'Recipe not found.' });
    res.json({ deleted: true });
  });

  router.use((req, res) => res.status(405).json({ error: 'This action is unavailable.' }));
  router.use((error, req, res, next) => {
    console.error('Cookbook request failed:', error.code || error.name);
    res.status(503).json({ error: 'The cookbook database is unavailable. Try again shortly.' });
  });
  return router;
}

module.exports = cookbookRouter;
