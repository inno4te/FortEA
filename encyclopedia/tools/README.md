# Data builder

Regenerates the open datasets the encyclopedia ships with: `data/world.js`, `data/geo.js`,
`data/holidays.js` and `flags/`.

```bash
cd encyclopedia/tools
npm install
node build-data.mjs          # writes into encyclopedia/
```

Run it when you want newer country facts, flags or next year's public holidays (it picks the
coming year automatically from November onward, or set `HOLIDAY_YEAR=2028`).
The 55 African entries keep their existing ids, so the history lenses stay linked.
