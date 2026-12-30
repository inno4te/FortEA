# Forte EA, Encyclopedia Africa & the World

A static, searchable encyclopedia of every country on Earth, with deep coverage of
Africa. It opens with the whole world (flags, maps, key facts and current figures for
250 countries and territories) and goes furthest on the 55 African Union members:
nine historical lenses each, plus six extra chapters for ten featured countries,
a timeline, a peoples and languages atlas, a kingdoms gallery and learning games.

No build step, no framework, no server. Everything runs in the browser.

## What is inside

| Section | What it offers |
|---|---|
| **Home** | Search across everything, an interactive Africa and world map, featured countries, "Did you know?" facts |
| **Africa** | The 55 in-depth entries by region, a regional map, live population projections |
| **World** | Every country and territory grouped by continent and sub-region, with flags |
| **Country pages** | Flag, locator map, key facts, neighbours, live leaders (Wikidata), a live overview and photo gallery (Wikipedia and Commons, credited), live World Bank figures with charts, the nine history lenses (Africa), six extra chapters (featured countries), linked peoples, kingdoms and timeline events, public holidays, sources |
| **Atlas** | Colour the map by population, income, life expectancy, internet use, electricity, forest cover and more, with rankings |
| **Timeline** | 148 moments from 7 million years ago to 2025, Africa at the centre with world context, filterable by theme and era |
| **Peoples** | Six language families and 79 peoples, each linked to the countries where they live and shown on the map |
| **Kingdoms** | 56 African states from Ancient Egypt and Kerma to the Zulu and Wassoulou, on a time-span chart and a map |
| **Games** | Flag Master, Capital Quest, Map Hunter, Bigger or Smaller, Who Am I?, Timeline Order, Kingdom Quest, Peoples & Places, Good Neighbours, and a "Test yourself" quiz for every country. Africa, world or one continent |
| **Almanac** | A sortable table of every country, with live World Bank columns |
| **Compare** | Any two countries side by side, with overlaid trend charts |

The ten featured countries, matching ForTe Economics' country reports, are Cameroon,
Nigeria, Ghana, the DRC, Egypt, Tunisia, Kenya, Ethiopia, Zambia and South Africa. Each has
extra chapters on peoples and languages; land, climate and wildlife; economy; food, music
and daily life; notable people; and places to know.

## Afya: health & wellbeing

A health section (`#/afya`, Afya is Swahili for health) adapted from the Team21 Health Platform (github.com/inno4te/health): body systems with key numbers and tips, health risks graded by IARC group, African foods and cooking methods, a daily habit tracker, natural remedies, a medicines guide without doses, eight quizzes, encouragement and sources. Illustrations (body map, sleep cycle, healthy plate, risk ladder) are inline SVG in `js/health.js`. Rebuild the data with `node tools/build-health.cjs <path-to-health-repo> data/health.js`.

## World chat

A chat page (`#/chat`) where people join with a name, a country and a language, find others by flag, talk in the World room, country rooms or one to one, and translate any message. It runs in preview mode until a free Supabase project is connected; see `chat/README.md`.

## Deeper country data and street maps

- **Every country:** a country profile from the current CIA World Factbook (population, median age, life expectancy, literacy, largest urban areas, climate, terrain, highest and lowest points, resources, peoples, languages, religions, national symbols, anthem, flag, World Heritage Sites, GDP per person, exports and trade partners, electricity and internet access), plus time zones and driving side.
- **GPS and street maps:** coordinates for every capital and main city, a zoomable OpenStreetMap street map on each country page, a terrain layer, a full-screen map (`#/streets`) with "Where am I?", and street-map links from the kingdoms gallery. Cities are also in the search.
- **Standout facts:** written facts for all 55 African countries, plus facts worked out from the data for every country (largest, most populous, most neighbours, longest coast, highest point, largest urban area, doubly landlocked, time zones and more).

## Works on every device

- **Five menus:** Home, Countries (Africa, World, Compare, Almanac), Map, Learn (Timeline, Peoples, Kingdoms, Sources) and Games.
- **Phones:** one slim top bar with search and a menu button, and a tab bar at the bottom within thumb reach. The Countries and Learn tabs open a slide-out menu.
- **Country pages:** an "On this page" strip that stays at the top, sections that fold on small screens, "Open all sections", and buttons to the previous and next country.
- **Accessibility:** text size (four steps), high contrast, clear keyboard focus, a skip link, keyboard-friendly menus, and a list version of every map (the ☰ button on the map).
- **Light and offline:** holidays load only when a country page needs them, and `sw.js` saves the app on the device after the first visit so it keeps working on a weak connection. It can be added to a phone's home screen (`manifest.webmanifest`). Live figures still need a connection.

When you change any file listed in `sw.js`, raise its `VERSION` so devices fetch the new copy.

## Staying current

- **Live panels** read the World Bank, Wikidata and Wikipedia directly from the visitor's
  browser, cached for a day. If those services cannot be reached, the page still works and
  says so.
- **Bundled data** (country facts, map, flags, holidays) is rebuilt with one command; see
  `tools/README.md`.
- **Written content** lives in `data/*.js` as plain JavaScript objects.

## Running locally

```bash
# from the repository root, so ../forte-soft.css resolves
python3 -m http.server 8080
# then open http://localhost:8080/encyclopedia/
```

## Project structure

```
index.html            shell: loads styles, data and scripts
style.css             original design tokens
atlas.css             components for maps, country pages, games and tables
app.js                starts the app
js/
  core.js             data index, router, search, site shell
  map.js              SVG map engine (world, Africa, locators, choropleths, quiz)
  charts.js           line, bar and time-span charts
  live.js             World Bank, Wikidata, Wikipedia and Commons loaders
  views-home.js       home, Africa hub, world
  views-country.js    country pages and compare
  views-atlas.js      atlas and almanac
  views-learn.js      timeline, peoples, kingdoms, sources
  games.js            learning games
data/
  north-africa.js … southern-africa.js   the nine history lenses, 55 countries
  population.js       World Bank population baselines for Africa
  featured.js         extra chapters for the ten featured countries
  timeline.js         timeline events
  peoples.js          language families and peoples
  kingdoms.js         kingdoms and empires
  world.js            facts for 250 countries and territories (generated)
  geo.js              projected map paths (generated)
  holidays.js         public holidays for the coming year (generated)
flags/                one SVG flag per country (generated)
tools/                the data builder
SOURCES.md            sources and licences
```

## Adding or deepening content

- **History lenses:** find the country in `data/<region>.js` and extend its arrays.
- **Extra chapters:** add a country id to `data/featured.js` with any of `peoples`, `land`,
  `economy`, `daily`, `figures`, `places`, `facts`. It appears on the country page and in search.
- **Timeline, peoples, kingdoms:** add objects to the matching file. Country ids in `where`
  link them to country pages, the map and the games automatically.

Country ids are the existing African ids (for example `cameroon`, `drc`, `cote-divoire`) and
lower-case names elsewhere (for example `france`, `united-states`, `south-korea`).

## A note on the Biblical & Genealogical Traditions lens

Every African entry includes this as its own section. It is written as **received religious
and interpretive tradition** alongside each society's own origin accounts, not as verified
history, and names the misuse of "Hamitic" ideas in colonial racial theories where relevant.

## Corrections

This is a living reference. Corrections with a source are always welcome.
