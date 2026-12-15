import { dishes, meals, metrics, totals, isAllowed, splitList } from './menu.js?v=rank-2';
import { recipeMarkup } from './recipes.js?v=home-1';

export function missingIngredients(dish, pantry) {
  return dish.ingredients.filter(ingredient => ingredient !== 'вода' && !pantry.has(ingredient));
}

export function pantryDishes(pantry, rules = {}, showMissing = false) {
  if (!pantry.size) return [];
  return dishes.filter(dish => isAllowed(dish, rules))
    .map(dish => ({ dish, missing: missingIngredients(dish, pantry) }))
    .filter(item => item.missing.length === 0 || (showMissing && item.missing.length < item.dish.ingredients.length))
    .sort((first, second) => first.missing.length - second.missing.length || first.dish.time - second.dish.time);
}

export function menuValues(selected, scales) {
  return totals(selected.filter(Boolean).map(dish => ({
    ...dish, values: dish.values.map(value => value * (scales[dish.slot] ?? 1)),
  })));
}

if (typeof document !== 'undefined') {
  const section = document.querySelector('#home-menu');
  const pantry = new Set();
  const selected = [null, null, null, null];
  const scales = [1, 1, 1, 1];
  const ingredients = [...new Set(dishes.flatMap(dish => dish.ingredients))].filter(name => name !== 'вода').sort((first, second) => first.localeCompare(second, 'ru'));
  const list = section.querySelector('#pantry-list');
  const results = section.querySelector('#pantry-results');
  const summary = section.querySelector('#home-day');
  const query = section.querySelector('#pantry-query');
  const showMissing = section.querySelector('#pantry-missing');
  const number = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });
  function rules() {
    const data = new FormData(document.querySelector('#form'));
    return { time: Number(data.get('time')), cold: data.has('cold'), excluded: splitList(data.get('excluded')), allergens: data.getAll('allergens') };
  }
  function showIngredients() {
    const search = query.value.toLowerCase().replaceAll('ё', 'е').trim();
    list.innerHTML = ingredients.filter(name => name.replaceAll('ё', 'е').includes(search)).map(name => `<label><input type="checkbox" value="${name}" ${pantry.has(name) ? 'checked' : ''}> ${name}</label>`).join('');
  }
  function showDay() {
    const count = selected.filter(Boolean).length;
    summary.innerHTML = `<h3>Моё меню на день</h3><p role="status">Выбрано ${count} из 4 приёмов пищи${count < 4 ? '. Это пока неполное меню' : ''}.</p>${meals.map((name, slot) => `<div class="home-meal"><strong>${name}</strong><span>${selected[slot]?.name ?? 'Блюдо ещё не выбрано'}</span>${selected[slot] ? `<label>Порция <select data-scale="${slot}" aria-label="Порция: ${name}">${[.5, 1, 1.5, 2].map(value => `<option value="${value}" ${scales[slot] === value ? 'selected' : ''}>${value} × (${number.format(selected[slot].portion * value)} г)</option>`).join('')}</select></label><button class="swap" type="button" data-remove="${slot}">Убрать</button>` : ''}</div>`).join('')}<p class="home-total">${menuValues(selected, scales).map((value, index) => `${metrics[index][0]}: ${number.format(value)} ${metrics[index][1]}`).join(' / ')}</p><p class="note">Сумма рассчитана по выбранным порциям каталога. Наличие продуктов не учитывает их массу. Это учебный пример, а не индивидуальная норма питания.</p>`;
    const needed = [...new Set(selected.filter(Boolean).flatMap(dish => missingIngredients(dish, pantry)))];
    if (needed.length) {
      const notice = document.createElement('p');
      notice.textContent = `Для выбранных блюд нужно докупить: ${needed.join(', ')}.`;
      summary.append(notice);
    }
  }
  function refresh() {
    const allowed = pantryDishes(pantry, rules(), showMissing.checked);
    for (let slot = 0; slot < 4; slot++) {
      if (selected[slot] && !allowed.some(item => item.dish.id === selected[slot].id)) selected[slot] = null;
    }
    section.querySelector('#pantry-status').textContent = `Отмечено продуктов: ${pantry.size}. Найдено блюд: ${allowed.length}.`;
    results.innerHTML = allowed.length ? allowed.map(({ dish, missing }) => `<article class="panel home-dish"><p class="eyebrow">${meals[dish.slot]}</p><h3>${dish.name}</h3><p>${dish.ingredients.join(', ')}</p><p>${missing.length ? `Нужно докупить: ${missing.join(', ')}` : 'Все ингредиенты отмечены'}</p><p>${dish.portion} г / ${dish.values[0]} ккал / Б ${dish.values[1]} / Ж ${dish.values[2]} / У ${dish.values[3]} г</p><button class="swap" type="button" data-add="${dish.id}">${selected[dish.slot]?.id === dish.id ? 'Выбрано' : `Выбрать: ${meals[dish.slot].toLowerCase()}`}</button>${recipeMarkup(dish)}</article>`).join('') : '<p>Отметьте продукты, которые есть дома. Если готовых сочетаний нет, включите «Показать, что нужно докупить» или добавьте продукты. Исключения и аллергены сохраняются.</p>';
    showDay();
  }
  list.addEventListener('change', event => {
    const checkbox = event.target.closest('input');
    if (!checkbox) return;
    if (checkbox.checked) pantry.add(checkbox.value); else pantry.delete(checkbox.value);
    refresh();
  });
  query.addEventListener('input', showIngredients);
  showMissing.addEventListener('change', refresh);
  document.querySelector('#form').addEventListener('input', refresh);
  document.querySelector('#form').addEventListener('change', refresh);
  results.addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (!button) return;
    const dish = dishes.find(item => item.id === Number(button.dataset.add));
    selected[dish.slot] = dish; scales[dish.slot] = 1; refresh();
  });
  summary.addEventListener('change', event => {
    if (event.target.matches('[data-scale]')) { scales[Number(event.target.dataset.scale)] = Number(event.target.value); showDay(); }
  });
  summary.addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (button) { selected[Number(button.dataset.remove)] = null; refresh(); }
  });
  section.querySelector('#pantry-demo').addEventListener('click', () => {
    pantry.clear();
    for (const id of [42, 43, 44, 45]) for (const ingredient of dishes.find(dish => dish.id === id).ingredients) pantry.add(ingredient);
    pantry.delete('вода'); showIngredients(); refresh();
  });
  section.querySelector('#pantry-clear').addEventListener('click', () => { pantry.clear(); selected.fill(null); scales.fill(1); showIngredients(); refresh(); });
  section.querySelector('#home-print').addEventListener('click', () => window.print());
  showIngredients(); refresh();
}
