export const meals = ['Завтрак', 'Обед', 'Перекус', 'Ужин'];
export const metrics = [['Калории','ккал'], ['Белки','г'], ['Жиры','г'], ['Углеводы','г']];
export const demoTargets = [
  [2100, 100, 70, 260],
  [1950, 90, 65, 250],
  [2200, 115, 75, 270],
  [2050, 120, 75, 225],
  [2150, 95, 65, 295],
  [2000, 110, 60, 250],
  [2250, 125, 75, 270],
  [2050, 85, 70, 270],
];

const recipes = [
  ['Овсянка с бананом и черникой','овсяные хлопья, молоко, банан, черника',330,[455,16,12,71],15,'молоко,глютен'],
  ['Омлет с томатами и тостом','яйца, томаты, цельнозерновой хлеб, оливковое масло',300,[440,24,21,39],20,'яйца,глютен'],
  ['Творог с клубникой и мёдом','творог, клубника, мёд, овсяные хлопья',300,[420,30,11,50],10,'молоко,глютен'],
  ['Гречневая каша с яблоком','гречка, яблоко, изюм, подсолнечное масло',340,[460,12,14,72],25,''],
  ['Боул с курицей и киноа','курица, киноа, авокадо, томаты, огурец, руккола, оливковое масло',440,[640,43,23,65],30,''],
  ['Лосось с рисом и брокколи','лосось, рис, брокколи, оливковое масло',430,[675,36,26,74],35,'рыба'],
  ['Паста с говядиной и перцем','паста, говядина, сладкий перец, томаты, оливковое масло',430,[715,39,24,86],35,'глютен'],
  ['Кускус с нутом и овощами','кускус, нут, морковь, огурец, подсолнечное масло',450,[670,22,22,96],20,'глютен'],
  ['Йогурт с бананом и гранолой','йогурт, банан, гранола',250,[330,12,9,50],5,'молоко,глютен',true,true],
  ['Яблоко и миндаль','яблоко, миндаль',205,[250,7,15,28],5,'орехи'],
  ['Пита с хумусом и огурцом','пита, нут, кунжут, огурец, лимон, оливковое масло',200,[375,13,14,49],10,'глютен,кунжут',true],
  ['Банан и зерновые крекеры','банан, цельнозерновые крекеры',180,[335,7,9,57],5,'глютен',false,true],
  ['Индейка с картофелем и фасолью','индейка, картофель, стручковая фасоль, оливковое масло',430,[565,42,19,57],40,''],
  ['Треска с гречкой и морковью','треска, гречка, морковь, оливковое масло',420,[580,39,17,68],30,'рыба'],
  ['Чечевица с рисом и шпинатом','чечевица, бурый рис, шпинат, подсолнечное масло',440,[610,24,18,88],30,''],
  ['Курица с пастой и томатами','курица, цельнозерновая паста, томаты, оливковое масло',430,[650,46,19,74],25,'глютен'],
];

const newRecipes = [
  [
    ['Йогурт с бананом и клубникой','греческий йогурт, банан, клубника, мёд',320,[420,24,12,54],10,'молоко'],
    ['Гречка с бананом и черникой','гречка, банан, черника, льняное семя',340,[430,13,10,72],25,''],
    ['Рисовая каша с грушей','рис, груша, молоко, корица',340,[455,13,11,76],25,'молоко'],
    ['Тост с яйцом и авокадо','цельнозерновой хлеб, яйца, авокадо',230,[450,20,22,43],15,'яйца,глютен'],
    ['Тофу с перцем и томатами','тофу, сладкий перец, томаты, оливковое масло',330,[410,25,22,28],20,'соя'],
  ],
  [
    ['Индейка с булгуром и морковью','индейка, булгур, морковь, оливковое масло',440,[640,44,20,71],35,'глютен'],
    ['Треска с картофелем и горошком','треска, картофель, зелёный горошек, оливковое масло',440,[565,39,17,64],35,'рыба'],
    ['Бурый рис с курицей и горошком','бурый рис, курица, зелёный горошек, оливковое масло',440,[650,42,18,80],35,''],
    ['Чечевичный суп с тостом','чечевица, томаты, морковь, цельнозерновой хлеб, оливковое масло',460,[635,28,15,97],35,'глютен'],
    ['Киноа с тофу и брокколи','киноа, тофу, брокколи, оливковое масло',440,[650,32,26,72],30,'соя'],
  ],
  [
    ['Груша и тыквенные семечки','груша, тыквенные семечки',220,[280,10,14,29],5,''],
    ['Апельсин и семечки подсолнечника','апельсин, семечки подсолнечника',230,[275,8,15,27],5,''],
    ['Яблоко с цельнозерновыми хлебцами','яблоко, цельнозерновые хлебцы',240,[310,7,5,59],5,'глютен',false,true],
    ['Творог с черникой','творог, черника, мёд',260,[330,27,10,33],5,'молоко',true],
    ['Йогурт с персиком и овсяными хлопьями','йогурт, персик, овсяные хлопья',280,[340,14,8,53],10,'молоко,глютен',true,true],
  ],
  [
    ['Лосось с киноа и спаржей','лосось, киноа, спаржа, оливковое масло',410,[640,39,28,58],35,'рыба'],
    ['Тефтели из индейки с рисом и кабачком','индейка, бурый рис, кабачок, оливковое масло',430,[600,43,20,62],40,''],
    ['Курица с бататом и стручковой фасолью','курица, батат, стручковая фасоль, оливковое масло',430,[570,42,18,60],35,''],
    ['Гречка с грибами и тофу','гречка, шампиньоны, тофу, оливковое масло',430,[570,28,22,64],30,'соя'],
    ['Рагу из белой фасоли с картофелем','белая фасоль, картофель, шпинат, оливковое масло',450,[590,24,18,83],35,''],
  ],
];

const addedRecipes = [
  [0, ['Яичница со шпинатом и тостом','яйца, шпинат, цельнозерновой хлеб, оливковое масло',270,[430,23,20,39],15,'яйца,глютен']],
  [0, ['Творог с грушей и грецкими орехами','творог, груша, грецкие орехи',300,[415,27,19,34],10,'молоко,орехи']],
  [2, ['Банан с грецкими орехами','банан, грецкие орехи',175,[300,6,18,31],5,'орехи']],
  [2, ['Молочный коктейль с бананом и греческим йогуртом','молоко, банан, греческий йогурт',320,[245,16,5,34],5,'молоко',true,true]],
  [2, ['Молочный коктейль с бананом и клубникой','молоко, банан, клубника, натуральный йогурт',330,[230,11,5,35],5,'молоко',true,true]],
  [2, ['Яйца с огурцом и хлебцами','яйца, огурец, цельнозерновые хлебцы',240,[280,17,11,28],15,'яйца,глютен',true]],
  // Approximate values per portion, summed from USDA FoodData Central ingredient data.
  // Oats 50 g dry + banana 100 g + water 120 g.
  [0, ['Овсянка с бананом','овсяные хлопья, банан, вода',270,[279,8,4,57],10,'глютен']],
  // Cooked chicken 120 g + boiled potato 150 g + cucumber 80 g + olive oil 5 g.
  [1, ['Курица с картошкой и огурцом','курица, картофель, огурец, оливковое масло',355,[385,41,10,33],35,'']],
  // Edible weight: apple 150 g + pear 150 g.
  [2, ['Яблоко и груша','яблоко, груша',300,[164,1,0.5,44],5,'']],
  // Cooked white rice 150 g + cooked red kidney beans 120 g + boiled carrot 80 g + olive oil 5 g.
  [3, ['Рис с фасолью и морковью','рис, красная фасоль, морковь, оливковое масло',355,[420,15,6,76],20,'']],
];

function createDish([name, list, portion, values, time, allergens, cold = false, training = false], slot, id) {
  return {
    id, slot, name, ingredients: list.split(', '), portion, values, time,
    allergens: allergens ? allergens.split(',') : [], cold, training,
  };
}

export const dishes = [
  ...recipes.map((recipe, id) => createDish(recipe, Math.floor(id / 4), id)),
  ...newRecipes.flatMap((group, slot) => group.map((recipe, index) =>
    createDish(recipe, slot, recipes.length + slot * group.length + index))),
  ...addedRecipes.map(([slot, recipe], index) =>
    createDish(recipe, slot, recipes.length + newRecipes.flat().length + index)),
];

const dishesBySlot = meals.map((_, slot) => dishes.filter(dish => dish.slot === slot));

function combineMeals([breakfasts, lunches, snacks, dinners]) {
  return breakfasts.flatMap(breakfast => lunches.flatMap(lunch =>
    snacks.flatMap(snack => dinners.map(dinner => [breakfast, lunch, snack, dinner]))));
}

export const dailyMenus = combineMeals(dishesBySlot);

export const splitList = value => String(value ?? '').toLowerCase().replaceAll('ё', 'е')
  .split(/[,;\n]+/).map(word => word.trim()).filter(Boolean);

const ingredientAliases = [
  [/^(куриц|курин|куроч)/, 'курица'],
  [/^(помидор|томат)/, 'томаты'],
  [/^(картош|картофел)/, 'картофель'],
  [/^(яич|яйц|яиц)/, 'яйца'],
  [/^(овся|геркулес)/, 'овес'],
  [/^рис(?:а|у|ом|е|ов[а-я]*|)$/u, 'рис'],
  [/^(греч|гречнев)/, 'гречка'],
  [/^огур/, 'огурец'],
  [/^морков/, 'морковь'],
  [/^фасол/, 'фасоль'],
  [/^ябл/, 'яблоко'],
  [/^груш/, 'груша'],
  [/^банан/, 'банан'],
  [/^молок/, 'молоко'],
  [/^(йогурт|йогорт)/, 'йогурт'],
  [/^творог/, 'творог'],
  [/^орех/, 'орехи'],
  [/^(лосос|семг)/, 'лосось'],
];

function words(text) {
  return String(text ?? '').normalize('NFC').toLowerCase().replaceAll('ё', 'е').match(/[а-яa-z0-9]+/g) ?? [];
}

function terms(text) {
  return words(text).map(word => ingredientAliases.find(([pattern]) => pattern.test(word))?.[1] ?? word);
}

function includesTerm(tags, term) {
  return tags.has(term) || (term.length >= 4 && [...tags].some(tag => tag.startsWith(term)));
}

const dishIndex = new Map(dishes.map(dish => {
  const ingredients = dish.ingredients.map(ingredient => new Set(terms(ingredient)));
  const allergens = new Set(dish.allergens.flatMap(terms));
  const searchFields = [dish.name, meals[dish.slot], ...dish.ingredients, ...dish.allergens];
  const search = new Set(searchFields.flatMap(field => [...words(field), ...terms(field)]));
  return [dish.id, { ingredients, allergens, search }];
}));

export function matchesIngredient(dish, query) {
  const queryTerms = terms(query);
  if (!queryTerms.length) return false;
  const entry = dishIndex.get(dish.id);
  if (!entry) return false;
  return [...entry.ingredients, entry.allergens].some(tags => queryTerms.every(term => includesTerm(tags, term)));
}

export function searchDishes(query, slot = -1) {
  const queryTerms = terms(query);
  return dishes.filter(dish => {
    if (slot >= 0 && dish.slot !== slot) return false;
    const search = dishIndex.get(dish.id).search;
    return queryTerms.every(term => search.has(term)
      || (term.length >= 2 && [...search].some(word => word.startsWith(term))));
  });
}

export function isAllowed(dish, { excluded = [], allergens = [], cold = true, time = Infinity } = {}) {
  return dish.time <= time && (!dish.cold || cold)
    && !excluded.some(word => matchesIngredient(dish, word))
    && !allergens.some(word => dishIndex.get(dish.id)?.allergens.has(terms(word)[0]));
}

export function totals(menu) {
  return metrics.map((_, index) => menu.reduce((sum, dish) => sum + dish.values[index], 0));
}

export function distance(menu, target) {
  return totals(menu).reduce((sum, value, index) => sum + Math.abs(value - target[index]) / target[index] * 100, 0) / metrics.length;
}

function byScore(candidates, target, settings) {
  const favoriteKeys = new Set();
  const favorites = (settings.favorites ?? []).filter(word => {
    const key = terms(word).join(' ');
    if (!key || favoriteKeys.has(key)) return false;
    favoriteKeys.add(key);
    return true;
  });
  const dishFavoriteMasks = new Map();
  const favoriteMatches = dish => {
    if (!dishFavoriteMasks.has(dish.id)) {
      dishFavoriteMasks.set(dish.id, favorites.map(word => matchesIngredient(dish, word)));
    }
    return dishFavoriteMasks.get(dish.id);
  };
  return candidates.map(menu => ({
    menu,
    score: distance(menu, target) - 2 * favorites.filter((_, i) => menu.some(dish => favoriteMatches(dish)[i])).length,
    training: Number(settings.day === 'training' && menu[2].training),
  })).sort((a, b) => a.score - b.score || b.training - a.training)
    .map(candidate => candidate.menu);
}

export function rankMenus(target, settings, catalog) {
  const candidates = catalog
    ? catalog.filter(menu => menu.every(dish => isAllowed(dish, settings)))
    : combineMeals(dishesBySlot.map(group => group.filter(dish => isAllowed(dish, settings))));
  const ranked = byScore(candidates, target, settings);
  const selected = ranked.slice(0, 1);
  for (const menu of ranked.slice(1, 25)) {
    if (selected.length === 3) break;
    if (selected.every(other => menu.filter((dish, slot) => dish.id !== other[slot].id).length >= 2)) {
      selected.push(menu);
    }
  }
  return [...selected, ...ranked.filter(menu => !selected.includes(menu))].slice(0, 3);
}

export function replacements(menu, slot, target, settings, ingredient = '') {
  const rules = { ...settings, excluded: [...(settings.excluded ?? []), ...splitList(ingredient)] };
  const candidates = dishesBySlot[slot].filter(dish => dish.id !== menu[slot].id && isAllowed(dish, rules))
    .map(dish => menu.map((original, index) => index === slot ? dish : original));
  return byScore(candidates, target, settings).map(candidate => candidate[slot]);
}
