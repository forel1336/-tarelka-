import { products, recipeNutrition } from './products.js?v=2';

const groupNames = {
  base: 'Гарнир', bread: 'Хлеб', dairy: 'Молочные продукты', fruit: 'Фрукты',
  milk: 'Молоко', oats: 'Хлопья', protein: 'Мясо, рыба, яйца и бобовые', oil: 'Масло',
  salad: 'Свежие овощи', topping: 'Добавки', veg: 'Овощи для готовки',
};

function makeRecipe(slot, title, amounts, steps, time, cold = false) {
  const ingredients = amounts.map(([name]) => name);
  return {
    id: `home-${slot}-${title}-${ingredients.join('-')}`,
    slot,
    name: `${title} · ${ingredients.filter(name => name !== 'вода').join(', ')}`,
    ingredients, amounts, steps, time, cold,
    allergens: [...new Set(ingredients.map(name => products[name].allergen).filter(Boolean))],
    ...recipeNutrition(amounts),
  };
}

export function buildPantryRecipes(pantry) {
  const groups = {};
  for (const [name, { group }] of Object.entries(products)) {
    if (group && pantry.has(name)) (groups[group] ??= []).push(name);
  }
  const get = group => groups[group] ?? [];
  const recipes = [];
  const add = (...args) => recipes.push(makeRecipe(...args));
  const vegetables = [...get('veg'), ...get('salad')];
  const salad = get('salad');
  const legumes = get('protein').filter(name => ['нут', 'чечевица', 'белая фасоль', 'красная фасоль'].includes(name));
  const vegetableStep = name => products[name].group === 'veg'
    ? `Приготовьте на пару: ${name}.` : `Вымойте и нарежьте: ${name}.`;
  const baseStep = name => `Приготовьте гарнир по инструкции на упаковке: ${name}.`;
  const prepFruit = name => `Вымойте и подготовьте: ${name}.`;
  const seasonings = [
    ...(pantry.has('лимон') ? [['лимон', 15]] : []),
    ...get('oil').map(name => [name, 5]),
  ];

  for (const [index, first] of salad.entries()) {
    for (const second of salad.slice(index + 1)) {
      const amounts = [[first, 100], [second, 100]];
      const steps = [vegetableStep(first), vegetableStep(second), 'Смешайте овощи.'];
      add(2, 'Овощной салат', amounts, steps, 10);
      for (const [seasoning, grams] of seasonings) {
        add(3, 'Салат с заправкой', [...amounts, [seasoning, grams]],
          [...steps, `Добавьте: ${seasoning}.`], 10);
      }
      for (const legume of legumes) {
        add(1, 'Салат с бобовыми', [[legume, 140], ...amounts],
          [...steps, `Добавьте заранее отваренный продукт: ${legume}.`], 10);
      }
    }
  }

  if (get('oats').length) {
    const oats = 'овсяные хлопья';
    const liquids = ['вода', ...get('milk')];
    for (const liquid of liquids) {
      for (const fruit of [null, ...get('fruit')]) {
        const amounts = [[oats, 50], [liquid, 180]];
        if (fruit) amounts.push([fruit, 90]);
        const steps = [liquid === 'вода' ? 'Сварите хлопья на воде.' : 'Сварите хлопья на молоке.'];
        if (fruit) steps.push(`Подготовьте и добавьте: ${fruit}.`);
        add(0, 'Овсяная каша', amounts, steps, 10);
        for (const topping of get('topping')) {
          add(0, 'Овсяная каша с добавкой', [...amounts, [topping, 15]],
            [...steps, `Добавьте: ${topping}.`], 10);
        }
      }
    }
  }

  for (const base of get('base')) {
    if (['гречка', 'рис', 'бурый рис', 'киноа', 'булгур'].includes(base)) {
      add(0, 'Каша на воде', [[base, 220]], [baseStep(base)], 25);
      for (const fruit of get('fruit')) {
        add(0, 'Каша с фруктами', [[base, 200], [fruit, 100]],
          [baseStep(base), prepFruit(fruit), 'Добавьте фрукт в кашу.'], 25);
      }
    }
    for (const veg of vegetables) {
      add(1, 'Гарнир с овощами', [[base, 200], [veg, 140]],
        [baseStep(base), vegetableStep(veg), 'Соедините гарнир и овощи.'], 25);
    }
  }

  for (const protein of get('protein')) {
    const prep = products[protein].cook ?? `Прогрейте заранее сваренный продукт: ${protein}.`;
    const time = protein === 'говядина' ? 40 : ['тофу', 'яйца', 'нут', 'чечевица', 'белая фасоль', 'красная фасоль'].includes(protein) ? 15 : 30;
    add(protein === 'яйца' ? 0 : 3, 'Горячее', [[protein, 150]], [prep], time);
    for (const veg of vegetables) {
      const steps = [prep, vegetableStep(veg), 'Подавайте вместе.'];
      add(3, 'Горячее с овощами', [[protein, 150], [veg, 150]], steps, time);
      if (protein === 'яйца' || protein === 'тофу') {
        add(0, 'Горячий завтрак', [[protein, 120], [veg, 110]], steps, time);
      }
    }
    for (const base of get('base')) {
      const steps = [prep, baseStep(base)];
      const slot = base === 'картофель' || base === 'батат' ? 1 : 3;
      add(slot, 'Горячее с гарниром', [[protein, 150], [base, 160]], steps, Math.max(time, 25));
      for (const veg of vegetables) {
        add(1, 'Боул', [[protein, 150], [base, 160], [veg, 120]],
          [...steps, vegetableStep(veg), 'Соедините всё в тарелке.'], Math.max(time, 25));
      }
    }
  }

  for (const dairy of get('dairy')) {
    add(2, 'Перекус', [[dairy, 180]], ['Отмерьте порцию и подавайте охлаждённой.'], 5, true);
    for (const [topping, grams] of [
      ...get('topping').map(name => [name, 20]),
      ...(pantry.has('мёд') ? [['мёд', 10]] : []),
    ]) {
      add(2, 'Молочный перекус', [[dairy, 180], [topping, grams]],
        [`Смешайте молочную основу и добавку: ${dairy}, ${topping}.`], 5, true);
    }
    for (const fruit of get('fruit')) {
      const steps = [`Подготовьте и нарежьте: ${fruit}.`, `Добавьте: ${dairy}.`];
      add(0, 'Завтрак с фруктами', [[dairy, 180], [fruit, 120]], steps, 5);
      add(2, 'Перекус с фруктами', [[dairy, 120], [fruit, 100]], steps, 5, true);
    }
  }

  const fruitOptions = get('fruit');
  for (const [index, fruit] of fruitOptions.entries()) {
    const prep = prepFruit(fruit);
    add(2, 'Свежие фрукты', [[fruit, 150]], [prep], 5);
    for (const otherFruit of fruitOptions.slice(index + 1)) {
      add(2, 'Фруктовый салат', [[fruit, 100], [otherFruit, 100]],
        [prep, prepFruit(otherFruit), 'Нарежьте фрукты и смешайте в миске.'], 10);
    }
    for (const topping of get('topping')) {
      add(2, 'Фруктовый перекус', [[fruit, 150], [topping, 20]],
        [prep, `Добавьте: ${topping}.`], 5);
    }
  }

  for (const veg of salad.filter(name => ['огурец', 'сладкий перец'].includes(name))) {
    add(2, 'Овощные палочки', [[veg, 140]],
      [vegetableStep(veg), 'Нарежьте овощ длинными полосками.'], 5);
  }
  for (const topping of get('topping').filter(name =>
    ['миндаль', 'грецкие орехи', 'тыквенные семечки', 'семечки подсолнечника'].includes(name))) {
    add(2, 'Орехи и семечки', [[topping, 25]], ['Отмерьте порцию очищенных орехов или семечек.'], 5);
  }

  for (const fruit of get('fruit').filter(name => ['яблоко', 'груша', 'персик'].includes(name))) {
    if (pantry.has('корица')) {
      add(2, 'Запечённый фрукт', [[fruit, 160], ['корица', 1]],
        [prepFruit(fruit), 'Нарежьте фрукт, посыпьте корицей и запеките до мягкости.'], 25);
    }
  }

  for (const bread of get('bread')) {
    for (const veg of get('salad')) {
      add(2, 'Перекус с хлебом', [[bread, 50], [veg, 100]], [vegetableStep(veg), 'Подайте с хлебом.'], 5);
    }
    for (const legume of legumes) {
      add(2, 'Хлеб с пастой из бобовых', [[bread, 60], [legume, 100]],
        [`Разомните заранее сваренные бобовые: ${legume}.`, 'Подавайте с хлебом.'], 10);
    }
  }
  return recipes;
}

export function productSearchText(name) {
  const aliases = { говядина: ' говяжий мясо', томаты: ' помидор помидоры', 'овсяные хлопья': ' овсянка геркулес', картофель: ' картошка' };
  return `${name} ${groupNames[products[name].group] ?? ''}${aliases[name] ?? ''}`.toLowerCase().replaceAll('ё', 'е');
}
