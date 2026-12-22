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
- RFQ: quantities, notes, name/company/phone, payment-method rows, preview of exactly what is sent, WhatsApp hand-off plus copy fallback.

## 5. Build and deploy

- `node build.js` writes `dist/` (about 80 pages, 30-50s). Reads the CSV, never the Python module.
- Deploy: `python3 /workspace/push.py "<msg>"` commits the source repo and then runs `push_ghp.py` to force-push `dist` to the Pages repo.
- Timeout trap: the combined run takes about 100-130s, so a 115s tool timeout can kill it after the source commit but before the Pages deploy. If a push prints nothing, check the commit on the API, then run `python3 push_ghp.py` alone.
- Always verify the live URL by fetching it. A green deploy status is not proof; two pushes today committed but never deployed.
- Cache busting: `style.css` and `app.js` are versioned with an md5 of the CSS in the query string. A JS change needs a CSS touch or a version bump, or phones keep the old file.
- Analytics: gtag `G-8SKZP9GCFP` in `<head>` of every page; `add_to_cart` on add, `quote_request` after the WhatsApp hand-off or copy actually fires. Never add the GTM container alongside it.

## 6. Ask the client up front

- Exact stock list with codes, per brand. Do not infer models from a series page.
- Prices, or an explicit "price on request" for every row.
- Real address including street, and the WhatsApp number to validate before deploy.
- Whether they hold an authorised-distributor claim for any brand, and for which.
- Warranty, delivery and exchange terms, in their words, since these are commercial promises.
- Which categories they actually stock now, so empty categories are never built.
- Logo files in vector, per brand, and permission to use each manufacturer's logo.
