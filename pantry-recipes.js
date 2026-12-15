import { products, recipeNutrition } from './products.js?v=1';

const groupNames = {
  base: 'Гарнир', bread: 'Хлеб', dairy: 'Молочные продукты', fruit: 'Фрукты',
  milk: 'Молоко', oats: 'Хлопья', protein: 'Мясо, рыба, яйца и бобовые',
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
  const vegetableStep = name => products[name].group === 'veg'
    ? `Приготовьте на пару: ${name}.` : `Вымойте и нарежьте: ${name}.`;
  const baseStep = name => `Приготовьте гарнир по инструкции на упаковке: ${name}.`;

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
      }
    }
  }

  for (const base of get('base')) {
    if (['гречка', 'рис', 'бурый рис', 'киноа', 'булгур'].includes(base)) {
      add(0, 'Каша на воде', [[base, 220]], [baseStep(base)], 25);
      for (const fruit of get('fruit')) {
        add(0, 'Каша с фруктами', [[base, 200], [fruit, 100]],
          [baseStep(base), `Подготовьте и добавьте: ${fruit}.`], 25);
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
      add(3, 'Горячее с гарниром', [[protein, 150], [base, 160]], steps, Math.max(time, 25));
      for (const veg of vegetables) {
        add(1, 'Боул', [[protein, 150], [base, 160], [veg, 120]],
          [...steps, vegetableStep(veg), 'Соедините всё в тарелке.'], Math.max(time, 25));
      }
    }
  }

  for (const dairy of get('dairy')) {
    add(2, 'Перекус', [[dairy, 180]], ['Отмерьте порцию и подавайте охлаждённой.'], 5, true);
    for (const fruit of get('fruit')) {
      const steps = [`Подготовьте и нарежьте: ${fruit}.`, `Добавьте: ${dairy}.`];
      add(0, 'Завтрак с фруктами', [[dairy, 180], [fruit, 120]], steps, 5);
      add(2, 'Перекус с фруктами', [[dairy, 120], [fruit, 100]], steps, 5, true);
    }
  }

  for (const fruit of get('fruit')) {
    const prep = `Вымойте и подготовьте: ${fruit}.`;
    add(2, 'Свежие фрукты', [[fruit, 150]], [prep], 5);
    for (const topping of get('topping')) {
      add(2, 'Фруктовый перекус', [[fruit, 150], [topping, 20]],
        [prep, `Добавьте: ${topping}.`], 5);
    }
  }

  for (const bread of get('bread')) {
    for (const veg of get('salad')) {
      add(2, 'Перекус с хлебом', [[bread, 50], [veg, 100]], [vegetableStep(veg), 'Подайте с хлебом.'], 5);
    }
  }
  return recipes;
}

export function productSearchText(name) {
  const aliases = { говядина: ' говяжий мясо', томаты: ' помидор помидоры', 'овсяные хлопья': ' овсянка геркулес', картофель: ' картошка' };
  return `${name} ${groupNames[products[name].group] ?? ''}${aliases[name] ?? ''}`.toLowerCase().replaceAll('ё', 'е');
}
