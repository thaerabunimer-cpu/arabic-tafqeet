const { tafqeet: T } = require("./index.js");
const tq = (n, c) => T(n, c || "SAR").text;
let pass = 0, fail = 0;
function check(_, name, got, want) { if (got === want) pass++; else { fail++; console.log('FAIL', name, got); } }
check("tafqeet", "1", tq("1"), "فقط ريال سعودي واحد لا غير");
check("tafqeet", "2", tq("2"), "فقط ريالان سعوديان لا غير");
check("tafqeet", "11", tq("11"), "فقط أحد عشر ريالاً سعودياً لا غير");
check("tafqeet", "200", tq("200"), "فقط مائتا ريال سعودي لا غير");
check("tafqeet", "2000", tq("2000"), "فقط ألفا ريال سعودي لا غير");
check("tafqeet", "11000", tq("11000"), "فقط أحد عشر ألف ريال سعودي لا غير");
check("tafqeet", "3250.50", tq("3250.50"), "فقط ثلاثة آلاف ومائتان وخمسون ريالاً سعودياً وخمسون هللة لا غير");
check("tafqeet", "1725 (فاتورة)", tq("1725.00"), "فقط ألف وسبعمائة وخمسة وعشرون ريالاً سعودياً لا غير");
check("tafqeet", "12.005 دينار كويتي", tq("12.005", "KWD"), "فقط اثنا عشر ديناراً كويتياً وخمسة فلوس لا غير");
check("tafqeet", "7.03 شيكل", tq("7.03", "ILS"), "فقط سبعة شواكل وثلاث أغورات لا غير");
check("tafqeet", "أرقام عربية ٤٥٠", tq("٤٥٠", "QAR"), "فقط أربعمائة وخمسون ريالاً قطرياً لا غير");
check("tafqeet", "مدخل خاطئ بيرجع خطأ", !!T("abc", "SAR").error, true);
check("tafqeet", "رقم أكبر من الحد بيرجع خطأ", !!T("1000000000000", "SAR").error, true);
console.log(`arabic-tafqeet: ${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
