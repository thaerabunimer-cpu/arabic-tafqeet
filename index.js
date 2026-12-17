/*! arabic-tafqeet — كتابة المبلغ بالحروف العربية (تفقيط) | MIT License | https://adawati360.com/tafqeet/ */
(function (root) {
  "use strict";

  // صيغ الأعداد: m = للمعدود المذكر (ريال)، f = للمعدود المؤنث (هللة)
  var ONES = {
    m: ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"],
    f: ["", "واحدة", "اثنتان", "ثلاث", "أربع", "خمس", "ست", "سبع", "ثماني", "تسع", "عشر"],
  };
  var TEENS = {
    m: ["", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"],
    f: ["", "إحدى عشرة", "اثنتا عشرة", "ثلاث عشرة", "أربع عشرة", "خمس عشرة", "ست عشرة", "سبع عشرة", "ثماني عشرة", "تسع عشرة"],
  };
  var TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
  var HUNDREDS = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];

  // من 1 لـ 99
  function under100(n, g) {
    if (n <= 10) return ONES[g][n];
    if (n < 20) return TEENS[g][n - 10];
    var u = n % 10, t = Math.floor(n / 10);
    if (!u) return TENS[t];
    var unit = u === 1 ? (g === "f" ? "إحدى" : "واحد") : ONES[g][u];
    return unit + " و" + TENS[t];
  }

  // من 1 لـ 999. construct = المئتان قبل اسم ("مائتا ريال")
  function under1000(n, g, construct) {
    var h = Math.floor(n / 100), r = n % 100, parts = [];
    if (h) parts.push(h === 2 && !r && construct ? "مائتا" : HUNDREDS[h]);
    if (r) parts.push(under100(r, g));
    return parts.join(" و");
  }

  // كلمة العدد + المعدود حسب قواعد التمييز
  // forms: { one, two, plural, acc, gen } مثلاً ريال/ريالان/ريالات/ريالاً/ريال
  function counted(n, g, forms) {
    if (n === 1) return forms.one + " " + forms.oneAdj;
    if (n === 2) return forms.two;
    var r = n % 100;
    if (n < 100 || r) {
      var words = n < 1000 ? under1000(n, g, false) : null;
      if (r >= 3 && r <= 10) return words + " " + forms.plural;
      if (r >= 11) return words + " " + forms.acc;
      return words + " " + forms.gen; // 101، 102 ...
    }
    return under1000(n, g, true) + " " + forms.gen; // 100، 200، 300 ...
  }

  var SCALES = [
    null,
    { one: "ألف", two: "ألفان", plural: "آلاف", acc: "ألفاً", gen: "ألف" },
    { one: "مليون", two: "مليونان", plural: "ملايين", acc: "مليوناً", gen: "مليون" },
    { one: "مليار", two: "ملياران", plural: "مليارات", acc: "ملياراً", gen: "مليار" },
  ];

  // construct: الكلمة جاي بعدها المعدود مباشرة ("ألفا ريال"، "أحد عشر ألف ريال")
  function scaleWords(n, s, construct) {
    var f = SCALES[s];
    if (n === 1) return f.one;
    if (n === 2) return construct ? f.two.slice(0, -1) : f.two;
    var r = n % 100, h = Math.floor(n / 100);
    if (r >= 3 && r <= 10) return under1000(n, "m") + " " + f.plural;
    if (r >= 11) return under1000(n, "m") + " " + (construct ? f.gen : f.acc);
    if (r === 0) return under1000(n, "m", true) + " " + f.gen;
    // 101، 102: "مائة وألف" / "مائة وألفان"
    return HUNDREDS[h] + " و" + (r === 1 ? f.one : f.two);
  }

  /**
   * بيكتب العدد الصحيح n مع المعدود. cur: صيغ العملة.
   */
  function numberWithNoun(n, g, forms) {
    if (n === 0) return "";
    var groups = [];
    var x = n, s = 0;
    while (x > 0) { groups.push(x % 1000); x = Math.floor(x / 1000); s++; }
    var parts = [];
    var units = groups[0];
    // آخر مجموعة غير صفرية (لو الآحاد صفر، بيجي بعدها المعدود مباشرة)
    var lowest = 1;
    while (lowest < groups.length && !groups[lowest]) lowest++;
    for (var i = groups.length - 1; i >= 1; i--) {
      if (groups[i]) parts.push(scaleWords(groups[i], i, !units && i === lowest));
    }
    var text = parts.join(" و");
    if (units) {
      var c = counted(units, g, forms);
      text = text ? text + " و" + c : c;
    } else {
      // عدد مدوّر (ألف، مليون): المعدود بيجي مفرد مجرور
      text += " " + forms.gen;
    }
    return text;
  }

  // العملات: الوحدة الكبيرة والصغيرة وعدد الكسور
  var CURRENCIES = {
    SAR: { name: "ريال سعودي", dec: 2,
      big: { g: "m", one: "ريال", oneAdj: "سعودي واحد", two: "ريالان سعوديان", plural: "ريالات سعودية", acc: "ريالاً سعودياً", gen: "ريال سعودي" },
      small: { g: "f", one: "هللة", oneAdj: "واحدة", two: "هللتان", plural: "هللات", acc: "هللة", gen: "هللة" } },
    AED: { name: "درهم إماراتي", dec: 2,
      big: { g: "m", one: "درهم", oneAdj: "إماراتي واحد", two: "درهمان إماراتيان", plural: "دراهم إماراتية", acc: "درهماً إماراتياً", gen: "درهم إماراتي" },
      small: { g: "m", one: "فلس", oneAdj: "واحد", two: "فلسان", plural: "فلوس", acc: "فلساً", gen: "فلس" } },
    KWD: { name: "دينار كويتي", dec: 3,
      big: { g: "m", one: "دينار", oneAdj: "كويتي واحد", two: "ديناران كويتيان", plural: "دنانير كويتية", acc: "ديناراً كويتياً", gen: "دينار كويتي" },
      small: { g: "m", one: "فلس", oneAdj: "واحد", two: "فلسان", plural: "فلوس", acc: "فلساً", gen: "فلس" } },
    QAR: { name: "ريال قطري", dec: 2,
      big: { g: "m", one: "ريال", oneAdj: "قطري واحد", two: "ريالان قطريان", plural: "ريالات قطرية", acc: "ريالاً قطرياً", gen: "ريال قطري" },
      small: { g: "m", one: "درهم", oneAdj: "واحد", two: "درهمان", plural: "دراهم", acc: "درهماً", gen: "درهم" } },
    BHD: { name: "دينار بحريني", dec: 3,
      big: { g: "m", one: "دينار", oneAdj: "بحريني واحد", two: "ديناران بحرينيان", plural: "دنانير بحرينية", acc: "ديناراً بحرينياً", gen: "دينار بحريني" },
      small: { g: "m", one: "فلس", oneAdj: "واحد", two: "فلسان", plural: "فلوس", acc: "فلساً", gen: "فلس" } },
    OMR: { name: "ريال عماني", dec: 3,
      big: { g: "m", one: "ريال", oneAdj: "عماني واحد", two: "ريالان عمانيان", plural: "ريالات عمانية", acc: "ريالاً عمانياً", gen: "ريال عماني" },
      small: { g: "f", one: "بيسة", oneAdj: "واحدة", two: "بيستان", plural: "بيسات", acc: "بيسة", gen: "بيسة" } },
    JOD: { name: "دينار أردني", dec: 3,
      big: { g: "m", one: "دينار", oneAdj: "أردني واحد", two: "ديناران أردنيان", plural: "دنانير أردنية", acc: "ديناراً أردنياً", gen: "دينار أردني" },
      small: { g: "m", one: "فلس", oneAdj: "واحد", two: "فلسان", plural: "فلوس", acc: "فلساً", gen: "فلس" } },
    EGP: { name: "جنيه مصري", dec: 2,
      big: { g: "m", one: "جنيه", oneAdj: "مصري واحد", two: "جنيهان مصريان", plural: "جنيهات مصرية", acc: "جنيهاً مصرياً", gen: "جنيه مصري" },
      small: { g: "m", one: "قرش", oneAdj: "واحد", two: "قرشان", plural: "قروش", acc: "قرشاً", gen: "قرش" } },
    ILS: { name: "شيكل", dec: 2,
      big: { g: "m", one: "شيكل", oneAdj: "واحد", two: "شيكلان", plural: "شواكل", acc: "شيكلاً", gen: "شيكل" },
      small: { g: "f", one: "أغورة", oneAdj: "واحدة", two: "أغورتان", plural: "أغورات", acc: "أغورة", gen: "أغورة" } },
    IQD: { name: "دينار عراقي", dec: 0,
      big: { g: "m", one: "دينار", oneAdj: "عراقي واحد", two: "ديناران عراقيان", plural: "دنانير عراقية", acc: "ديناراً عراقياً", gen: "دينار عراقي" },
      small: null },
    SYP: { name: "ليرة سورية", dec: 0,
      big: { g: "f", one: "ليرة", oneAdj: "سورية واحدة", two: "ليرتان سوريتان", plural: "ليرات سورية", acc: "ليرة سورية", gen: "ليرة سورية" },
      small: null },
    LBP: { name: "ليرة لبنانية", dec: 0,
      big: { g: "f", one: "ليرة", oneAdj: "لبنانية واحدة", two: "ليرتان لبنانيتان", plural: "ليرات لبنانية", acc: "ليرة لبنانية", gen: "ليرة لبنانية" },
      small: null },
    YER: { name: "ريال يمني", dec: 0,
      big: { g: "m", one: "ريال", oneAdj: "يمني واحد", two: "ريالان يمنيان", plural: "ريالات يمنية", acc: "ريالاً يمنياً", gen: "ريال يمني" },
      small: null },
    SDG: { name: "جنيه سوداني", dec: 2,
      big: { g: "m", one: "جنيه", oneAdj: "سوداني واحد", two: "جنيهان سودانيان", plural: "جنيهات سودانية", acc: "جنيهاً سودانياً", gen: "جنيه سوداني" },
      small: { g: "m", one: "قرش", oneAdj: "واحد", two: "قرشان", plural: "قروش", acc: "قرشاً", gen: "قرش" } },
    LYD: { name: "دينار ليبي", dec: 3,
      big: { g: "m", one: "دينار", oneAdj: "ليبي واحد", two: "ديناران ليبيان", plural: "دنانير ليبية", acc: "ديناراً ليبياً", gen: "دينار ليبي" },
      small: { g: "m", one: "درهم", oneAdj: "واحد", two: "درهمان", plural: "دراهم", acc: "درهماً", gen: "درهم" } },
    TND: { name: "دينار تونسي", dec: 3,
      big: { g: "m", one: "دينار", oneAdj: "تونسي واحد", two: "ديناران تونسيان", plural: "دنانير تونسية", acc: "ديناراً تونسياً", gen: "دينار تونسي" },
      small: { g: "m", one: "مليم", oneAdj: "واحد", two: "مليمان", plural: "مليمات", acc: "مليماً", gen: "مليم" } },
    DZD: { name: "دينار جزائري", dec: 2,
      big: { g: "m", one: "دينار", oneAdj: "جزائري واحد", two: "ديناران جزائريان", plural: "دنانير جزائرية", acc: "ديناراً جزائرياً", gen: "دينار جزائري" },
      small: { g: "m", one: "سنتيم", oneAdj: "واحد", two: "سنتيمان", plural: "سنتيمات", acc: "سنتيماً", gen: "سنتيم" } },
    MAD: { name: "درهم مغربي", dec: 2,
      big: { g: "m", one: "درهم", oneAdj: "مغربي واحد", two: "درهمان مغربيان", plural: "دراهم مغربية", acc: "درهماً مغربياً", gen: "درهم مغربي" },
      small: { g: "m", one: "سنتيم", oneAdj: "واحد", two: "سنتيمان", plural: "سنتيمات", acc: "سنتيماً", gen: "سنتيم" } },
    USD: { name: "دولار أمريكي", dec: 2,
      big: { g: "m", one: "دولار", oneAdj: "أمريكي واحد", two: "دولاران أمريكيان", plural: "دولارات أمريكية", acc: "دولاراً أمريكياً", gen: "دولار أمريكي" },
      small: { g: "m", one: "سنت", oneAdj: "واحد", two: "سنتان", plural: "سنتات", acc: "سنتاً", gen: "سنت" } },
    NONE: { name: "بدون عملة", dec: 0, big: null },
  };

  // بدون عملة: العدد لحاله (مذكر)
  function plainNumber(n) {
    if (n === 0) return "صفر";
    var groups = [], x = n;
    while (x > 0) { groups.push(x % 1000); x = Math.floor(x / 1000); }
    var parts = [];
    for (var i = groups.length - 1; i >= 1; i--) if (groups[i]) parts.push(scaleWords(groups[i], i));
    if (groups[0]) parts.push(under1000(groups[0], "m"));
    return parts.join(" و");
  }

  /**
   * input: نص الرقم (مثلاً "1250.75"). بيرجع { text, error }
   */
  function tafqeet(input, code) {
    var cur = CURRENCIES[code] || CURRENCIES.SAR;
    var s = String(input).replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); })
      .replace(/[,،\s]/g, "").replace("٫", ".");
    if (!/^\d+(\.\d+)?$/.test(s)) return { error: "اكتب رقم صحيح، مثلاً 1250.50" };
    var p = s.split(".");
    var whole = parseInt(p[0], 10);
    if (whole > 999999999999) return { error: "أكبر رقم ممكن 999,999,999,999" };
    if (!cur.big) {
      return { text: plainNumber(whole) + (p[1] ? " فاصلة " + p[1].split("").map(function (d) { return d === "0" ? "صفر" : ONES.m[+d]; }).join(" ") : "") };
    }
    if (!cur.dec && p[1]) {
      // عملة بدون كسور: بنقرّب لأقرب رقم صحيح
      if (+p[1][0] >= 5) whole += 1;
      p[1] = "";
    }
    var frac = p[1] ? (p[1] + "000").slice(0, cur.dec) : "0";
    // التقريب إذا في أرقام زيادة
    if (p[1] && p[1].length > cur.dec && +p[1][cur.dec] >= 5) {
      frac = String(+frac + 1);
      if (frac.length > cur.dec) { whole += 1; frac = "0"; }
    }
    var small = parseInt(frac, 10);
    var parts = [];
    if (whole) parts.push(numberWithNoun(whole, cur.big.g, cur.big));
    if (small) parts.push(numberWithNoun(small, cur.small.g, cur.small));
    if (!parts.length) parts.push("صفر " + cur.big.gen);
    return { text: "فقط " + parts.join(" و") + " لا غير", whole: whole, small: small };
  }

  var api = { tafqeet: tafqeet, CURRENCIES: CURRENCIES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ArabicTafqeet = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
