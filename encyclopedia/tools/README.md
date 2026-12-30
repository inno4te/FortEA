# Data builder

Regenerates the open datasets the encyclopedia ships with: `data/world.js`, `data/geo.js`,
`data/holidays.js` and `flags/`.

```bash
cd encyclopedia/tools
npm install
node build-data.mjs          # writes into encyclopedia/
git clone --depth 1 https://github.com/factbook/factbook.json /tmp/factbook
FACTBOOK_DIR=/tmp/factbook node build-profiles.mjs   # country profiles, cities, facts
```

The factbook.json repository is refreshed from the CIA World Factbook; clone it again before
rebuilding to pick up the latest figures. Without `FACTBOOK_DIR` the script falls back to the
older 2015 copy in the npm package.

`build-profiles.mjs` reads `data/world.js`, so run it after `build-data.mjs`. It writes
`data/cities.js` and one file per country in `data/profiles/`, loaded when that country's
page opens.

Run it when you want newer country facts, flags or next year's public holidays (it picks the
coming year automatically from November onward, or set `HOLIDAY_YEAR=2028`).
The 55 African entries keep their existing ids, so the history lenses stay linked.
