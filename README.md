# arabic-tafqeet — التفقيط (كتابة المبلغ بالحروف)

مكتبة JavaScript صغيرة بلا أي اعتماديات، تكتب المبلغ بالحروف العربية مع مطابقة العدد والمعدود (ريالان، ثلاثة آلاف، أحد عشر ريالاً، خمسون هللة)، لـ 18 عملة عربية والدولار الأمريكي.

هي نفس المحرك الذي يعمل في أداة [التفقيط على أدواتي 360](https://adawati360.com/tafqeet/)، وفي الفاتورة وسند القبض هناك.

## التثبيت

```
npm install github:thaerabunimer-cpu/arabic-tafqeet
```

أو انسخ ملف `index.js` إلى مشروعك.

## الاستخدام

```js
const { tafqeet } = require("arabic-tafqeet");

tafqeet("3250.50", "SAR").text;
// فقط ثلاثة آلاف ومائتان وخمسون ريالاً سعودياً وخمسون هللة لا غير

tafqeet("12.005", "KWD").text;
// فقط اثنا عشر ديناراً كويتياً وخمسة فلوس لا غير

tafqeet("٤٥٠", "QAR").text;   // يقبل الأرقام العربية
// فقط أربعمائة وخمسون ريالاً قطرياً لا غير

tafqeet("abc").error;         // رسالة خطأ بدل استثناء
```

في المتصفح: `<script src="index.js"></script>` ثم `ArabicTafqeet.tafqeet("100", "AED")`.

## العملات
SAR، AED، KWD، QAR، BHD، OMR، JOD، EGP، ILS، IQD، SYP، LBP، YER، SDG، LYD، TND، DZD، MAD، USD (القائمة الكاملة في `CURRENCIES`). الكسور حسب عدد خانات كل عملة (الدينار الكويتي والبحريني والعُماني 3 خانات).

## الحدود
- حتى أقل من تريليون.
- الصياغة المعتمدة: "فقط … لا غير" كما في الشيكات والفواتير.

## الاختبارات
```
node test.js
```

## English
Small, dependency-free JavaScript library that writes money amounts in Arabic words (tafqeet) with proper grammatical agreement, for 18 Arab currencies plus USD. Install: `npm install github:thaerabunimer-cpu/arabic-tafqeet` (or copy `index.js`). `tafqeet(amount, currencyCode)` returns `{ text, whole, small }` or `{ error }`.

## الترخيص
MIT — انظر `LICENSE`.
