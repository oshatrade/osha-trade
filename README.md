# Osha Trade — catalogue site

Static Arabic (RTL) catalogue for Osha Trade: CCTV and security wholesale, Bab El Louk, Cairo.
Brand → category → model. No prices on the site: every model says «السعر عند الطلب» and the order
goes to WhatsApp.

Live: https://osha-trade.pages.dev
Hosting: Cloudflare Pages project `osha-trade`, wired to this repo, production branch `main`,
build command `npm run build`, output `dist`. Push to `main` and it deploys.

## Where the data lives (read this before editing anything)

```
data/models.py   ──generates──▶  data/catalogue.csv   ←  THE BUILD READS THIS
                 └─────────────▶  data/meta.json      ←  brand + category copy
                 └─────────────▶  data/catalogue.json (review export only, not used by the build)
```

* `build.js` reads **`data/catalogue.csv`** and **`data/meta.json`**. Editing the CSV changes the site
  on the next build. That is the fix for the old trap where the README pointed at the CSV while the
  build read a JSON file, so CSV edits never published.
* `data/catalogue.csv` columns: `brand, category, model, name_ar, name_en, quick_ar, quick_en, specs,
  image, sort, visible, pair_with`.
  * `quick_ar` / `quick_en` — chips, separated by ` | `.
  * `specs` — `label_ar|label_en::value` entries joined by ` || `.
  * `visible` — `false` keeps a row out of the site without deleting it.
  * `pair_with` — model codes, ` | ` separated, that override the automatic "compatible recorders" block.
* `data/models.py` is the structured source that *writes* the CSV and `meta.json`. Running it
  overwrites the CSV, so edit the CSV by hand for small fixes and use `models.py` for bulk work.
  Run `python3 data/models.py && node build.js` after either.

## Build

```
node build.js          # data/catalogue.csv -> dist/
```
Writes `dist/`, `_headers` (cache-control, noindex for /cart/), `sitemap.xml`, `robots.txt`.

## Rules the build enforces

* Every `<title>` pairs the shop name with «كاميرات مراقبة».
* Pages are generated only for brands and categories that have at least one visible model — no page
  shows «0 موديل» and no link points at a page that does not exist.
* `/cart/` is `noindex` and is not in the sitemap.
* Every product image carries `width`/`height` read from the file itself.
* Arabic lives at the root. English will live at `/en/`; until the English spec values exist, `/en/`
  is not built and no hreflang points at it.
* Product structured data has no `offers` block, because there is no published price.
