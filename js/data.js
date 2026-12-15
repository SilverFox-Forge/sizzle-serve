// Static game data: restaurants, upgrades, boosters, achievements, level generation.

export const RESTAURANTS = [
  {
    id: 'burger', name: 'Sizzle Stack', tag: 'Burgers & Fries', emoji: '🍔', price: 1,
    theme: { a: '#ff9a4d', b: '#ff5e3a', wall: '#ffe2b8', accent: '#e8482c' },
    unlock: null,
    main: { id: 'grill', name: 'Grill', cook: 4.2, burn: 6.5, feeds: 'topping', topping: 'patty' },
    board: {
      name: 'Burger Board', base: { name: 'Bun' }, required: ['patty'],
      toppings: [
        { id: 'patty', name: 'Patty', fromMain: true },
        { id: 'cheese', name: 'Cheese' },
        { id: 'lettuce', name: 'Lettuce' },
        { id: 'tomato', name: 'Tomato' },
        { id: 'onion', name: 'Onion' },
      ],
    },
    side: { id: 'fryer', name: 'Fryer', itemName: 'Fries', cook: 5, burn: 7.5 },
    drink: { id: 'soda', name: 'Soda', itemName: 'Cola', fill: 3.2 },
  },
  {
    id: 'bakery', name: 'Sugar Cloud', tag: 'Bakery & Desserts', emoji: '🧁', price: 1.35,
    theme: { a: '#ffb3d9', b: '#e86fb0', wall: '#ffe6f3', accent: '#d4478f' },
    unlock: { prev: 'burger', level: 8, cost: 1200 },
    main: { id: 'oven', name: 'Oven', cook: 4.6, burn: 6.5, feeds: 'base' },
    board: {
      name: 'Decorating', base: null, required: [],
      toppings: [
        { id: 'straw', name: 'Strawberry' },
        { id: 'choco', name: 'Chocolate' },
        { id: 'cherry', name: 'Cherry' },
        { id: 'candy', name: 'Candy' },
      ],
    },
    side: { id: 'donut', name: 'Donut Fryer', itemName: 'Donut', cook: 5, burn: 7 },
    // Coffee is brewed to order: tap the machine to start a cup.
    drink: { id: 'coffee', name: 'Coffee', itemName: 'Coffee', fill: 2, manual: true },
  },
  {
    id: 'pizza', name: 'Crust & Co.', tag: 'Pizza & Pasta', emoji: '🍕', price: 1.75,
    theme: { a: '#9ad86a', b: '#3f9b4e', wall: '#eaf6dc', accent: '#c8372d' },
    unlock: { prev: 'bakery', level: 8, cost: 3500 },
    // Pizzas are built first, then baked: tap a finished plate to slide it into the oven.
    main: { id: 'pizzaoven', name: 'Pizza Oven', cook: 4.6, burn: 6.5, feeds: 'bake' },
    board: {
      name: 'Toppings', base: { name: 'Dough' }, required: [],
      toppings: [
        { id: 'mush', name: 'Mushroom' },
        { id: 'olive', name: 'Olive' },
        { id: 'pepper', name: 'Chili' },
        { id: 'bacon', name: 'Bacon' },
      ],
    },
    side: { id: 'pot', name: 'Pasta Pot', itemName: 'Pasta', cook: 5.5, burn: 6.5 },
    drink: { id: 'lemon', name: 'Lemonade', itemName: 'Lemonade', fill: 3.4 },
  },
  {
    id: 'sushi', name: 'Koi Bowl', tag: 'Sushi & Asian', emoji: '🍣', price: 2.2,
    theme: { a: '#8fd3ff', b: '#3d7bd9', wall: '#e3f1ff', accent: '#e0505b' },
    unlock: { prev: 'pizza', level: 8, cost: 8000 },
    main: { id: 'rice', name: 'Rice Cooker', cook: 4.8, burn: 6, feeds: 'base' },
    board: {
      name: 'Sushi Bar', base: null, required: [],
      toppings: [
        { id: 'salmon', name: 'Salmon' },
        { id: 'avo', name: 'Avocado' },
        { id: 'cuke', name: 'Cucumber' },
        { id: 'shrimp', name: 'Shrimp' },
      ],
    },
    side: { id: 'steamer', name: 'Steamer', itemName: 'Dumplings', cook: 5, burn: 6 },
    drink: { id: 'tea', name: 'Tea', itemName: 'Tea', fill: 3.2 },
  },
  {
    id: 'hotdog', name: 'Dog Days', tag: 'Hot Dogs & Shakes', emoji: '🌭', price: 2.6,
    theme: { a: '#ffd04d', b: '#f08a1c', wall: '#fff1c9', accent: '#d9481c' },
    unlock: { prev: 'sushi', level: 8, cost: 14000 },
    main: { id: 'roller', name: 'Sausage Grill', cook: 4.2, burn: 6, feeds: 'topping', topping: 'sausage' },
    board: {
      name: 'Hot Dog Board', base: { name: 'Bun' }, required: ['sausage'],
      toppings: [
        { id: 'sausage', name: 'Sausage', fromMain: true },
        { id: 'ketchup', name: 'Ketchup' },
        { id: 'mustard', name: 'Mustard' },
        { id: 'onions', name: 'Onions' },
        { id: 'relish', name: 'Relish' },
      ],
    },
    side: { id: 'ringfryer', name: 'Fryer', itemName: 'Onion Rings', cook: 4.8, burn: 6.5 },
    drink: { id: 'shake', name: 'Shakes', itemName: 'Milkshake', fill: 3 },
  },
  {
    id: 'taco', name: 'Taco Fiesta', tag: 'Tacos & Nachos', emoji: '🌮', price: 3,
    theme: { a: '#ffb347', b: '#e0532c', wall: '#fff0d6', accent: '#2c9e6b' },
    unlock: { prev: 'hotdog', level: 8, cost: 22000 },
    main: { id: 'comal', name: 'Comal', cook: 4, burn: 5.8, feeds: 'base' },
    board: {
      name: 'Taco Bar', base: null, required: [],
      toppings: [
        { id: 'beef', name: 'Beef' },
        { id: 'cheese', name: 'Cheese' },
        { id: 'salsa', name: 'Salsa' },
        { id: 'guac', name: 'Guac' },
      ],
    },
    side: { id: 'chipfryer', name: 'Chip Fryer', itemName: 'Nachos', cook: 4.6, burn: 6 },
    drink: { id: 'agua', name: 'Agua Fresca', itemName: 'Agua Fresca', fill: 3 },
  },
  {
    id: 'breakfast', name: 'Sunny Side Café', tag: 'Pancakes & Brunch', emoji: '🥞', price: 3.4,
    theme: { a: '#ffe27a', b: '#f2a922', wall: '#fffbe6', accent: '#e2762b' },
    unlock: { prev: 'taco', level: 8, cost: 32000 },
    main: { id: 'griddle', name: 'Griddle', cook: 4.2, burn: 5.6, feeds: 'base' },
    board: {
      name: 'Pancake Bar', base: null, required: [],
      toppings: [
        { id: 'butter', name: 'Butter' },
        { id: 'syrup', name: 'Syrup' },
        { id: 'blueberry', name: 'Blueberry' },
        { id: 'banana', name: 'Banana' },
      ],
    },
    side: { id: 'pan', name: 'Egg Pan', itemName: 'Eggs & Bacon', cook: 4.6, burn: 5.6 },
    drink: { id: 'oj', name: 'Juicer', itemName: 'Orange Juice', fill: 2, manual: true },
  },
  {
    id: 'icecream', name: 'Frosty Swirl', tag: 'Ice Cream & Waffles', emoji: '🍦', price: 3.8,
    theme: { a: '#b9e8ff', b: '#7a8cff', wall: '#f1f4ff', accent: '#ff6fa8' },
    unlock: { prev: 'breakfast', level: 8, cost: 45000 },
    main: { id: 'coneiron', name: 'Cone Maker', cook: 4, burn: 5.6, feeds: 'base' },
    board: {
      name: 'Scoop Bar', base: null, required: [],
      toppings: [
        { id: 'vanilla', name: 'Vanilla' },
        { id: 'choco', name: 'Chocolate' },
        { id: 'straw', name: 'Strawberry' },
        { id: 'sauce', name: 'Caramel' },
      ],
    },
    side: { id: 'waffle', name: 'Waffle Iron', itemName: 'Waffle', cook: 4.6, burn: 5.6 },
    drink: { id: 'cocoa', name: 'Cocoa', itemName: 'Hot Cocoa', fill: 3 },
  },
];

export const LEVELS_PER = 40;
export const SEATS = 4;
export const HOLD_SLOTS = 2;
export const MAX_STARS = RESTAURANTS.length * LEVELS_PER * 3;

export const getRest = (id) => RESTAURANTS.find((r) => r.id === id);

// Upgrade tracks. Level 0 is the starting state; each array entry is a level.
export const UPGRADES = [
  { key: 'main', icon: '🔥', name: (r) => r.main.name, desc: 'More slots, cooks faster, burns slower',
    levels: [{ slots: 2, speed: 1, burn: 1 }, { slots: 3, speed: 1, burn: 1.2 }, { slots: 3, speed: 0.85, burn: 1.45 }, { slots: 4, speed: 0.75, burn: 1.7 }],
    cost: [250, 700, 1600] },
  { key: 'board', icon: '🍽️', name: (r) => r.board.name, desc: 'More plates to build orders on',
    levels: [{ plates: 2 }, { plates: 3 }, { plates: 4 }],
    cost: [400, 1200] },
  { key: 'side', icon: '♨️', name: (r) => r.side.name, desc: 'More slots, cooks faster, burns slower',
    levels: [{ slots: 1, speed: 1, burn: 1 }, { slots: 2, speed: 1, burn: 1.2 }, { slots: 2, speed: 0.85, burn: 1.45 }, { slots: 3, speed: 0.75, burn: 1.7 }],
    cost: [300, 800, 1700] },
  { key: 'drink', icon: '🥤', name: (r) => r.drink.name, desc: 'More cups, fills faster',
    levels: [{ slots: 1, speed: 1 }, { slots: 2, speed: 1 }, { slots: 2, speed: 0.75 }, { slots: 3, speed: 0.6 }],
    cost: [200, 600, 1300] },
  { key: 'decor', icon: '🪴', name: () => 'Interior', desc: 'Plants, lamps and lights: customers wait longer',
    levels: [{ patience: 1 }, { patience: 1.12 }, { patience: 1.25 }, { patience: 1.4 }],
    cost: [350, 900, 2000] },
  { key: 'tips', icon: '🫙', name: () => 'Tip Jar', desc: 'Bigger tips from happy customers',
    levels: [{ tips: 1 }, { tips: 1.3 }, { tips: 1.6 }, { tips: 2 }],
    cost: [300, 900, 2000] },
];

export const upgradeCost = (r, u, lvl) => Math.round(u.cost[lvl] * 0.6 * (1 + (r.price - 1) * 1.2) / 10) * 10;

// Bought with gems before a level, last for that level only.
export const BOOSTERS = [
  { id: 'fast', icon: '⚡', name: 'Turbo Cook', desc: 'Everything cooks 40% faster', cost: 2 },
  { id: 'noburn', icon: '🧯', name: 'No Burn', desc: 'Food never burns', cost: 2 },
  { id: 'patience', icon: '😌', name: 'Chill Crowd', desc: 'Customers wait 40% longer', cost: 2 },
  { id: 'tips', icon: '💰', name: 'Double Tips', desc: 'Tips are doubled', cost: 3 },
];

// Player level: XP from serving customers and winning levels.
export const xpForLevel = (l) => 120 + (l - 1) * 60;

export const ACHIEVEMENTS = [
  { id: 'first', icon: '🍽️', name: 'Open for Business', desc: 'Win your first level', reward: 100, gems: 2, test: (s) => s.stats.won >= 1 },
  { id: 'serve100', icon: '🙂', name: 'Regulars', desc: 'Serve 100 customers', reward: 300, gems: 2, test: (s) => s.stats.served >= 100 },
  { id: 'serve500', icon: '😍', name: 'Crowd Favorite', desc: 'Serve 500 customers', reward: 1000, gems: 5, test: (s) => s.stats.served >= 500 },
  { id: 'serve2000', icon: '🏆', name: 'Legend of the Street', desc: 'Serve 2000 customers', reward: 5000, gems: 10, test: (s) => s.stats.served >= 2000 },
  { id: 'combo5', icon: '⚡', name: 'On Fire', desc: 'Reach a x5 combo', reward: 200, gems: 1, test: (s) => s.stats.bestCombo >= 5 },
  { id: 'combo10', icon: '🌪️', name: 'Unstoppable', desc: 'Reach a x10 combo', reward: 600, gems: 3, test: (s) => s.stats.bestCombo >= 10 },
  { id: 'vip25', icon: '👑', name: 'Red Carpet', desc: 'Serve 25 VIP customers', reward: 500, gems: 2, test: (s) => s.stats.vip >= 25 },
  { id: 'critic10', icon: '📝', name: 'Five-Star Review', desc: 'Impress 10 food critics', reward: 800, gems: 3, test: (s) => (s.stats.critics || 0) >= 10 },
  { id: 'perfect', icon: '💯', name: 'Flawless', desc: 'Win a level without losing anyone (10+ customers)', reward: 300, gems: 2, test: (s) => s.stats.flawless >= 1 },
  { id: 'stars50', icon: '⭐', name: 'Rising Star', desc: 'Collect 50 stars', reward: 500, gems: 3, test: (s, st) => st >= 50 },
  { id: 'stars200', icon: '🌟', name: 'Superstar', desc: 'Collect 200 stars', reward: 3000, gems: 8, test: (s, st) => st >= 200 },
  { id: 'starsall', icon: '💫', name: 'Perfectionist', desc: `Collect all ${MAX_STARS} stars`, reward: 20000, gems: 30, test: (s, st) => st >= MAX_STARS },
  { id: 'rest2', icon: '🧁', name: 'Sweet Expansion', desc: 'Open Sugar Cloud', reward: 300, gems: 2, test: (s) => s.rest.bakery?.open },
  { id: 'rest4', icon: '🍣', name: 'Going Places', desc: 'Open four restaurants', reward: 2000, gems: 5, test: (s) => s.rest.sushi?.open },
  { id: 'rest8', icon: '🍦', name: 'Food Empire', desc: 'Open all eight restaurants', reward: 10000, gems: 20, test: (s) => s.rest.icecream?.open },
  { id: 'maxed', icon: '🛠️', name: 'Fully Loaded', desc: 'Max every upgrade in one restaurant', reward: 1500, gems: 5,
    test: (s) => Object.values(s.rest).some((x) => UPGRADES.every((u) => (x.upg?.[u.key] || 0) >= u.levels.length - 1)) },
  { id: 'rich', icon: '💰', name: 'Big Earner', desc: 'Earn 100,000 coins in total', reward: 5000, gems: 10, test: (s) => s.stats.earned >= 100000 },
  { id: 'lvl10', icon: '🎖️', name: 'Seasoned Chef', desc: 'Reach chef level 10', reward: 1000, gems: 5, test: (s) => s.player.level >= 10 },
];

export const DAILY = [100, 150, 200, 300, 400, 500, 1000];
// Daily wheel: [label, kind, amount, weight]
export const WHEEL = [
  ['100', 'coins', 100, 22], ['2', 'gems', 2, 10], ['250', 'coins', 250, 18], ['1', 'gems', 1, 16],
  ['500', 'coins', 500, 12], ['5', 'gems', 5, 4], ['150', 'coins', 150, 16], ['2000', 'coins', 2000, 2],
];

export const CHALLENGES = {
  noburn: { icon: '🔥', text: (k) => (k ? `Burn at most ${k} item${k > 1 ? 's' : ''}` : "Don't burn any food") },
  nolose: { icon: '😊', text: (k) => (k ? `Lose at most ${k} customer` : 'Keep every customer happy') },
  combo: { icon: '⚡', text: (k) => `Reach a x${k} combo` },
};

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (str) => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

export const itemKey = (it) => (it.k === 'b' ? 'b:' + it.tops.join(',') : it.k);

export function itemValue(r, it) {
  const v = it.k === 'b' ? 6 + 2 * it.tops.length : it.k === 's' ? 5 : 3;
  return v * r.price;
}

// What a level contains. Levels are fixed (seeded) so a retry plays the same customers.
export function levelConfig(rid, n) {
  const r = getRest(rid);
  const ri = RESTAURANTS.indexOf(r);
  const first = ri === 0;
  const d = Math.min(n, 26) + Math.min(ri, 3) * 2.5 + Math.max(0, ri - 3) * 0.8; // difficulty
  const optional = r.board.toppings.filter((t) => !r.board.required.includes(t.id));
  const nTop = first
    ? (n <= 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4)
    : (n <= 1 ? 2 : n <= 3 ? 3 : 4);
  const tops = optional.slice(0, nTop).map((t) => t.id);
  const drink = first ? n >= 2 : true;
  const side = first ? n >= 3 : n >= 2;
  const maxItems = first ? (n <= 2 ? 1 : n <= 6 ? 2 : 3) : (n <= 1 ? 2 : n <= 5 ? 2 : 3);
  const count = Math.round(6 + Math.min(n, 30) * 0.95 + Math.min(ri, 4));
  const gap = Math.max(1.7, 5.4 - d * 0.18);
  const patience = Math.max(15, 33 - d * 0.7);
  const vipChance = n >= 5 ? 0.08 + Math.min(0.06, n * 0.003) : 0;
  const kidChance = n >= 3 ? 0.12 : 0;
  const criticChance = n >= 6 ? 0.06 : 0;
  const groupChance = n >= 10 ? 0.07 : 0;

  const rand = rng(hash(rid + ':' + n));
  const customers = [];
  let base = 0;
  const ids = r.board.toppings.map((t) => t.id);
  const boardItem = () => {
    const chosen = [...r.board.required];
    for (const t of tops) if (rand() < 0.45 + (n > 10 ? 0.1 : 0)) chosen.push(t);
    chosen.sort((a, b) => ids.indexOf(a) - ids.indexOf(b));
    return { k: 'b', tops: chosen };
  };
  for (let i = 0; i < count; i++) {
    const roll = rand();
    const type = roll < groupChance ? 'group' : roll < groupChance + criticChance ? 'critic' : roll < groupChance + criticChance + kidChance ? 'kid' : 'normal';
    let k = type === 'group' ? 4 : type === 'kid' ? 1 + Math.floor(rand() * 2 * 0.999) : 1 + Math.floor(rand() * maxItems * 0.999);
    const order = [];
    for (let j = 0; j < k; j++) {
      const rr = rand();
      if (side && rr < 0.22 && !order.some((o) => o.k === 's')) order.push({ k: 's' });
      else if (drink && rr > 0.78) order.push({ k: 'd' });
      else order.push(boardItem());
    }
    order.sort((a, b) => 'bsd'.indexOf(a.k) - 'bsd'.indexOf(b.k));
    const vip = type === 'normal' && rand() < vipChance;
    customers.push({ seed: (hash(rid + n + ':' + i) ^ i) >>> 0, type, vip, order, gap: gap * (0.7 + rand() * 0.6) * (type === 'group' ? 1.3 : 1) });
    base += order.reduce((s, it) => s + itemValue(r, it), 0) * (vip ? 2 : 1);
  }
  // Extra challenge on some levels.
  let challenge = null;
  if (n >= 4) {
    if (n % 5 === 0) challenge = { type: 'nolose', k: Math.max(1, Math.round(count * 0.12)) };
    else if (n % 5 === 3) challenge = { type: 'noburn', k: n >= 20 ? 3 : 2 };
    else if (n % 7 === 0) challenge = { type: 'combo', k: Math.min(5, 3 + Math.floor(n / 15)) };
  }
  const target = Math.round(base * 0.8);
  return {
    rid, n, customers, tops, side, drink, patience, challenge,
    target, star2: Math.round(base * 1.08), star3: Math.round(base * 1.32),
  };
}

export function stationStats(r, upg = {}, boosters = []) {
  const lv = (k) => UPGRADES.find((u) => u.key === k).levels[upg[k] || 0];
  const m = lv('main'), s = lv('side'), d = lv('drink');
  const fast = boosters.includes('fast') ? 0.6 : 1;
  const nb = boosters.includes('noburn') ? 0 : 1;
  return {
    main: { slots: m.slots, cook: r.main.cook * m.speed * fast, burn: r.main.burn * m.burn * nb },
    side: { slots: s.slots, cook: r.side.cook * s.speed * fast, burn: r.side.burn * s.burn * nb },
    drink: { slots: d.slots, fill: r.drink.fill * d.speed * fast },
    plates: lv('board').plates,
    patience: lv('decor').patience * (boosters.includes('patience') ? 1.4 : 1),
    tips: lv('tips').tips * (boosters.includes('tips') ? 2 : 1),
  };
}
