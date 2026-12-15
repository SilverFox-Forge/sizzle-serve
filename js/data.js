// Static game data: restaurants, upgrades, achievements, level generation.

export const RESTAURANTS = [
  {
    id: 'burger', name: 'Sizzle Stack', tag: 'Burgers & Fries', emoji: '🍔', price: 1,
    theme: { a: '#ff9a4d', b: '#ff5e3a', wall: '#ffe2b8', accent: '#e8482c' },
    unlock: null,
    main: { id: 'grill', name: 'Grill', raw: '🥩', ready: '🟤', cook: 4.2, burn: 6.5, feeds: 'topping', topping: 'patty' },
    board: {
      name: 'Burger Board', product: '🍔', base: { emoji: '🍞', name: 'Bun' }, required: ['patty'],
      toppings: [
        { id: 'patty', emoji: '🟤', name: 'Patty', fromMain: true },
        { id: 'cheese', emoji: '🧀', name: 'Cheese' },
        { id: 'lettuce', emoji: '🥬', name: 'Lettuce' },
        { id: 'tomato', emoji: '🍅', name: 'Tomato' },
        { id: 'onion', emoji: '🧅', name: 'Onion' },
      ],
    },
    side: { id: 'fryer', name: 'Fryer', raw: '🥔', ready: '🍟', itemName: 'Fries', cook: 5, burn: 7.5 },
    drink: { id: 'soda', name: 'Soda', ready: '🥤', itemName: 'Cola', fill: 3.2 },
  },
  {
    id: 'bakery', name: 'Sugar Cloud', tag: 'Bakery & Desserts', emoji: '🧁', price: 1.35,
    theme: { a: '#ffb3d9', b: '#e86fb0', wall: '#ffe6f3', accent: '#d4478f' },
    unlock: { prev: 'burger', level: 8, cost: 1200 },
    main: { id: 'oven', name: 'Oven', raw: '🥣', ready: '🧁', cook: 4.6, burn: 6.5, feeds: 'base' },
    board: {
      name: 'Decorating', product: '🧁', base: null, required: [],
      toppings: [
        { id: 'straw', emoji: '🍓', name: 'Strawberry' },
        { id: 'choco', emoji: '🍫', name: 'Chocolate' },
        { id: 'cherry', emoji: '🍒', name: 'Cherry' },
        { id: 'candy', emoji: '🍬', name: 'Candy' },
      ],
    },
    side: { id: 'donut', name: 'Donut Fryer', raw: '⚪', ready: '🍩', itemName: 'Donut', cook: 5, burn: 7 },
    drink: { id: 'coffee', name: 'Coffee', ready: '☕', itemName: 'Coffee', fill: 3.4 },
  },
  {
    id: 'pizza', name: 'Crust & Co.', tag: 'Pizza & Pasta', emoji: '🍕', price: 1.75,
    theme: { a: '#9ad86a', b: '#3f9b4e', wall: '#eaf6dc', accent: '#c8372d' },
    unlock: { prev: 'bakery', level: 8, cost: 3500 },
    main: { id: 'pizzaoven', name: 'Pizza Oven', raw: '🫓', ready: '🍕', cook: 5, burn: 6.5, feeds: 'base' },
    board: {
      name: 'Toppings', product: '🍕', base: null, required: [],
      toppings: [
        { id: 'mush', emoji: '🍄', name: 'Mushroom' },
        { id: 'olive', emoji: '🫒', name: 'Olive' },
        { id: 'pepper', emoji: '🌶️', name: 'Chili' },
        { id: 'bacon', emoji: '🥓', name: 'Bacon' },
      ],
    },
    side: { id: 'pot', name: 'Pasta Pot', raw: '🌾', ready: '🍝', itemName: 'Pasta', cook: 5.5, burn: 6.5 },
    drink: { id: 'lemon', name: 'Lemonade', ready: '🍋', itemName: 'Lemonade', fill: 3.4 },
  },
  {
    id: 'sushi', name: 'Koi Bowl', tag: 'Sushi & Asian', emoji: '🍣', price: 2.2,
    theme: { a: '#8fd3ff', b: '#3d7bd9', wall: '#e3f1ff', accent: '#e0505b' },
    unlock: { prev: 'pizza', level: 8, cost: 8000 },
    main: { id: 'rice', name: 'Rice Cooker', raw: '🌾', ready: '🍣', cook: 4.8, burn: 6, feeds: 'base' },
    board: {
      name: 'Sushi Bar', product: '🍣', base: null, required: [],
      toppings: [
        { id: 'salmon', emoji: '🐟', name: 'Salmon' },
        { id: 'avo', emoji: '🥑', name: 'Avocado' },
        { id: 'cuke', emoji: '🥒', name: 'Cucumber' },
        { id: 'shrimp', emoji: '🦐', name: 'Shrimp' },
      ],
    },
    side: { id: 'steamer', name: 'Steamer', raw: '🫓', ready: '🥟', itemName: 'Dumplings', cook: 5, burn: 6 },
    drink: { id: 'tea', name: 'Tea', ready: '🍵', itemName: 'Tea', fill: 3.2 },
  },
];

export const LEVELS_PER = 20;
export const SEATS = 4;
export const HOLD_SLOTS = 2;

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
  { key: 'decor', icon: '🪴', name: () => 'Cozy Decor', desc: 'Customers wait longer',
    levels: [{ patience: 1 }, { patience: 1.12 }, { patience: 1.25 }, { patience: 1.4 }],
    cost: [350, 900, 2000] },
  { key: 'tips', icon: '🫙', name: () => 'Tip Jar', desc: 'Bigger tips from happy customers',
    levels: [{ tips: 1 }, { tips: 1.3 }, { tips: 1.6 }, { tips: 2 }],
    cost: [300, 900, 2000] },
];

export const upgradeCost = (r, u, lvl) => Math.round(u.cost[lvl] * 0.6 * (1 + (r.price - 1) * 1.2) / 10) * 10;

export const ACHIEVEMENTS = [
  { id: 'first', icon: '🍽️', name: 'Open for Business', desc: 'Win your first level', reward: 100, test: (s) => s.stats.won >= 1 },
  { id: 'serve100', icon: '🙂', name: 'Regulars', desc: 'Serve 100 customers', reward: 300, test: (s) => s.stats.served >= 100 },
  { id: 'serve500', icon: '😍', name: 'Crowd Favorite', desc: 'Serve 500 customers', reward: 1000, test: (s) => s.stats.served >= 500 },
  { id: 'serve1500', icon: '🏆', name: 'Legend of the Street', desc: 'Serve 1500 customers', reward: 3000, test: (s) => s.stats.served >= 1500 },
  { id: 'combo5', icon: '⚡', name: 'On Fire', desc: 'Reach a x5 combo', reward: 200, test: (s) => s.stats.bestCombo >= 5 },
  { id: 'combo10', icon: '🌪️', name: 'Unstoppable', desc: 'Reach a x10 combo', reward: 600, test: (s) => s.stats.bestCombo >= 10 },
  { id: 'vip25', icon: '👑', name: 'Red Carpet', desc: 'Serve 25 VIP customers', reward: 500, test: (s) => s.stats.vip >= 25 },
  { id: 'perfect', icon: '💯', name: 'Flawless', desc: 'Win a level without losing anyone (10+ customers)', reward: 300, test: (s) => s.stats.flawless >= 1 },
  { id: 'stars30', icon: '⭐', name: 'Rising Star', desc: 'Collect 30 stars', reward: 400, test: (s, st) => st >= 30 },
  { id: 'stars120', icon: '🌟', name: 'Superstar', desc: 'Collect 120 stars', reward: 2000, test: (s, st) => st >= 120 },
  { id: 'stars240', icon: '💫', name: 'Perfectionist', desc: 'Collect all 240 stars', reward: 10000, test: (s, st) => st >= 240 },
  { id: 'rest2', icon: '🧁', name: 'Sweet Expansion', desc: 'Open Sugar Cloud', reward: 300, test: (s) => s.rest.bakery?.open },
  { id: 'rest4', icon: '🍣', name: 'Restaurant Empire', desc: 'Open all four restaurants', reward: 2000, test: (s) => s.rest.sushi?.open },
  { id: 'maxed', icon: '🛠️', name: 'Fully Loaded', desc: 'Max every upgrade in one restaurant', reward: 1500,
    test: (s) => Object.values(s.rest).some((x) => UPGRADES.every((u) => (x.upg?.[u.key] || 0) >= u.levels.length - 1)) },
  { id: 'rich', icon: '💰', name: 'Big Earner', desc: 'Earn 50,000 coins in total', reward: 2500, test: (s) => s.stats.earned >= 50000 },
];

export const DAILY = [100, 150, 200, 300, 400, 500, 1000];

const FACES = ['👩', '👨', '🧑', '👧', '👦', '👵', '👴', '👩‍🦰', '👨‍🦱', '👩‍🦱', '🧔', '👱‍♀️', '👱', '🧑‍🦳', '👩‍🦳', '🧕', '👲', '🧑‍🎤', '👩‍🍳', '🧑‍🎓', '👩‍🎨', '🧑‍💻', '🕵️', '🧛', '🧚', '🤠'];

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
  const d = n + ri * 2.5; // difficulty
  const optional = r.board.toppings.filter((t) => !r.board.required.includes(t.id));
  const nTop = first
    ? (n <= 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4)
    : (n <= 1 ? 2 : n <= 3 ? 3 : 4);
  const tops = optional.slice(0, nTop).map((t) => t.id);
  const drink = first ? n >= 2 : true;
  const side = first ? n >= 3 : n >= 2;
  const maxItems = first ? (n <= 2 ? 1 : n <= 6 ? 2 : 3) : (n <= 1 ? 2 : n <= 5 ? 2 : 3);
  const count = Math.round(6 + n * 1.05 + ri);
  const gap = Math.max(1.7, 5.4 - d * 0.18);
  const patience = Math.max(15, 33 - d * 0.7);
  const vipChance = n >= 5 ? 0.1 + Math.min(0.08, n * 0.004) : 0;

  const rand = rng(hash(rid + ':' + n));
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const customers = [];
  let base = 0;
  for (let i = 0; i < count; i++) {
    const k = 1 + Math.floor(rand() * maxItems * 0.999);
    const order = [];
    for (let j = 0; j < k; j++) {
      const roll = rand();
      if (side && roll < 0.22 && !order.some((o) => o.k === 's')) order.push({ k: 's' });
      else if (drink && roll > 0.78) order.push({ k: 'd' });
      else {
        const chosen = [...r.board.required];
        for (const t of tops) if (rand() < 0.45 + (n > 10 ? 0.1 : 0)) chosen.push(t);
        const ids = r.board.toppings.map((t) => t.id);
        chosen.sort((a, b) => ids.indexOf(a) - ids.indexOf(b));
        order.push({ k: 'b', tops: chosen });
      }
    }
    order.sort((a, b) => 'bsd'.indexOf(a.k) - 'bsd'.indexOf(b.k));
    const vip = rand() < vipChance;
    customers.push({ face: pick(FACES), vip, order, gap: gap * (0.7 + rand() * 0.6) });
    base += order.reduce((s, it) => s + itemValue(r, it), 0) * (vip ? 2 : 1);
  }
  const target = Math.round(base * 0.8);
  return {
    rid, n, customers, tops, side, drink, patience,
    target, star2: Math.round(base * 1.08), star3: Math.round(base * 1.32),
  };
}

export function stationStats(r, upg = {}) {
  const lv = (k) => UPGRADES.find((u) => u.key === k).levels[upg[k] || 0];
  const m = lv('main'), s = lv('side'), d = lv('drink');
  return {
    main: { slots: m.slots, cook: r.main.cook * m.speed, burn: r.main.burn * m.burn },
    side: { slots: s.slots, cook: r.side.cook * s.speed, burn: r.side.burn * s.burn },
    drink: { slots: d.slots, fill: r.drink.fill * d.speed },
    plates: lv('board').plates,
    patience: lv('decor').patience,
    tips: lv('tips').tips,
  };
}
