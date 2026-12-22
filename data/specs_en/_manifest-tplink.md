# TP-Link handover — images

13 models, 9 new images. Same normalisation as everything else: 800x800 white, product 84% fill, webp q88.
Filenames are site slugs from `data/catalogue.csv`; append `<slug>-N` after the existing lead, never overwrite it.

| model code (Arabic page) | slug | new files | after | why |
| --- | --- | --- | --- | --- |
| Tapo C216 | tapo-c216 | -2, -3 | 3 | second render + datasheet dimension drawing |
| Tapo C310 | tapo-c310 | -2 | 2 | second render |
| Tapo C500 | tapo-c500 | -2, -3 | 3 | second render + dimension drawing |
| Tapo C510W | tapo-c510w | -2, -3 | 3 | second render + dimension drawing |
| Tapo C520WS | tapo-c520ws | -2 | 2 | second render |
| TL-WA855RE | tplink-tl-wa855re | -2 | 2 | second render |
| Tapo C210 | tapo-c210 | none | 1 | TP-Link publishes one render for it; nothing else clean exists |
| Tapo C211 | tapo-c211 | none | 1 | one render only |
| Tapo C320WS | tapo-c320ws | none | 1 | one render only |
| TL-WA850RE | tplink-tl-wa850re | none | 1 | one render only |
| TL-WN722N | tplink-tl-wn722n | none | 1 | one render only |
| TL-WN725N | tplink-tl-wn725n | none | 1 | one render only |
| TD-W9960 | tplink-td-w9960 | none | 1 | one render only |

Seven models gain nothing, not four: the four earlier ones (C210, C211, C320WS, TL-WA850RE) plus TL-WN722N,
TL-WN725N and TD-W9960, whose datasheet pages yield only a badge graphic or a blank panel rather than a view of
the product.

Dropped after visual check, do not use: a grey smudge cropped from the TL-WA855RE datasheet, a blank panel from
TL-WN722N, a router photo that appears in the TL-WN722N sheet but is not the adapter, and two identical gold
USB artwork shots for TL-WN725N that duplicate the existing lead.
