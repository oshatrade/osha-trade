# Osha Trade — catalogue site

موقع كتالوج أوشا تريد. الصفحات بتتولّد من ملف بيانات واحد، مش مكتوبة بإيد.

## الملفات
- `data/catalogue.csv` — الكتالوج: كل موديل صف واحد. ده الملف الوحيد اللي بيتعدّل لإضافة منتج.
- `build.js` — المولّد: بيقرأ الـCSV ويكتب صفحات HTML في `dist/`.
- `assets/` — التصميم (`style.css`)، السلة (`app.js`)، والصور (`img/`).

## أعمدة الملف
`brand, brand_ar, category, category_ar, model, name_ar, quick, specs, image, visible, sort`

- `quick`: مميزات قصيرة مفصولة بـ `|`
- `specs`: `اسم الخاصية::القيمة` ومفصولة بـ `||`
- `visible`: `TRUE` أو `FALSE` (الصف المخفي مش بيتنشر)
- `sort`: ترتيب الموديل داخل البراند

## إضافة موديل
1. ضيف صف في `data/catalogue.csv`.
2. ارفع التعديل (commit) — Cloudflare Pages هيبني وينشر لوحده.

## تشغيل محلي
```
npm run build
```
الناتج في `dist/`.

## النشر
Cloudflare Pages، متوصل بالريبو. أمر البناء: `npm run build`، مجلد الناتج: `dist`.
