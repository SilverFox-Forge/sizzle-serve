# Sizzle & Serve 🍳

A fast cooking and serving game for phones, with hand-drawn cartoon art (all original SVG, no image files). Run four restaurants, keep customers happy, chain combos and upgrade your kitchens.

**Play:** https://silverfox-forge.github.io/sizzle-serve/

## Restaurants
| | Restaurant | Food |
|---|---|---|
| 🍔 | Sizzle Stack | Burgers with toppings, fries, cola |
| 🧁 | Sugar Cloud | Decorated cupcakes, donuts, coffee |
| 🍕 | Crust & Co. | Pizzas with toppings, pasta, lemonade |
| 🍣 | Koi Bowl | Sushi rolls, dumplings, tea |

Each restaurant has 20 levels with 3 stars each, six kitchen upgrades, VIP customers and combos. There are also 15 achievements and a 7-day daily reward.

## Install on iPhone (no App Store, never expires)
1. Open the link above in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Open it from the icon. It runs full-screen and works offline.
4. Play with the phone sideways. If rotation lock is on, the game turns itself sideways anyway.

Progress is saved on the phone. Deleting the icon deletes the progress, so use **Settings → Back up my progress** now and then and keep the code in Notes.

## Development
Plain HTML/CSS/JS (ES modules), no build step.

- `node tools/serve.mjs` serves it at http://localhost:8765
- `npm test` has a bot play all 80 levels and checks that each one can be won when fully upgraded (`--react=0.8` sets the bot's reaction time)
- `node tools/e2e.mjs burger-1 <outdir>` plays a level in headless Chrome by following the tutorial pointer and saves screenshots
- URL switches for testing: `?nosw` (no service worker), `?level=pizza-5`, `?sim=30` (fast-forward), `?tutor`, `?bot`, `?screen=map|levels|shop`

Layout: `js/art.js` (all food, appliance and customer drawings), `js/data.js` (restaurants, levels, upgrades), `js/core.js` (game rules, no DOM), `js/main.js` (screens and rendering), `js/save.js`, `js/audio.js` (synthesized sounds), `sw.js` (offline cache).

**When releasing changes, bump `VERSION` in `sw.js`** so installed copies pick up the update.
