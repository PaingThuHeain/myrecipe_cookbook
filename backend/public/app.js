'use strict';

const $ = (id) => document.getElementById(id);
const state = { catalog: [], recipes: [], moreAvailable: false, moreRequest: 0 };
const escapeText = (value) => String(value ?? '').replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function link(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? escapeText(url.href) : '';
  } catch { return ''; }
}

async function api(path, { method = 'GET', data } = {}) {
  const response = await fetch(path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'The request failed.');
  return payload;
}

function status(target, message, retry) {
  const node = $(target);
  node.textContent = message;
  if (retry) {
    const button = document.createElement('button');
    button.className = 'button';
    button.type = 'button';
    button.textContent = 'Retry';
    button.addEventListener('click', retry, { once: true });
    node.append(' ', button);
  }
  node.hidden = !message && !retry;
}

function setOptions(node, values, title) {
  const previous = node.value;
  node.replaceChildren(new Option(title, ''));
  for (const [value, label] of values) node.add(new Option(label, value));
  node.value = values.some(([value]) => value === previous) ? previous : '';
}

function photo(dish) {
  const url = link(dish.image_url);
  return url
    ? '<img loading="lazy" alt="' + escapeText(dish.name) + '" src="' + url + '">'
    : '<div class="photo-placeholder" aria-hidden="true"></div>';
}

function card(dish, caption, action, description = '') {
  const article = document.createElement('article');
  article.className = 'card';
  article.innerHTML = photo(dish) + '<div class="card-copy"><p>' +
    escapeText(caption) + '</p><h3>' + escapeText(dish.name) + '</h3>' +
    (description ? '<p class="summary">' + escapeText(description) + '</p>' : '') + '</div>';
  article.querySelector('.card-copy').append(action);
  return article;
}

function button(label, handler, extra = '') {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'button ' + extra;
  element.textContent = label;
  element.onclick = handler;
  return element;
}

function recipeDetail(entry) {
  const dish = entry.dish;
  const source = link(dish.source_url);
  const license = link(dish.license);
  $('detail').innerHTML = photo(dish) + '<h2 id="detail-title">' + escapeText(dish.name) +
    '</h2><p>' + escapeText([entry.country, dish.category, dish.cooking_time + ' min'].join(' · ')) +
    '</p><p>' + escapeText(dish.description) + '</p><h3>Ingredients</h3><ul>' +
    dish.ingredients.map(value => '<li>' + escapeText(value) + '</li>').join('') +
    '</ul><h3>Instructions</h3><ol>' +
    dish.instructions.map(value => '<li>' + escapeText(value) + '</li>').join('') +
    '</ol><small>Photo: <a href="' + source + '">' + escapeText(dish.credit) + '</a>' +
    (license ? ' · <a href="' + license + '">License</a> · Cropped' : '') + '</small>';
  $('detail').insertBefore(button('Save to My Cookbook', () => {
    $('detail-dialog').close();
    openEditor({
      name: dish.name,
      country: entry.country,
      ingredients: dish.ingredients.join('\n'),
      instructions: dish.instructions.join('\n'),
      minutes: dish.cooking_time,
    });
  }, 'accent'), $('detail').querySelector('small'));
  $('detail-dialog').showModal();
}

function renderCatalog() {
  const selectedRegion = $('region').value;
  const inRegion = state.catalog.filter(item => !selectedRegion || item.region === selectedRegion);
  const countries = [...new Map(inRegion.map(item => [item.code, item.country]))];
  countries.sort((a, b) => a[1].localeCompare(b[1]));
  setOptions($('country'), countries, 'All countries');
  const country = $('country').value;
  const inCountry = inRegion.filter(item => !country || item.code === country);
  const types = [...new Set(inCountry.map(item => item.dish.category))].sort();
  setOptions($('type'), types.map(type => [type, type]), 'All dish types');
  const type = $('type').value;
  const activeFilters = [selectedRegion, country, type].filter(Boolean).length;
  $('filter-toggle').textContent = activeFilters ? 'Filters (' + activeFilters + ')' : 'Filters';
  const search = $('query').value.trim().toLowerCase();
  const matches = inCountry.filter(({ country, dish }) =>
    (!type || dish.category === type) &&
    [country, dish.name, dish.category, ...dish.ingredients].join(' ').toLowerCase().includes(search));
  $('recipe-count').textContent = matches.length + (matches.length === 1 ? ' recipe' : ' recipes');
  $('catalog-grid').replaceChildren(...matches.map(entry => {
    const dish = entry.dish;
    return card(dish, entry.country + ' · ' + dish.category + ' · ' + dish.cooking_time + ' min',
      button('View recipe', () => recipeDetail(entry)), dish.description);
  }));
  status('catalog-status', matches.length ? '' : 'No recipes match your filters.');
}

async function loadMore() {
  const requestId = ++state.moreRequest;
  const country = $('country').value;
  const entry = state.catalog.find(item => item.code === country);
  $('more-section').hidden = !state.moreAvailable || !entry?.area;
  $('more-grid').replaceChildren();
  if ($('more-section').hidden) return;
  status('more-status', 'Loading more recipes…');
  try {
    const result = await api('/api/more?country=' + encodeURIComponent(country));
    if (requestId !== state.moreRequest) return;
    $('more-grid').replaceChildren(...result.meals.filter(meal => link(meal.source_url)).map(meal => {
      const action = document.createElement('a');
      action.className = 'button';
      action.href = new URL(meal.source_url).href;
      action.textContent = 'View on TheMealDB';
      return card(meal, entry.country, action);
    }));
    status('more-status', result.meals.length ? '' : 'No additional recipes for this country.');
  } catch (error) {
    if (requestId === state.moreRequest) status('more-status', error.message, loadMore);
  }
}

async function loadCatalog() {
  status('catalog-status', 'Loading recipes…');
  try {
    const result = await api('/api/catalog');
    state.catalog = result.countries;
    state.moreAvailable = result.more_available;
    const regions = [...new Set(state.catalog.map(item => item.region))].sort();
    setOptions($('region'), regions.map(region => [region, region]), 'All regions');
    renderCatalog();
    loadMore();
  } catch (error) { status('catalog-status', error.message, loadCatalog); }
}

let initialCookbook;
function fetchCookbook() {
  return initialCookbook ||= api('/api/cookbook').catch(error => {
    initialCookbook = null;
    throw error;
  });
}

function openEditor(recipe = {}) {
  const form = $('editor');
  form.reset();
  form.dataset.id = recipe.id || '';
  $('edit-title').textContent = recipe.id ? 'Edit recipe' : 'Add recipe';
  for (const field of ['name', 'country', 'ingredients', 'instructions', 'minutes']) {
    form.elements[field].value = recipe[field] ?? '';
  }
  status('edit-status', '');
  $('edit-dialog').showModal();
}

function showSaved(recipe) {
  $('detail').innerHTML = '<h2 id="detail-title">' + escapeText(recipe.name) + '</h2><p>' +
    escapeText([recipe.country, recipe.minutes ? recipe.minutes + ' min' : ''].filter(Boolean).join(' · ')) +
    '</p><h3>Ingredients</h3><p>' + escapeText(recipe.ingredients) + '</p><h3>Instructions</h3><p>' +
    escapeText(recipe.instructions) + '</p>';
  $('detail-dialog').showModal();
}

async function loadCookbook() {
  status('cookbook-status', 'Loading your cookbook…');
  try {
    const result = await fetchCookbook();
    state.recipes = result.recipes;
    $('cookbook-grid').replaceChildren(...state.recipes.map(recipe => {
      const actions = document.createElement('div');
      actions.className = 'card-actions';
      actions.append(
        button('View recipe', () => showSaved(recipe)),
        button('Edit', () => openEditor(recipe)),
        button('Delete', async (event) => {
          if (!window.confirm('Delete ' + recipe.name + ' from your cookbook?')) return;
          const action = event.currentTarget;
          action.disabled = true;
          try {
            await api('/api/cookbook/' + encodeURIComponent(recipe.id), { method: 'DELETE' });
            initialCookbook = null;
            await loadCookbook();
          } catch (error) {
            status('cookbook-status', error.message);
            action.disabled = false;
          }
        })
      );
      const article = card(recipe, recipe.country, actions);
      article.querySelector('.photo-placeholder').remove();
      return article;
    }));
    status('cookbook-status', state.recipes.length ? '' : 'Your cookbook is empty. Save a featured dish or add one of your own.');
  } catch (error) { status('cookbook-status', error.message, loadCookbook); }
}

function navigate(toCookbook) {
  $('explore').hidden = toCookbook;
  $('cookbook').hidden = !toCookbook;
  for (const [id, active] of [['explore-nav', !toCookbook], ['cookbook-nav', toCookbook]]) {
    if (active) $(id).setAttribute('aria-current', 'page');
    else $(id).removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  if (toCookbook) loadCookbook();
}

$('editor').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = event.submitter;
  if (submit.disabled) return;
  submit.disabled = true;
  status('edit-status', 'Saving recipe…');
  try {
    await fetchCookbook();
    const values = Object.fromEntries(new FormData(form));
    values.minutes = values.minutes === '' ? null : Number(values.minutes);
    const id = form.dataset.id;
    await api(id ? '/api/cookbook/' + encodeURIComponent(id) : '/api/cookbook',
      { method: id ? 'PUT' : 'POST', data: values });
    initialCookbook = null;
    $('edit-dialog').close();
    navigate(true);
  } catch (error) {
    status('edit-status', error.message);
  } finally { submit.disabled = false; }
});

$('close-editor').onclick = () => $('edit-dialog').close();
$('new-recipe').onclick = () => openEditor();
$('explore-nav').onclick = () => navigate(false);
$('cookbook-nav').onclick = () => navigate(true);
$('filter-toggle').onclick = () => {
  const toggle = $('filter-toggle');
  const expanded = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.closest('.filters').classList.toggle('filters-open', expanded);
};
$('query').oninput = renderCatalog;
$('type').onchange = renderCatalog;
$('region').onchange = () => { renderCatalog(); loadMore(); };
$('country').onchange = () => { renderCatalog(); loadMore(); };
loadCatalog();
