# ZKTeco handover — images + English spec rows

Source: manufacturer datasheets (ZKTeco PDFs). Images are 800x800 white, product at 84% fill, webp q88 —
the same normalisation as the existing Mercusys galleries.

**Filenames are site slugs, not model codes.** Each slug below is the `image` value already in
`data/catalogue.csv` for that row, so the join is exact: `<slug>-N.webp` where N=1 is the lead already live.
Do not overwrite the lead; append the new files to the `images` column after it.

## Per model: code on the Arabic page → slug → files → images after → why

| model code (as on the Arabic page) | slug | new files | images after | why |
| --- | --- | --- | --- | --- |
| K50 PRO | zkteco-k50-pro | none | 1 | maker publishes one clean render; it is already the lead |
| K60 Pro (WIFI) | zkteco-k60-pro | zkteco-k60-pro-2.webp | 2 | angled render from the datasheet |
| K20 Pro ID | zkteco-k20-pro | none | 1 | one clean render; already the lead |
| LX15 | zkteco-lx15 | none | 1 | one clean render; already the lead |
| LX17 | zkteco-lx17 | none | 1 | one clean render; already the lead |
| LX90 | zkteco-lx90 | none | 1 | one clean render; already the lead |
| MB2000 | zkteco-mb2000 | none | 1 | one clean render; already the lead |
| MB5000 | zkteco-mb5000 | zkteco-mb5000-2.webp | 2 | dimension drawing, clean line art |
| MB1000 | zkteco-mb1000 | none | 1 | one clean render; already the lead |
| MB6000 ID | zkteco-mb6000 | none | 1 | one clean render; already the lead |
| MB20-VL ID | zkteco-mb20-vl | none | 1 | one clean render; already the lead |

Rejected on purpose: QR codes, the ZKTeco logo, blurred textures, office photos with captions, and wiring or
mounting diagrams. Also dropped an MB6000 drawing whose labels read 1730 x 1590 mm — that is an installation
template, not the terminal, so it would have been a false dimensions claim.

Two live leads (LX15, MB20-VL) are photos of the terminal mounted on a wall or sitting on a surface. They stay
as they are: an honest mounted photo beats a bad cutout. If a studio render appears later, swap it then.

## English spec rows

One JSON per model code: `{"doc": <datasheet title>, "pdf": <source file>, "rows": [[label, value], ...]}`.
English labels and values taken from the maker's datasheet. Nothing translated by the agent.

| model code | file | rows |
| --- | --- | --- |
| K50 PRO | k50-pro.json | 8 |
| K60 Pro (WIFI) | k60-pro-wifi.json | 7 |
| K20 Pro ID | k20-pro-id.json | 11 |
| LX15 | lx15.json | 5 |
| LX17 | lx17.json | 5 |
| LX90 | lx90.json | 5 |
| MB2000 | mb2000.json | 17 |
| MB5000 | mb5000.json | 13 |
| MB1000 | mb1000.json | 24 |
| MB6000 ID | mb6000-id.json | 23 |
| MB20-VL ID | mb20-vl-id.json | 18 |

- K20 Pro: the first datasheet found was a Spanish edition (Especificaciones / Capacidad de huellas), so
  `k20-pro-id.json` is taken from the English K20 Pro leaflet instead. It is English.
- LX15 / LX17 / LX90 are thin (5 rows each) because those datasheets are one-page leaflets. Correct, just short.
- Rows are flat label/value pairs in datasheet order; the original table's category headers are not included.

## Not covered

ZKTeco's global site has no product page for these older models and the regional sites carry the same single
render, so 9 of 11 models end at one image. That is the manufacturer's ceiling, not a sourcing gap.
