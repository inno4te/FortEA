# Sources and licences

## Original writing
The nine history lenses, the featured-country chapters, the timeline, the peoples and
language families, the kingdoms gallery and the standout facts for African countries
(`data/africa-facts.js`) are Forte EA's own writing. Population figures
for peoples and dates for early states are rounded estimates.

## Bundled open data
| Data | Source | Licence |
|---|---|---|
| Country facts (`data/world.js`) | [mledoze/countries](https://github.com/mledoze/countries) via `world-countries` | ODbL 1.0. The derived `world.js` is shared under the same licence |
| Map paths (`data/geo.js`) | [Natural Earth](https://www.naturalearthdata.com/) 1:50m via `world-atlas` | Public domain (package ISC) |
| Flags (`flags/`) | [flag-icons](https://github.com/lipis/flag-icons) | MIT |
| Public holidays (`data/holidays.js`) | [date-holidays](https://github.com/commenthol/date-holidays) | ISC code, CC BY-SA 4.0 data |
| Country profiles (`data/profiles/`): climate, terrain, elevation, resources, peoples, religions, symbols, economy | [CIA World Factbook](https://www.cia.gov/the-world-factbook/), as published in September 2026, via the [factbook/factbook.json](https://github.com/factbook/factbook.json) repository (figures mostly 2023 to 2025); code links via `world-factbook` | Public domain, repository CC0 (link table MIT) |
| Cities and GPS coordinates (`data/cities.js`, `data/profiles/`) | [GeoNames](https://www.geonames.org/) via `all-the-cities` | CC BY 4.0 (package MIT) |
| Time zones (`data/profiles/`) | `countries-and-timezones` | MIT |
| Afya health section (`data/health.js`) | [Team21 Health Platform](https://github.com/inno4te/health) by Innocent Forteh, built by `tools/build-health.cjs`; each entry names its own sources (WHO, IARC, WCRF/AICR and peer-reviewed studies). Medicine doses and herbal substitutes for medicines are left out on purpose. Scripture quotations are from the King James Version (public domain) | Author's own content |
| Chat client (`vendor/supabase/`) | [supabase-js](https://github.com/supabase/supabase-js) 2.121 | MIT |
| Map widget (`vendor/leaflet/`) | [Leaflet](https://leafletjs.com/) 1.9.4 | BSD-2-Clause |
| African population baselines (`data/population.js`) | World Bank Open Data; UN DESA WPP for Western Sahara | CC BY 4.0 |

Boundaries are shown for reference and imply no position on any disputed territory.
Somaliland is drawn within Somalia and Western Sahara is drawn separately, following
African Union membership.

## Live data (fetched in the visitor's browser)
| Data | Source | Licence |
|---|---|---|
| Indicators and time series | [World Bank Open Data API](https://datahelpdesk.worldbank.org/knowledgebase/topics/125589) | CC BY 4.0 |
| Heads of state and government, form of government, anthem, motto | [Wikidata](https://www.wikidata.org/) | CC0 |
| Overview paragraph | [Wikipedia REST API](https://en.wikipedia.org/api/rest_v1/) | CC BY-SA 4.0, linked to the article |
| Chat translation | Browser built-in Translator where available, else [MyMemory](https://mymemory.translated.net/) | Message text is sent to the service only when a visitor asks for a translation |
| Street maps | [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles | Map data ODbL, © OpenStreetMap contributors |
| Terrain maps | [OpenTopoMap](https://opentopomap.org/) tiles | CC BY-SA |
| Photographs | [Wikimedia Commons](https://commons.wikimedia.org/) | Per file; author and licence shown under each image; non-free files are excluded |

Standout facts marked with a diamond are worked out automatically from the bundled data
(area, borders, coastline, elevation, cities, time zones). Street map tiles are loaded from
the OpenStreetMap and OpenTopoMap servers only when a visitor opens a map; if traffic grows
large, switch to a tile provider with a paid or self-hosted plan, as the OSM tile policy asks.
