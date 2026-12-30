# دفتر المطوّر (التجربة الثانية)

المصدر هنا، والناتج المنشور في `../book/` (يُحفظ في Git لأن الموقع يُنشر دون خطوة بناء).

```bash
npm ci
npm run dev     # معاينة أثناء التطوير
npm test        # اختبارات الوحدة
npm run build   # يعيد توليد ../book
```

- البيانات: `src/data/portfolio.ts` (عربي) و`portfolio.en.ts` (إنجليزي)، والروابط في `shared.ts`، ونصوص الواجهة في `ui.ts`
- الاتجاه العربي: الكتاب معكوس بـ CSS، والسحب يُمرَّر من `src/lib/bindMirroredPointer.ts`.
