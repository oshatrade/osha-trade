# Design reference: sama-link.com (read 2026-12-22)

Studied live: https://sama-link.com/en/products, /en/security/cameras,
/en/security/cameras/unv-uac-t112-af28-2mp-fixed-ir-turret-analog-camera, /ar/products.
Screenshots in ./reference/.

It is a Next.js store for the same trade we are in (networking + CCTV + power),
sold at retail with prices. We take the structure and the density, not the prices,
not the navy-and-green brand colours.

## Type and colour
- Latin: Geist. Arabic: IBM Plex Sans Arabic, `dir=rtl lang=ar` on the Arabic side.
- Body text #1f2937 on white; a very light grey page ground; borders at ~8% ink.
- One accent for commerce (their orange-red "Offers"), one dark ink colour for
  primary buttons. Everything else is neutral.
- Radii: 12-16px on cards and panels, full pills for chips.
- H1 30px/700 on listings, much larger on category pages; card titles 14px/300
  in two clamped lines; prices bold with a small currency suffix.

## Header
1. Thin announcement bar on top (one line + a link at the end).
2. Floating white rounded card, ~40px in from the page edge, soft shadow:
   - logo left, wide search field with a dark Search button attached to its end,
     then utility icons (account, currency, language, theme, orders, cart).
   - a second row inside the same card: category nav with a small icon per item,
     active item underlined, and the Offers entry in the accent colour at the far end.
3. On scroll the whole card sticks.

## Listing page (all products)
- Breadcrumb. Then eyebrow (uppercase, letter-spaced, muted), a large H1, a count
  pill ("160 products"), and a 2-3 line intro paragraph describing the range.
  On a category page a square category image sits to the right of that intro.
- Toolbar strip in a bordered rounded panel: Filters button, "Show 48 of 2196",
  view-density toggles, "Sort by Most popular".
- Brand chip row: "All" as a dark filled pill, then one pill per brand.
- Active-filter chips with an x, plus "Clear filters".
- Left filter rail (sticky, own scroll): search field, Categories with checkboxes
  and expand chevrons, Brands with checkboxes, Clear/Apply at the bottom.
- Grid: 3 up with the rail open, 4 up without it, 16px gutters, white cards.

## Product card
White, 1px border, rounded-2xl, subtle shadow. Top: product render on white,
filling the card width, with an "OUTLET" badge top-right on discounted items.
Under it: a model-code chip (light blue pill, small dot, mono uppercase code),
then the product name in two clamped lines, then price bottom-left (bold figure +
small "EGP") and a dark circular cart button bottom-right. Items without a price
show an "Available on request" pill instead. On hover, three round ghost buttons
appear top-right: wishlist, compare, quick view.

## Product page
- Breadcrumb across the top.
- Two columns: gallery left (large image + a row of square thumbnails below),
  buy column right: H1, model-code chip, rule, price with "Incl. VAT" on the far
  side, rule, green "In stock" line with a chevron, three or four bold-label
  bullets (Brand / Resolution / Connectivity / Installation), "Read more".
- Primary dark full-width Add to cart, outlined Buy now under it.
- "Not sure which one? Talk to an expert before you order" panel with the phone
  number in large type and a Call now link. This is the piece that maps onto
  Osha Trade's phone/WhatsApp better than any cart.
- Spec panel: soft grey rounded box, 2 columns x 3 rows of tiles, each an icon +
  muted label + bold value. Under it a row of tag pills (2MP, UNV, Turret,
  Analog Camera, IR 20m, TVI/AHD/CVI/CVBS).
- Tabs: Description | Specifications | Technical Specifications | Technical files.
- Long-form overview under H2 sections, real prose, not bullets.
- "Related Products / More from this collection" as a horizontal card carousel
  with arrow buttons.

## Footer
Social row, then sitemap columns (products, categories, new arrivals, contact,
FAQ, shipping, track order, company pages, legal), logo and copyright.

## What we copy, and what we change for Osha Trade
Copy: the floating header card with search and a category row; eyebrow + large H1
+ count + intro on every listing; the sticky filter rail; the 3-4 up card grid
with model-code chip, clamped name and a round action button; the 2x3 spec tile
panel and tag pills on the model page; the tab set; the related carousel; the
expert-call panel.

Change: navy/green become our ink + orange accent on a warm light ground. Prices
are gone everywhere - the price slot carries "السعر عند الطلب" and the round cart
button becomes a WhatsApp/quote button. The expert-call panel becomes our real
number 01015777945 with a WhatsApp link. Arabic side uses IBM Plex Sans Arabic,
Latin side a matching grotesque, and the logo swaps with the language.
