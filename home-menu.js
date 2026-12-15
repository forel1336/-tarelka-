import { dishes, meals, metrics, isAllowed, splitList } from './menu.js?v=pantry-3';
import { recipeMarkup } from './recipes.js?v=pantry-3';
import { products, recipeNutrition } from './products.js?v=1';
import { buildPantryRecipes, productSearchText } from './pantry-recipes.js?v=1';

const number = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });
const portionScales = [.5, 1, 1.5, 2];
const recipeLimit = 5;

function missingIngredients(dish, pantry) {
  return dish.ingredients.filter(name => name !== 'вода' && !pantry.has(name));
}

function signature(dish) {
  return dish.ingredients.filter(name => name !== 'вода').sort().join('|');
}

export function pantryOptions(pantry, rules, shopping) {
  const ready = meals.map(() => []);
  const suggestions = meals.map(() => []);
  const seen = new Set();
  for (const dish of [...dishes, ...buildPantryRecipes(pantry)]) {
    if (!isAllowed(dish, rules)) continue;
    const missing = missingIngredients(dish, pantry);
    if (missing.length) {
      if (shopping && missing.length === 1 && dish.ingredients.length > 1) suggestions[dish.slot].push(dish);
      continue;
    }
    const key = `${dish.slot}:${signature(dish)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    ready[dish.slot].push(dish);
  }
  for (const group of ready) {
    group.sort((a, b) => b.ingredients.length - a.ingredients.length || a.time - b.time);
  }
  for (const group of suggestions) {
    group.sort((a, b) => b.ingredients.length - a.ingredients.length || a.time - b.time);
  }
  return { ready, suggestions };
}

export function fillReadyMeals(selected, ready) {
  const used = new Set(selected.filter(Boolean).map(signature));
  // Lunch and dinner get the broadest main dishes before breakfast and snacks.
  for (const slot of [1, 3, 0, 2]) {
    if (selected[slot]) continue;
    const next = ready[slot].find(dish => !used.has(signature(dish)));
    if (next) {
      selected[slot] = next;
      used.add(signature(next));
    }
  }
}

const scaledAmounts = (dish, scale) => dish.amounts.map(([name, grams]) => [name, grams * scale]);
const nutritionText = values => values.map((value, index) =>
  `${['', 'Б ', 'Ж ', 'У '][index]}${number.format(value)} ${metrics[index][1]}`).join(' · ');

if (typeof document !== 'undefined') {
  const section = document.querySelector('#home-menu');
  const pantry = new Set();
  const selected = meals.map(() => null);
  const scales = meals.map(() => 1);
  const visibleLimits = new Map();
  const ingredients = Object.keys(products).filter(name => name !== 'вода').sort((a, b) => a.localeCompare(b, 'ru'));
  const list = section.querySelector('#pantry-list');
  const results = section.querySelector('#pantry-results');
  const summary = section.querySelector('#home-day');
  const query = section.querySelector('#pantry-query');
  const showMissing = section.querySelector('#pantry-missing');
  const fillMenu = section.querySelector('#pantry-fill');
  const removedNotice = section.querySelector('#pantry-removed');
  const form = document.querySelector('#form');
  const status = section.querySelector('#pantry-status');
  let visibleRecipes = [];
  let readyBySlot = meals.map(() => []);

  function rules() {
    const data = new FormData(form);
    return {
      time: Number(data.get('time')), cold: data.has('cold'),
      excluded: splitList(data.get('excluded')), allergens: data.getAll('allergens'),
    };
  }

  function showIngredients() {
    const search = query.value.toLowerCase().replaceAll('ё', 'е').trim();
    const filtered = ingredients.filter(name => productSearchText(name).includes(search));
    list.innerHTML = filtered.length ? filtered.map(name => `<label><input type="checkbox" value="${name}" ${pantry.has(name) ? 'checked' : ''}> ${name}</label>`).join('')
      : '<p>Продукт не найден.</p>';
  }

  function portionPicker(dish, slot) {
    const scale = scales[slot];
    return `<details class="portion-picker"><summary aria-label="Порция: ${meals[slot]}">${number.format(dish.portion * scale)} г</summary>
      <div class="portion-options" role="group" aria-label="Размер порции: ${meals[slot]}">
        ${portionScales.map(value => `<button type="button" data-scale="${value}" data-meal="${slot}" aria-pressed="${value === scale}">
          <span>${number.format(value)} ×</span><strong>${number.format(dish.portion * value)} г</strong></button>`).join('')}
      </div></details>`;
  }

  function showDay() {
    const count = selected.filter(Boolean).length;
    const ingredientsForDay = selected.flatMap((dish, slot) => dish ? scaledAmounts(dish, scales[slot]) : []);
    const total = recipeNutrition(ingredientsForDay);
    const shopping = new Map();
    for (const [name, grams] of ingredientsForDay) {
      if (name !== 'вода' && !pantry.has(name)) shopping.set(name, (shopping.get(name) ?? 0) + grams);
    }
    const openRecipes = new Set([...summary.querySelectorAll('.home-meal .recipe[open]')]
      .map(item => item.closest('.home-meal').dataset.recipe));
    summary.innerHTML = `<h3>Моё меню на день</h3><p role="status">Приёмы пищи: ${count} из 4</p>
      ${meals.map((name, slot) => {
        const dish = selected[slot];
        if (!dish) return `<div class="home-meal"><strong>${name}</strong><span>${readyBySlot[slot].length ? 'Выберите блюдо' : 'Нет блюда из отмеченных продуктов'}</span></div>`;
        const recipeId = encodeURIComponent(dish.id);
        const nutrition = recipeNutrition(scaledAmounts(dish, scales[slot]));
        return `<div class="home-meal" data-recipe="${recipeId}"><strong>${name}</strong><span>${dish.name}</span>
          ${portionPicker(dish, slot)}<button class="swap" type="button" data-remove="${slot}">Убрать</button>
          <div class="home-meal-recipe"><p>${nutritionText(nutrition.values)}</p>${recipeMarkup(dish, scales[slot], openRecipes.has(recipeId))}</div></div>`;
      }).join('')}
      ${count ? `<p class="home-total">Итого за день · ${nutritionText(total.values)}</p>` : ''}
      ${shopping.size ? `<p class="home-total">Для выбранных блюд нужно докупить</p><ul>${[...shopping].map(([name, grams]) =>
        `<li>${name} — ${number.format(grams)} г${products[name].state ? ` (${products[name].state})` : ''}</li>`).join('')}</ul>` : ''}`;
  }

  function card(dish, withShopping) {
    const index = visibleRecipes.push(dish) - 1;
    const isSelected = selected[dish.slot]?.id === dish.id;
    const missing = withShopping ? missingIngredients(dish, pantry) : [];
    return `<article class="panel home-dish"><h4>${dish.name}</h4>
      <p class="dish-meta">${dish.portion} г · ${dish.time} мин · ${nutritionText(dish.values)}</p>
      ${missing.length ? `<p>Докупить: ${missing.join(', ')}</p>` : ''}
      <button class="swap" type="button" data-add="${index}" aria-pressed="${isSelected}">${isSelected ? 'Выбрано' : selected[dish.slot] ? 'Заменить блюдо' : 'Добавить в меню'}</button>
      ${recipeMarkup(dish)}</article>`;
  }

  function showResults({ ready, suggestions }) {
    visibleRecipes = [];
    results.innerHTML = meals.map((name, slot) => {
      const options = ready[slot];
      const alternatives = suggestions[slot];
      const limit = visibleLimits.get(slot) ?? recipeLimit;
      if (!options.length && !alternatives.length) return '';
      return `<section class="home-result-group" data-group="${slot}"><h3>${name}</h3>
        <div class="home-results">${options.slice(0, limit).map(dish => card(dish, false)).join('')}</div>
        ${options.length > limit ? `<button class="swap" type="button" data-more="${slot}">Ещё блюда (${options.length - limit})</button>` : ''}
        ${alternatives.length ? `<details class="pantry-shopping"><summary>Докупить один продукт · ${alternatives.length}</summary>
          <div class="home-results">${alternatives.map(dish => card(dish, true)).join('')}</div></details>` : ''}</section>`;
    }).join('');
  }

  function refresh() {
    const activeRules = rules();
    const options = pantryOptions(pantry, activeRules, showMissing.checked);
    readyBySlot = options.ready;
    const removed = [];
    for (const [slot, dish] of selected.entries()) {
      if (dish && !isAllowed(dish, activeRules)) {
        removed.push(dish.name);
        selected[slot] = null;
        scales[slot] = 1;
      }
    }
    removedNotice.textContent = removed.length ? `Убрано по настройкам подбора: ${removed.join(', ')}.` : '';
    const readyCount = options.ready.flat().length;
    status.textContent = !pantry.size ? 'Отметьте продукты, которые есть дома.'
      : `Отмечено продуктов: ${pantry.size}. Можно приготовить сейчас: ${readyCount}.${!readyCount ? ' Добавьте продукты или проверьте настройки подбора.' : ''}`;
    const available = [...selected];
    fillReadyMeals(available, options.ready);
    fillMenu.disabled = available.every((dish, slot) => dish === selected[slot]);
    showResults(options);
    showDay();
  }

  list.addEventListener('change', event => {
    const checkbox = event.target.closest('input');
    if (!checkbox) return;
    if (checkbox.checked) pantry.add(checkbox.value); else pantry.delete(checkbox.value);
    visibleLimits.clear();
    refresh();
  });
  query.addEventListener('input', showIngredients);
  showMissing.addEventListener('change', refresh);
  form.addEventListener('input', refresh);
  fillMenu.addEventListener('click', () => {
    fillReadyMeals(selected, readyBySlot);
    refresh();
    summary.focus({ preventScroll: true });
  });
  results.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.more !== undefined) {
      const slot = Number(button.dataset.more);
      const limit = visibleLimits.get(slot) ?? recipeLimit;
      visibleLimits.set(slot, limit + recipeLimit);
      showResults(pantryOptions(pantry, rules(), showMissing.checked));
      results.querySelectorAll(`[data-group="${slot}"] > .home-results button[data-add]`)[limit]?.focus();
    } else if (button.dataset.add !== undefined) {
      const dish = visibleRecipes[Number(button.dataset.add)];
      if (selected[dish.slot]?.id === dish.id) return;
      selected[dish.slot] = dish;
      scales[dish.slot] = 1;
      refresh();
      summary.focus({ preventScroll: true });
    }
  });
  summary.addEventListener('click', event => {
    const portion = event.target.closest('[data-scale]');
    if (portion) {
      const slot = Number(portion.dataset.meal);
      scales[slot] = Number(portion.dataset.scale);
      showDay();
      summary.querySelector(`[data-scale][data-meal="${slot}"]`)?.closest('details').querySelector('summary').focus();
    }
    const remove = event.target.closest('[data-remove]');
    if (remove) {
      const slot = Number(remove.dataset.remove);
      selected[slot] = null;
      scales[slot] = 1;
      refresh();
      summary.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    for (const picker of summary.querySelectorAll('.portion-picker[open]')) {
      if (!picker.contains(event.target)) picker.open = false;
    }
  });
  summary.addEventListener('keydown', event => {
    const picker = event.target.closest('.portion-picker[open]');
    if (event.key === 'Escape' && picker) {
      picker.open = false;
      picker.querySelector('summary').focus();
    }
  });

  function reset() {
    pantry.clear();
    selected.fill(null);
    scales.fill(1);
    visibleLimits.clear();
    query.value = '';
    showMissing.checked = false;
  }
  section.querySelector('#pantry-example').addEventListener('click', () => {
    reset();
    for (const name of ['говядина', 'гречка', 'брокколи', 'яблоко']) pantry.add(name);
    showIngredients();
    refresh();
  });
  section.querySelector('#pantry-clear').addEventListener('click', () => {
    reset();
    showIngredients();
    refresh();
  });
  section.querySelector('#home-print').addEventListener('click', () => window.print());
  showIngredients();
  refresh();
}
