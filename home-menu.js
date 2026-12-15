import { dishes, meals, metrics, isAllowed, splitList } from './menu.js?v=pantry-4';
import { recipeMarkup } from './recipes.js?v=pantry-4';
import { products, recipeNutrition } from './products.js?v=2';
import { buildPantryRecipes, productSearchText } from './pantry-recipes.js?v=3';

const number = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });
const portionScales = [.5, 1, 1.5, 2];
const pantryKey = 'tarelka.pantry';
const seasonings = new Set(['вода', 'оливковое масло', 'подсолнечное масло', 'лимон', 'корица', 'мёд']);
const slotOrder = [1, 2, 0, 3];

function mixMealTypes(groups) {
  const dishes = [];
  const longestGroup = Math.max(...groups.map(group => group.length));
  for (let index = 0; index < longestGroup; index++) {
    for (const slot of slotOrder) {
      if (groups[slot][index]) dishes.push(groups[slot][index]);
    }
  }
  return dishes;
}

function restorePantry() {
  try {
    const saved = JSON.parse(localStorage.getItem(pantryKey));
    if (Array.isArray(saved)) return saved.filter(name => Object.hasOwn(products, name) && name !== 'вода');
  } catch {
    // The fridge also works when local storage is unavailable.
  }
  return [];
}

function savePantry(pantry) {
  try {
    localStorage.setItem(pantryKey, JSON.stringify([...pantry]));
  } catch {
    // Keep the selection in memory when local storage is unavailable.
  }
}

export function pantryOptions(pantry, rules = {}) {
  if (!pantry.size) return [];
  const ready = [...dishes, ...buildPantryRecipes(pantry)]
    .filter(dish => dish.ingredients.every(name => name === 'вода' || pantry.has(name)) && isAllowed(dish, rules))
    .map(dish => {
      const ingredients = dish.ingredients.filter(name => name !== 'вода').sort();
      const main = ingredients.filter(name => !seasonings.has(name));
      return { dish, key: ingredients.join('|'), family: main.join('|') || ingredients.join('|'), count: main.length };
    })
    .sort((a, b) => b.count - a.count || a.dish.time - b.dish.time);

  const seen = new Set();
  const families = new Set();
  const first = meals.map(() => []);
  const other = meals.map(() => []);
  for (const { dish, key, family } of ready) {
    if (seen.has(key)) continue;
    seen.add(key);
    // Show distinct ingredient combinations before seasoning variations.
    (families.has(family) ? other : first)[dish.slot].push(dish);
    families.add(family);
  }
  return [...mixMealTypes(first), ...mixMealTypes(other)];
}

function portionMarkup(dish, scale = 1, recipeOpen = false) {
  const amounts = dish.amounts.map(([name, grams]) => [name, grams * scale]);
  const { values, portion } = recipeNutrition(amounts);
  const nutrition = values.map((value, index) =>
    `${['', 'Б ', 'Ж ', 'У '][index]}${number.format(value)} ${metrics[index][1]}`).join(' · ');
  return `<div class="home-dish-meta">
    <span>${dish.time} мин</span>
    <details class="portion-picker">
      <summary aria-label="Порция, ${dish.name}: ${number.format(portion)} г">${number.format(portion)} г</summary>
      <div class="portion-options" role="group" aria-label="Размер порции">
        ${portionScales.map(value => `<button type="button" data-scale="${value}" aria-pressed="${value === scale}">
          <span>${number.format(value)} ×</span><strong>${number.format(dish.portion * value)} г</strong></button>`).join('')}
      </div>
    </details>
  </div>
  <p class="dish-values">${nutrition}</p>
  ${dish.allergens.length ? `<p class="dish-meta">Аллергены: ${dish.allergens.join(', ')}</p>` : ''}
  ${recipeMarkup(dish, scale, recipeOpen)}`;
}

if (typeof document !== 'undefined') {
  const section = document.querySelector('#home-menu');
  const pantry = new Set(restorePantry());
  const scales = new Map();
  const ingredients = Object.keys(products).filter(name => name !== 'вода').sort((a, b) => a.localeCompare(b, 'ru'));
  const list = section.querySelector('#pantry-list');
  const pantrySelected = section.querySelector('#pantry-selected');
  const results = section.querySelector('#pantry-results');
  const query = section.querySelector('#pantry-query');
  const count = section.querySelector('#pantry-count');
  const status = section.querySelector('#pantry-status');
  const planner = document.querySelector('#form');
  let matches = [];

  function showIngredients() {
    const search = query.value.toLowerCase().replaceAll('ё', 'е').trim();
    const filtered = ingredients.filter(name => productSearchText(name).includes(search));
    list.innerHTML = filtered.length ? filtered.map(name => `<label><input type="checkbox" value="${name}" ${pantry.has(name) ? 'checked' : ''}> ${name}</label>`).join('')
      : '<p>Продукт не найден.</p>';
  }

  function showSelectedProducts() {
    pantrySelected.hidden = !pantry.size;
    pantrySelected.innerHTML = ingredients.filter(name => pantry.has(name)).map(name =>
      `<button type="button" data-product="${name}" aria-label="Убрать продукт: ${name}">${name}<span aria-hidden="true">×</span></button>`).join('');
  }

  function showResults() {
    const limit = Number(count.querySelector(':checked').value);
    const visible = matches.slice(0, limit);
    const open = new Set([...results.querySelectorAll('.home-dish .recipe[open]')]
      .map(recipe => recipe.closest('.home-dish').dataset.recipe));
    status.textContent = !pantry.size ? 'Отметьте продукты, которые есть дома.'
      : !matches.length ? 'С отмеченными продуктами подходящих рецептов нет. Попробуйте добавить продукты.'
        : `Можно приготовить: ${number.format(matches.length)}. Показано: ${visible.length}.`;
    results.innerHTML = visible.map((dish, index) => {
      const id = encodeURIComponent(dish.id);
      return `<article class="panel home-dish" data-index="${index}" data-recipe="${id}">
        <p class="home-dish-type">${meals[dish.slot]}</p>
        <h3>${dish.name}</h3>
        <div class="home-dish-portion">${portionMarkup(dish, scales.get(dish.id), open.has(id))}</div>
      </article>`;
    }).join('');
  }

  function refresh() {
    const data = new FormData(planner);
    matches = pantryOptions(pantry, {
      excluded: splitList(data.get('excluded')),
      allergens: data.getAll('allergens'),
    });
    const readyIds = new Set(matches.map(dish => dish.id));
    for (const id of scales.keys()) {
      if (!readyIds.has(id)) scales.delete(id);
    }
    showResults();
  }

  function productsChanged() {
    savePantry(pantry);
    showSelectedProducts();
    refresh();
  }

  list.addEventListener('change', event => {
    const checkbox = event.target.closest('input');
    if (!checkbox) return;
    if (checkbox.checked) pantry.add(checkbox.value); else pantry.delete(checkbox.value);
    productsChanged();
  });
  pantrySelected.addEventListener('click', event => {
    const button = event.target.closest('[data-product]');
    if (!button) return;
    const next = (button.nextElementSibling ?? button.previousElementSibling)?.dataset.product;
    pantry.delete(button.dataset.product);
    showIngredients();
    productsChanged();
    ([...pantrySelected.children].find(chip => chip.dataset.product === next) ?? query).focus({ preventScroll: true });
  });
  query.addEventListener('input', showIngredients);
  count.addEventListener('change', showResults);
  planner.addEventListener('input', event => {
    if (event.target.matches('[name="allergens"], [name="excluded"]')) refresh();
  });
  results.addEventListener('click', event => {
    const button = event.target.closest('[data-scale]');
    if (!button) return;
    const card = button.closest('.home-dish');
    const dish = matches[Number(card.dataset.index)];
    const scale = Number(button.dataset.scale);
    scales.set(dish.id, scale);
    const content = card.querySelector('.home-dish-portion');
    content.innerHTML = portionMarkup(dish, scale, content.querySelector('.recipe').open);
    content.querySelector('.portion-picker summary').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    for (const picker of results.querySelectorAll('.portion-picker[open]')) {
      if (!picker.contains(event.target)) picker.open = false;
    }
  });
  results.addEventListener('keydown', event => {
    const picker = event.target.closest('.portion-picker[open]');
    if (event.key === 'Escape' && picker) {
      picker.open = false;
      picker.querySelector('summary').focus();
    }
  });

  function replaceProducts(names) {
    pantry.clear();
    for (const name of names) pantry.add(name);
    scales.clear();
    query.value = '';
    showIngredients();
    productsChanged();
  }
  section.querySelector('#pantry-example').addEventListener('click', () =>
    replaceProducts(['курица', 'рис', 'огурец', 'томаты', 'яйца', 'яблоко', 'грецкие орехи']));
  section.querySelector('#pantry-clear').addEventListener('click', () => replaceProducts([]));
  showIngredients();
  showSelectedProducts();
  refresh();
}
