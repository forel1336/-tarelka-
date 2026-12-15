import { demoTargets, metrics, meals, dishes, splitList, totals, distance, rankMenus, replacements, searchDishes, matchesIngredient } from './menu.js?v=pantry-4';
import { recipeMarkup } from './recipes.js?v=pantry-4';

const number = new Intl.NumberFormat('ru', { maximumFractionDigits: 1 });
const sectionLinks = document.querySelectorAll('.top nav a');

function updateNavigation() {
  const section = ['#about', '#home-menu'].includes(location.hash) ? location.hash : '#planner';
  for (const link of sectionLinks) {
    if (link.hash === section) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

window.addEventListener('hashchange', updateNavigation);
updateNavigation();

function catalogPhotoSource(dish) {
  return `assets/catalog-dish-${dish.id}.webp`;
}

const gallery = document.querySelector('.hero-photo');
const slideTrack = gallery.querySelector('.hero-slides');
const galleryDishIds = [43, 9, 13, 42, 24, 44, 15, 18, 14];
for (const id of galleryDishIds) {
  const dish = dishes.find(item => item.id === id);
  const slide = document.createElement('figure');
  slide.className = 'hero-slide';
  slide.setAttribute('aria-hidden', 'true');
  slide.innerHTML = `<img data-src="${catalogPhotoSource(dish)}" alt="" decoding="async">
    <figcaption><span aria-hidden="true">✦</span> ${dish.name}
      <small>${number.format(dish.values[0])} ккал · Б ${number.format(dish.values[1])} · Ж ${number.format(dish.values[2])} · У ${number.format(dish.values[3])} г</small>
    </figcaption>`;
  slideTrack.append(slide);
}
const slides = Array.from(slideTrack.children);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let slideIndex = 0;
let slideTimer;
let pointerOverGallery = false;

function prepareNextPhoto() {
  const photo = slides[(slideIndex + 1) % slides.length].querySelector('img');
  if (photo.dataset.src) {
    photo.src = photo.dataset.src;
    delete photo.dataset.src;
  }
  return photo;
}

function showNextDish() {
  const nextPhoto = prepareNextPhoto();
  if (!nextPhoto.complete || !nextPhoto.naturalWidth) return;
  slides[slideIndex].classList.remove('is-active');
  slides[slideIndex].setAttribute('aria-hidden', 'true');
  slideIndex = (slideIndex + 1) % slides.length;
  slides[slideIndex].classList.add('is-active');
  slides[slideIndex].removeAttribute('aria-hidden');
  prepareNextPhoto();
}

function updateGalleryTimer() {
  window.clearInterval(slideTimer);
  if (!reducedMotion.matches && !document.hidden && document.activeElement !== gallery && !pointerOverGallery) {
    prepareNextPhoto();
    slideTimer = window.setInterval(showNextDish, 3000);
  }
}

gallery.addEventListener('pointerenter', event => {
  if (event.pointerType === 'touch') return;
  pointerOverGallery = true;
  updateGalleryTimer();
});
gallery.addEventListener('pointerleave', () => {
  pointerOverGallery = false;
  updateGalleryTimer();
});
gallery.addEventListener('focus', updateGalleryTimer);
gallery.addEventListener('blur', updateGalleryTimer);
reducedMotion.addEventListener('change', updateGalleryTimer);
document.addEventListener('visibilitychange', updateGalleryTimer);
updateGalleryTimer();

const form = document.querySelector('#form');
const timeSelect = form.elements.time;
function enhancePicker(timeSelect) {
  const timePicker = timeSelect.closest('.time-picker');
  const timeButton = timePicker.querySelector('.time-trigger');
  const timeValue = timeButton.firstElementChild;
  const timeList = timePicker.querySelector('.time-options');
  const timeOptions = Array.from(timeSelect.options, (option, index) => {
    const item = document.createElement('li');
    item.id = `${timeList.id}-${index}`;
    item.setAttribute('role', 'option');
    item.textContent = option.textContent;
    timeList.append(item);
    return item;
  });
  let activeTimeIndex = timeSelect.selectedIndex;

  function syncTimeButton() {
    timeValue.textContent = timeSelect.selectedOptions[0].textContent;
    timeOptions.forEach((item, index) =>
      item.setAttribute('aria-selected', String(index === timeSelect.selectedIndex)));
  }

  function focusTimeOption(index) {
    activeTimeIndex = Math.max(0, Math.min(timeOptions.length - 1, index));
    timeOptions.forEach((item, i) => item.classList.toggle('is-active', i === activeTimeIndex));
    const item = timeOptions[activeTimeIndex];
    timeButton.setAttribute('aria-activedescendant', item.id);
    if (item.offsetTop < timeList.scrollTop || item.offsetTop + item.offsetHeight > timeList.scrollTop + timeList.clientHeight) {
      timeList.scrollTop = Math.max(0, item.offsetTop - timeList.clientHeight + item.offsetHeight);
    }
  }

  function showTimeOptions(open) {
    timeList.hidden = !open;
    timeButton.setAttribute('aria-expanded', String(open));
    if (open) focusTimeOption(timeSelect.selectedIndex);
    else timeButton.removeAttribute('aria-activedescendant');
  }

  function selectTime(index) {
    timeSelect.selectedIndex = index;
    syncTimeButton();
    showTimeOptions(false);
    timeSelect.dispatchEvent(new Event('input', { bubbles: true }));
    timeSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  timeButton.addEventListener('click', () => showTimeOptions(timeList.hidden));
  timeButton.addEventListener('keydown', event => {
    const open = !timeList.hidden;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (!open) showTimeOptions(true);
        else focusTimeOption(activeTimeIndex + (event.key === 'ArrowDown' ? 1 : -1));
        break;
      case 'Home':
      case 'End':
        if (!open) return;
        event.preventDefault();
        focusTimeOption(event.key === 'Home' ? 0 : timeOptions.length - 1);
        break;
      case 'Enter':
      case ' ':
        if (!open) return;
        event.preventDefault();
        selectTime(activeTimeIndex);
        break;
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        showTimeOptions(false);
        break;
      case 'Tab':
        showTimeOptions(false);
        break;
    }
  });
  timeList.addEventListener('click', event => {
    const index = timeOptions.indexOf(event.target.closest('[role=option]'));
    if (index >= 0) {
      selectTime(index);
      timeButton.focus({ preventScroll: true });
    }
  });
  timePicker.addEventListener('focusout', event => {
    if (!timePicker.contains(event.relatedTarget)) showTimeOptions(false);
  });
  timeList.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') event.preventDefault();
  });
  timeSelect.form?.addEventListener('reset', () => {
    showTimeOptions(false);
    queueMicrotask(syncTimeButton);
  });
  syncTimeButton();
  timeSelect.hidden = true;
  timePicker.querySelector('label').htmlFor = timeButton.id;
  timeButton.hidden = false;
}
enhancePicker(timeSelect);
document.addEventListener('pointerdown', event => {
  for (const trigger of document.querySelectorAll('.time-trigger[aria-expanded="true"]')) {
    if (!trigger.closest('.time-picker').contains(event.target)) trigger.click();
  }
});
const results = document.querySelector('#results');
const allergenLabels = { молоко:'Молоко', яйца:'Яйца', глютен:'Глютен', рыба:'Рыба', орехи:'Орехи', кунжут:'Кунжут', соя:'Соя' };
let target;
let settings;
let menus;
let active = 0;
let opened = null;
let demoIndex = -1;
let showingDemo = false;

document.querySelector('#metrics').innerHTML = metrics.map(([label, unit], index) =>
  `<label class="field">${label}<span class="input-wrap"><input name="target${index}" type="number" inputmode="decimal" min="0.1" max="100000" step="any" placeholder="Например, ${demoTargets[0][index]}" required><span class="unit">${unit}</span></span></label>`
).join('');
document.querySelector('#allergens').innerHTML = Object.entries(allergenLabels).map(([value, label]) =>
  `<label><input type="checkbox" name="allergens" value="${value}"><span>${label}</span></label>`
).join('');

document.querySelector('#demo').addEventListener('click', () => {
  form.requestSubmit(form.querySelector('button[name=demo]'));
});

form.addEventListener('input', () => {
  if (!results.hidden) results.hidden = true;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  showingDemo = event.submitter?.name === 'demo';
  if (showingDemo) {
    demoIndex = (demoIndex + 1) % demoTargets.length;
    demoTargets[demoIndex].forEach((value, index) => { form.elements[`target${index}`].value = value; });
  }
  const data = new FormData(form);
  target = metrics.map((_, index) => Number(data.get(`target${index}`)));
  settings = {
    day: data.get('day'), time: Number(data.get('time')), cold: data.has('cold'),
    favorites: splitList(data.get('favorites')), excluded: splitList(data.get('excluded')),
    allergens: data.getAll('allergens'),
  };
  menus = rankMenus(target, settings);
  active = 0;
  opened = null;
  render();
  results.focus({ preventScroll: true });
  results.scrollIntoView({ block: 'start' });
});

function signed(value) {
  return `${value > 0 ? '+' : ''}${number.format(value)}`;
}

function dishPhoto(dish) {
  return `<img class="catalog-photo" src="${catalogPhotoSource(dish)}" alt="" loading="lazy" decoding="async">`;
}

function replacementList(options) {
  if (!options.length) {
    return '<p class="dish-meta" role="status">С этим исключением подходящих замен нет. Попробуйте увеличить время на готовку, сохранив исключения и аллергены.</p>';
  }
  return `<ul class="swap-options">${options.map(option =>
    `<li><button type="button" data-dish="${option.id}"><img src="${catalogPhotoSource(option)}" alt="" loading="lazy" decoding="async" width="48" height="48"><span class="swap-option-copy"><strong>${option.name}</strong><small>${option.time} мин · ${number.format(option.values[0])} ккал</small></span><span class="swap-arrow" aria-hidden="true">→</span></button></li>`
  ).join('')}</ul>`;
}

function dishCard(dish, menu, changedSlot) {
  const options = menu ? replacements(menu, dish.slot, target, settings) : [];
  return `<article class="dish panel${changedSlot === dish.slot ? ' dish-replaced' : ''}">
    ${dishPhoto(dish)}
    <div class="dish-body">
      ${menu ? '<div class="dish-summary" style="display:flex;flex-direction:column">' : ''}
      <p class="eyebrow">${meals[dish.slot]}</p><h3>${dish.name}</h3>
      <p class="dish-meta">${dish.portion} г · ${dish.time} мин${dish.cold ? ' · хранить в холоде' : ''}</p>
      <p class="ingredients">${dish.ingredients.join(', ')}</p>
      <p class="dish-values">${number.format(dish.values[0])} ккал · Б ${number.format(dish.values[1])} г · Ж ${number.format(dish.values[2])} г · У ${number.format(dish.values[3])} г</p>
      ${recipeMarkup(dish)}
      ${dish.allergens.length ? `<p class="dish-meta">Аллергены — ${dish.allergens.join(', ')}</p>` : ''}
      ${menu ? (options.length ? `<button class="swap" type="button" data-slot="${dish.slot}" aria-expanded="${opened === dish.slot}" aria-controls="swap-panel-${dish.slot}">Заменить блюдо</button>` : '<p class="dish-meta">Подходящих замен нет</p>') : ''}
      ${menu ? '</div>' : ''}
      ${options.length ? `<div class="swap-panel${opened === dish.slot ? ' is-open' : ''}" id="swap-panel-${dish.slot}" ${opened === dish.slot ? '' : 'inert'}><div class="swap-panel-clip"><div class="swap-panel-content">
        <div class="field time-picker swap-picker">
          <label id="avoid-label-${dish.slot}" for="avoid-native-${dish.slot}">Исключить из нового блюда</label>
          <select id="avoid-native-${dish.slot}" data-avoid-slot="${dish.slot}">
            <option value="">Любой состав по настройкам</option>
            ${dish.ingredients.map((ingredient, index) => `<option value="${index}">${ingredient}</option>`).join('')}
          </select>
          <button id="avoid-trigger-${dish.slot}" class="time-trigger" type="button" role="combobox" aria-haspopup="listbox" aria-controls="avoid-options-${dish.slot}" aria-expanded="false" aria-labelledby="avoid-label-${dish.slot} avoid-value-${dish.slot}" hidden><span id="avoid-value-${dish.slot}"></span><span class="time-chevron" aria-hidden="true"></span></button>
          <ul id="avoid-options-${dish.slot}" class="time-options" role="listbox" aria-labelledby="avoid-label-${dish.slot}" hidden></ul>
        </div>
        <div data-replacement-list="${dish.slot}">${replacementList(options)}</div>
      </div></div></div>` : ''}
    </div>
  </article>`;
}

const catalogFilters = document.querySelector('#catalog-filters');
const catalogDishes = document.querySelector('#catalog-dishes');
const catalogQuery = document.querySelector('#catalog-query');
const catalogStatus = document.querySelector('#catalog-status');
const tabs = ['Все блюда', ...meals];
let catalogSlot = -1;
catalogFilters.innerHTML = tabs.map((label, index) =>
  `<button class="tab" type="button" data-catalog-slot="${index - 1}" aria-controls="catalog-dishes" aria-pressed="false">${label}</button>`
).join('');

function showCatalog() {
  for (const button of catalogFilters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', Number(button.dataset.catalogSlot) === catalogSlot);
  }
  const entries = searchDishes(catalogQuery.value, catalogSlot);
  const recent = entries.filter(dish => dish.id >= 42);
  const previous = entries.filter(dish => dish.id < 42);
  catalogDishes.innerHTML = [...recent, ...previous].map(dish => dishCard(dish)).join('');
  catalogStatus.textContent = entries.length ? `Найдено: ${entries.length}` : 'Блюда не найдены. Попробуйте другое название или ингредиент.';
}

catalogFilters.addEventListener('click', event => {
  const button = event.target.closest('[data-catalog-slot]');
  if (button) {
    catalogSlot = Number(button.dataset.catalogSlot);
    showCatalog();
  }
});
catalogQuery.addEventListener('input', () => {
  if (catalogQuery.value.trim()) catalogSlot = -1;
  showCatalog();
});
showCatalog();

function render(changedSlot) {
  results.hidden = false;
  const title = `<div class="section-title"><div>
    <p class="eyebrow">${showingDemo ? `ДЕМОПРИМЕР ${demoIndex + 1} ИЗ ${demoTargets.length}` : 'РЕЗУЛЬТАТ ПОДБОРА'}</p>
    <h2 id="result-title">Меню на день</h2></div>
    ${showingDemo ? '<button class="demo" type="submit" form="form" name="demo" formnovalidate>Следующий демопример</button>' : ''}
    </div>`;
  if (!menus.length) {
    results.innerHTML = `${title}<div class="panel result-copy"><h3>В каталоге нет подходящего меню</h3><p>Попробуйте увеличить время на готовку или разрешить хранение перекуса в холоде, если есть холодильник. Сохраните исключённые ингредиенты и аллергены. Если это не поможет, нужно расширить каталог блюд.</p></div>`;
    return;
  }
  const menu = menus[active];
  const values = totals(menu);
  const error = distance(menu, target);
  results.innerHTML = `${title}
    <p class="result-copy" role="status">${error === 0 ? 'Точное совпадение с заданными значениями.' : `Среднее отклонение от заданных значений — ${number.format(error)} %.`}</p>
    <p class="preference-summary" hidden></p>
    <div class="tabs" role="group" aria-label="Подходящие меню">${menus.map((_, index) => `<button class="tab" type="button" data-menu="${index}" aria-pressed="${index === active}">Вариант ${index + 1}</button>`).join('')}</div>
    <div class="panel${changedSlot !== undefined ? ' comparison-updated' : ''}"><table class="comparison"><caption>КБЖУ за день</caption><thead><tr><th scope="col">Показатель</th><th scope="col">Задано</th><th scope="col">В этом меню</th><th scope="col">Разница</th></tr></thead>
    <tbody>${metrics.map(([label, unit], index) => {
      const delta = values[index] - target[index];
      return `<tr><th scope="row">${label}</th><td>${number.format(target[index])} ${unit}</td><td>${number.format(values[index])} ${unit}</td><td>${signed(delta)} ${unit} (${signed(delta / target[index] * 100)} %)</td></tr>`;
    }).join('')}</tbody></table></div>
    <div class="dish-grid result-dishes">${menu.map(dish => dishCard(dish, menu, changedSlot)).join('')}</div>`;
  results.querySelectorAll("select[data-avoid-slot]").forEach(enhancePicker);
  alignDishSummaries();
  const details = [];
  if (settings.favorites.length) {
    const found = settings.favorites.filter(item => menu.some(dish => matchesIngredient(dish, item)));
    details.push(found.length ? `Из любимого в меню: ${found.join(', ')}.` : 'Любимых продуктов в этом варианте нет.');
  }
  if (settings.excluded.length) details.push(`Исключено из подбора: ${settings.excluded.join(', ')}.`);
  if (details.length) {
    const summary = results.querySelector('.preference-summary');
    summary.textContent = details.join(' ');
    summary.hidden = false;
  }
}

function alignDishSummaries() {
  const summaries = Array.from(results.querySelectorAll('.dish-summary'));
  const rows = new Map();
  for (const summary of summaries) summary.style.minHeight = '';
  for (const summary of summaries) {
    const top = summary.closest('.dish').offsetTop;
    const row = rows.get(top) ?? [];
    row.push(summary);
    rows.set(top, row);
  }
  for (const row of rows.values()) {
    const height = Math.max(...row.map(summary => summary.offsetHeight));
    for (const summary of row) summary.style.minHeight = `${height}px`;
  }
}

window.addEventListener('resize', alignDishSummaries);
document.fonts?.ready.then(alignDishSummaries);

function replacementIngredient(menu, slot) {
  const index = results.querySelector(`[data-avoid-slot="${slot}"]`)?.value;
  return menu[slot].ingredients[index] ?? '';
}

results.addEventListener('change', event => {
  const select = event.target.closest('[data-avoid-slot]');
  if (!select) return;
  const slot = Number(select.dataset.avoidSlot);
  const menu = menus[active];
  const options = replacements(menu, slot, target, settings, replacementIngredient(menu, slot));
  results.querySelector(`[data-replacement-list="${slot}"]`).innerHTML = replacementList(options);
});

results.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { menu, slot, dish } = button.dataset;
  let focus;
  let changedSlot;
  if (menu !== undefined) {
    active = Number(menu);
    opened = null;
    focus = `[data-menu="${menu}"]`;
  } else if (slot !== undefined) {
    opened = opened === Number(slot) ? null : Number(slot);
    for (const toggle of results.querySelectorAll('button[data-slot]')) {
      const expanded = opened === Number(toggle.dataset.slot);
      const panel = document.getElementById(toggle.getAttribute('aria-controls'));
      if (!expanded && panel.contains(document.activeElement)) toggle.focus({ preventScroll: true });
      toggle.setAttribute('aria-expanded', expanded);
      const picker = panel.querySelector('.time-trigger[aria-expanded="true"]');
      if (!expanded && picker) picker.click();
      panel.inert = !expanded;
      panel.classList.toggle('is-open', expanded);
    }
    return;
  } else if (dish !== undefined) {
    const chosen = dishes[Number(dish)];
    const current = menus[active];
    if (!chosen || !replacements(current, chosen.slot, target, settings, replacementIngredient(current, chosen.slot)).includes(chosen)) return;
    changedSlot = chosen.slot;
    menus[active] = current.map((item, index) => index === chosen.slot ? chosen : item);
    opened = null;
    focus = `[data-slot="${chosen.slot}"]`;
  } else {
    return;
  }
  render(changedSlot);
  results.querySelector(focus)?.focus({ preventScroll: true });
});

