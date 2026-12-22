# Osha Trade build playbook

Working notes for rebuilding this site for another distributor. One line per fact, no prose.

## 1. Data model

- `data/models.py` is the source of truth. `python3 data/models.py` writes `data/catalogue.csv`, `data/meta.json`, `data/catalogue.json`. Never hand-edit the CSV; it is regenerated.
- `catalogue.csv` columns: `brand`, `category`, `model`, `name_ar`, `name_en`, `quick_ar`, `quick_en` (4 chips, `|` separated), `specs` (`label_ar|label_en::value || ...`), `image` (lead webp), `images` (`|` separated gallery, lead first), `sort`, `visible`, `pair_with`, `price`.
- `price` is `0` until the owner supplies a real price; the site renders "السعر عند الطلب" for 0. Never invent a number.
- One row = one model. A model is added once and appears in the catalogue, its category page, its brand page, the model index, search and structured data.
- Taxonomy lives in `data/models.py` as `BRANDS` (id, ar, en, tag, desc) and the category list (id, brand, name_ar, name_en, desc). Category ids are per brand; the same word can exist under two brands.
- File a model by what it does, not by code prefix: a PoE switch belongs in switches, a Wi-Fi camera in cameras.
- A category with zero rows is not built and not linked. No empty shelves, no fake inventory.
- Brand rule: Mercusys is its own brand, never under TP-Link, own page, own logo, own categories.

## 2. Image rules

- Source: the manufacturer's own product page or datasheet for that exact model code. Never a reseller, marketplace or search thumbnail.
- Light ground only. Reject black-background renders, lifestyle scenes, collages with text/icons, box shots, wiring diagrams.
- Normalise every product image: crop to the product bounding box, paste centred on an 800x800 white canvas, product filling 84 percent (8 percent padding per side), save webp q88. One script, run over `assets/img/*.webp`.
- Blend: white-ground files get `mix-blend-mode:multiply` on a `--paper` well with `isolation:isolate`. Transparent renders must NOT get multiply - a white product sinks into the paper and disappears.
- Code cutouts, edge keying, morphological masks and fuzz removal are banned. The manufacturer's pixels stay.
- Extra gallery angles: manufacturer gallery first, then datasheet pages (front, angled, rear, dimensional drawing). Crop the product view out of the page; do not include the page's text.
- Reject test that works: connected components on a 160px mask. A clean render is one large component (share of non-background pixels above 0.6) with fewer than 7 components. Collages score 7-14.
- Gotchas seen: an MB160 photo used for MB5000; a wiring diagram used as the MB6000 photo; a plain K20 photo on the K20 Pro page; a Tapo C500 marketing collage; a rear-only angle for IPC2125LB-AF40K-A2.
- A gallery holds real product photographs only. Never a dimension drawing, a line drawing, a marketing composite with people in it, or a retail box shot. Where that leaves a page with one image, the page has one image - that is the correct outcome, not a gap to fill.
- Never replace a removed drawing with a crop, a zoom or a padded variant of the same photo. That is the fake the client rejects.
- Lead images get the same test as gallery images. A maker marketing sheet (product thumb plus "2K 3MP" text plus a child, a dog, a runner) is not a lead: it must be replaced with the maker's plain render, and until one exists the page waits rather than shipping the sheet.

## 3. Design tokens

- Palette, locked: paper `#F4F2EC`, paper-2 `#FBFAF6`, ink `#111110`, ink-2 `#2A2926`, muted `#6E6B64`, orange `#FF4917`, line `#E3DED3`, line-2 `#D3CDBF`. No new colours.
- Type: Alexandria (headings) and IBM Plex Sans Arabic (body), loaded from Google Fonts.
- Scale: spacing 4/8/12/16/24/32/48/64 as `--s1..--s8`; radii `--r-sm 8`, `--r-md 12`, `--r-lg 16`; elevation `--shadow-1/2`.
- Chrome (announcement bar, header, hero, CTA band, footer) sits on ink. Catalogue and product pages stay on paper so renders read.
- Hairline rules over heavy shadows; no pastel cards, no marketing bubbles.
- Never print model counts anywhere on the site.

## 4. Page templates

- Header: announcement line, logo, nav (home, brands, all models, contact), model search, cart badge, burger under 900px.
- Category tile: icon only (line icon, one stroke weight), category name, one short line. No product photo, no count.
- Product card: image, brand, model code, Arabic title, three specs, price line, add-to-quote. Whole card is one link.
- Product page: gallery with thumbs, code and title, spec table, datasheet link, related products, quote box.
- Spec table: three tiles per row on desktop, one per row at 390. The last row's cells stretch to fill the row (`flex: 1 1 30%`, never a fixed width), so no empty beige cell is left at the end of a short table.
- RFQ: quantities, notes, name/company/phone, payment-method rows, preview of exactly what is sent, WhatsApp hand-off plus copy fallback.

## 5. Build and deploy

- `node build.js` writes `dist/` (159 urls, 57 models, 4 brands; 70-95s). Reads `data/catalogue.json`, generated from `data/models.py`.
- Push, in this order:
  1. `cd /workspace/osha-trade && node build.js`
  2. `cd /workspace && python3 push_ghp_delta.py` - compares `dist/` with the last deployed tree and uploads only what changed, one commit per run. Prints `deployed N files (M uploaded), commit <sha>`. 20-80s. This is the normal deploy path.
  3. `cd /workspace/osha-trade && python3 /workspace/push.py "<msg>"` - the source repo. It re-uploads every file as a blob, so 100-130s; a 90s timeout kills it before the commit and nothing lands. For a one- or two-file source change use `python3 /workspace/push_files.py "<msg>" <path>...` instead - same API, 3 seconds.
- Build-time root files that must survive every deploy: `sitemap.xml`, `robots.txt`, `google2c8c72f405a19cb4.html` (Search Console proof) and `51e99a3619d51519be5d099142ed3b69.txt` (IndexNow key), plus `.nojekyll`. All of them are written by build.js at the dist root, byte for byte, so a rebuild cannot drop them. `.nojekyll` keeps them served as-is.
- Every page carries `rel="canonical"` at https://oshatrade.github.io (the 404 page excluded), injected by build.js's `write()`. The Cloudflare pages.dev copy serves the same build as a fallback but is not canonical.
- Never report work as done until both repos show the commit and the live URL has been fetched.
- Cache busting: `style.css` and `app.js` are versioned with an md5 of the CSS in the query string. A JS change needs a CSS touch or a version bump, or phones keep the old file.
- Analytics: gtag `G-8SKZP9GCFP` in `<head>` of every page; `add_to_cart` on add, `quote_request` after the WhatsApp hand-off or copy actually fires. Never add the GTM container alongside it.

## 5a. The English site

- Arabic at `/`, English at `/en/`. Same models, same order, same images; the logo swaps per language.
- English model pages are built from `data/specs_en/<slug>.json`: `{doc, pdf, rows: [[label, value], ...]}`. A model gets an English page only if a spec file matches it. Matching is by slug, then by spec key, then by spec key suffix.
- Where a spec file exists, cards and links point at the English page (`/en/m/<slug>/`); every other model stays on its Arabic page. A model with no English page must not be linked to a broken English URL.
- Source of the rows is the maker's own specification block for that exact model code, one page at a time, flattened into label/value pairs. Section headers are dropped; a label that repeats across sections is prefixed with its section name.
- `junkRow()` drops URL/domain labels and boilerplate that leaks out of a scraped page. It logs what it dropped, per model - keep that log line, it is the only record of what was thrown away.
- The chip rule: a chip may never assert a value the table below it does not show. After building a batch, check every chip's numbers against its own table and add the missing row (or drop the chip). Chips come from the datasheet, so the fix is nearly always a missing row, not a wrong chip.
- Maker spec URLs that work: `mercusys.com/en/product/details/<code>/`, `tp-link.com/eg/home-networking/cloud-camera/tapo-c210/`, `tp-link.com/eg/home-networking/<adapter|range-extender|dsl-modem-router>/<code>/`. A wrong path shape returns CRAWL_NOT_FOUND rather than a 404 page, so check the fetched title before trusting a fetch.
- Version trap: a maker page can serve a newer hardware revision than the one the Arabic page was built from. MS105G v2 says Jumbo Frame 16 KB where v1 says 9 KB. Both languages stay on one revision; the site does not need to name it.

## 6. Ask the client up front

- Exact stock list with codes, per brand. Do not infer models from a series page.
- Prices, or an explicit "price on request" for every row.
- Real address including street, and the WhatsApp number to validate before deploy.
- Whether they hold an authorised-distributor claim for any brand, and for which.
- Warranty, delivery and exchange terms, in their words, since these are commercial promises.
- Which categories they actually stock now, so empty categories are never built.
- Logo files in vector, per brand, and permission to use each manufacturer's logo.
