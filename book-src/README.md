# دفتر المطوّر (التجربة الثانية)

المصدر هنا، والناتج المنشور في `../book/` (يُحفظ في Git لأن الموقع يُنشر دون خطوة بناء).

```bash
npm ci
npm run dev     # معاينة أثناء التطوير
npm test        # اختبارات الوحدة
npm run build   # يعيد توليد ../book
```

- البيانات: `src/data/portfolio.ts`
- الاتجاه العربي: الكتاب معكوس بـ CSS، والسحب يُمرَّر من `src/lib/bindMirroredPointer.ts`.
