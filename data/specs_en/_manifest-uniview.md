# Uniview handover — images + English spec rows

Source: Uniview datasheets. Images are 800x800 white, product at 84% fill, webp q88 — same normalisation as
the Mercusys galleries. **Filenames are site slugs, not model codes**; each slug is the `image` value already
in `data/catalogue.csv`, so the join is exact. `<slug>-N.webp`, N=1 is the lead already live — do not overwrite
it, append the new files after it in the `images` column.

Photos come from the product render on page 1 of the datasheet, cropped out of the page and re-grounded on
white. Drawings are the "Dimensions" block cropped to a single clean view with its mm labels, no table edges,
no callouts, no Chinese text.

## Per model: code on the Arabic page → slug → new files → images after → why

| model code | slug | new files | after | why |
| --- | --- | --- | --- | --- |
| IPC2315LE-ADF40KM-WP | ipc2315le | none | 1 | its drawing crop cannot be freed of stray marks at the edge without clipping a label; stays at its render |
| IPC2125LB-AF40K-A2 | ipc2125lb | -2 | 2 | second render (the datasheet carries two views); no usable drawing |
| IPC2125LB-AF40K-DL | ipc2125lb-af40k-dl | none | 1 | drawing labels sit too close to the page edge and clip; stays at its render |
| IPC2122LB-AF40-ECO | ipc2122lb-af40-eco | -2 | 2 | dimension drawing, all labels whole |
| IPC2122LB-AF40-DL-ECO | ipc2122lb-af40-dl-eco | none | 1 | its drawing sits on a mounting diagram with bracket callouts, and its second render is a feature strip; nothing clean to add |
| IPC3615LB-AF28K-DL2 | ipc3615lb-af28k-dl2 | -2 | 2 | dimension drawing, all labels whole |
| IPC3625LE-ADF28K-WP | ipc3625le-adf28k-wp | -2 | 2 | second render; its drawing label clips at the frame, so no drawing |
| UAC-T115-F28 | uac-t115-f28 | -2, -3 | 3 | second render + dimension drawing, labels whole |
| UAC-T112-F28-X | uac-t112-f28-x | -2, -3 | 3 | second render + dimension drawing, labels whole |
| UAC-T112-AF28 | uac-t112-af28 | -2, -3 | 3 | second render + dimension drawing, labels whole |
| UAC-B112-AF40 | uac-b112-af40 | -2 | 2 | dimension drawing |
| UAC-B112-F40-X | uac-b112-f40-x | -2 | 2 | dimension drawing |
| UAC-B112-F40-W-X | uac-b112-f40-w-x | -2 | 2 | dimension drawing |
| UAC-B115-F40 | uac-b115-f40 | -2 | 2 | dimension drawing |
| UAC-B115-F40-W | uac-b115-f40-w | -2 | 2 | dimension drawing |
| UAC-T115-F28-W-X | uac-t115-f28-w-x | -2, -3 | 3 | second render + dimension drawing, labels whole |
| NVR304-32B-IQ | nvr304 | none | 1 | its only drawing is an installation diagram with brackets and callouts |
| NVR301-16S3 | nvr301-16s3 | -2 | 2 | dimension drawing, clean outline |
| NVR301-08S3 | nvr301-08s3 | -2 | 2 | dimension drawing, clean outline |
| XVR301-04F | xvr301-04f | none | 1 | the dimension drawing has the connector legend stuck to its top edge |
| XVR301-08F | xvr301-08f | none | 1 | same: connector legend glued to the drawing |
| XVR301-16G3 | xvr301-16g3 | none | 1 | same: connector legend glued to the drawing |

Total: 19 new images across 22 models. 4 models reach 3 images, 11 reach 2, and 7 gain nothing
(IPC2315LE-ADF40KM-WP, IPC2125LB-AF40K-DL, IPC2122LB-AF40-DL-ECO, NVR304-32B-IQ, XVR301-04F, XVR301-08F,
XVR301-16G3) - each stays at its one render, for the reason in its row.

Every drawing was re-cropped with extra margin and re-checked at full size: no clipped mm label, no callout
running off the frame, no datasheet text or legend inside the crop. Where that could not be achieved the drawing
was dropped rather than shipped.

Rejected on purpose: the NDAA badge, the coloured "8MP / Ultra 265 / IP67 / PoE" feature strips, mounting and
installation diagrams, and three chassis drawings whose connector legend is fused to the drawing edge. None of
them is a clean view of the product.

Uniview's website could not be used for photos at all: every product image it serves is 267x182, measured from a
real browser session and through their CDN. The datasheet is the only place their HD renders exist.

## English spec rows

One JSON per model code: `{"doc", "pdf", "rows": [[label, value], ...]}` — Uniview's own English labels and
values, nothing translated. Row counts 25-72 per model. Section headers are removed.

Caveat: Uniview datasheets cover a family (e.g. `IPC2125LB-AF28(40)K-DL`), so a few values mention both lens
options in one cell ("2.8mm / 4.0mm", "H: 102.2° / 82.9°"). The site's model is the 4.0 mm variant, so read the
second value in those cells. This is how the maker writes it; do not split the cells without checking.

Six datasheets came from a distributor host because Uniview's own download centre no longer serves them:
ipc2122lb-eco, ipc2122lb-dl-eco, ipc3615lb-dl2, ipc3625le-wp, ipc2125lb-a2, ipc2315le-wp. The documents are
Uniview's own PDFs, unmodified.
