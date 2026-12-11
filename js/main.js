{
const S = window.SITE || {};
const API = (S.bookingsApi || "").trim();
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pkNow = (() => {
  // Current Pakistan time as a local Date. formatToParts works in every modern browser; fallback is fixed UTC+5 (Pakistan has no daylight saving).
  let F = null;
  try { F = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }); } catch (e) {}
  return () => {
    if (F && F.formatToParts) {
      const o = {}; F.formatToParts(new Date()).forEach(p => { o[p.type] = p.value; });
      return new Date(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second);
    }
    const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 300) * 60000);
  };
})();
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fromMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const waDigits = (S.whatsapp || "").replace(/\D/g, "");
const telHref = S.phone ? "tel:" + S.phone.replace(/[^\d+]/g, "") : "";

/* ---------- language ---------- */
const UR = {
  "skip": "مواد پر جائیں",
  "name": "ڈاکٹر بخت زر خان",
  "role.short": "نیورو سرجن",
  "role.long": "دماغ، ریڑھ کی ہڈی اور اعصاب کے سرجن",
  "nav.about": "تعارف", "nav.treat": "علاج", "nav.clinic": "کلینک اور اوقات", "nav.faq": "سوالات",
  "btn.book": "اپائنٹمنٹ بک کریں", "btn.call": "کلینک کال کریں",
  "hero.lead": "سیدو میڈیکل کالج، آغا خان یونیورسٹی ہسپتال اور لیڈی ریڈنگ ہسپتال سے تربیت یافتہ۔ کمر اور گردن کے درد، مہرے کے مسائل، عرق النساء، سر کی چوٹ، اور دماغ یا ریڑھ کی رسولی کے لیے ان سے ملیں۔",
  "em.t": "ایمرجنسی؟", "em.d": "اچانک کمزوری، سر پر شدید چوٹ، دورہ یا بے ہوشی کی صورت میں فوراً ریسکیو 1122 پر کال کریں یا قریبی ایمرجنسی جائیں۔", "em.btn": "1122 پر کال کریں",
  "about.t": "ڈاکٹر خان کا تعارف",
  "about.p1": "ڈاکٹر بخت زر خان نیورو سرجن ہیں جو دماغ، ریڑھ کی ہڈی اور اعصاب کے امراض کا علاج کرتے ہیں، مہرے کھسکنے اور دبی ہوئی نس سے لے کر سر کی چوٹ اور رسولیوں تک۔",
  "about.p2": "انہوں نے سیدو میڈیکل کالج سوات سے طب کی تعلیم حاصل کی، آغا خان یونیورسٹی ہسپتال کراچی میں ہاؤس جاب کی، اور لیڈی ریڈنگ ہسپتال پشاور میں نیورو سرجری کی تربیت حاصل کی جو ملک کے مصروف ترین نیورو سرجیکل مراکز میں سے ایک ہے۔",
  "about.p3": "ریڑھ کی ہڈی اور اعصاب کے بہت سے مسائل آپریشن کے بغیر ٹھیک ہو جاتے ہیں۔ وہ آپ کا اسکین آسان زبان میں سمجھاتے ہیں، پہلے سادہ ترین مؤثر علاج آزماتے ہیں، اور آپریشن صرف تب تجویز کرتے ہیں جب اس سے واضح فائدہ ہو۔",
  "train.t": "تعلیم و تربیت",
  "treat.t": "وہ امراض جن کا علاج کرتے ہیں",
  "treat.note": "آپ کا مسئلہ فہرست میں نہیں؟ اپنی ایم آر آئی یا سی ٹی رپورٹ واٹس ایپ پر بھیجیں، کلینک بتا دے گا کہ آپ کے لیے یہی ڈاکٹر صحیح ہیں یا نہیں۔",
  "warn.t": "یہ علامات ہوں تو آج ہی نیورو سرجن کو دکھائیں",
  "warn.p": "اگر آپ یا گھر کے کسی فرد میں ان میں سے کوئی علامت ہو تو فوراً ایمرجنسی جائیں یا 1122 پر کال کریں۔",
  "clinic.t": "کلینک اور اوقات",
  "rev.t": "مریضوں کی رائے",
  "book.t": "اپائنٹمنٹ بک کریں",
  "book.p": "دن اور وقت منتخب کریں۔ آپ کی درخواست تمام تفصیلات کے ساتھ واٹس ایپ میں کھل جائے گی، بس کلینک کو بھیج دیں۔ کلینک جواب میں آپ کا وقت کنفرم کرے گا۔",
  "book.s1": "فارم پُر کریں", "book.s2": "واٹس ایپ میں بھیجیں دبائیں", "book.s3": "کنفرم وقت حاصل کریں",
  "prep.t": "ساتھ لائیں",
  "f.name": "مریض کا نام", "f.phone": "موبائل نمبر", "f.age": "عمر", "f.visit": "ملاقات کی قسم", "f.new": "پہلی بار", "f.fol": "دوبارہ معائنہ",
  "f.clinic": "کلینک", "f.day": "دن", "f.time": "وقت", "f.reason": "بنیادی مسئلہ", "f.reasonPh": "مثلاً: تین مہینے سے کمر کا درد جو بائیں ٹانگ میں جاتا ہے",
  "f.scan": "میرے پاس ایم آر آئی یا سی ٹی اسکین ہے", "f.submit": "واٹس ایپ پر درخواست بھیجیں",
  "f.small": "آپ کی معلومات صرف کلینک کو جاتی ہیں۔",
  "done.t": "درخواست تیار ہے", "done.p": "اگر واٹس ایپ نہیں کھلا تو نیچے والا بٹن دبائیں۔ بھیجیں دبانا نہ بھولیں۔",
  "done.wa": "واٹس ایپ دوبارہ کھولیں", "done.ics": "کیلنڈر میں شامل کریں", "done.new": "ایک اور بکنگ",
  "faq.t": "عام سوالات",
  "contact.t": "کلینک سے رابطہ کریں",
  "contact.p": "بکنگ، فیس کی معلومات یا ملاقات سے پہلے اسکین رپورٹ بھیجنے کے لیے کال یا واٹس ایپ کریں۔",
  "jr.t": "آپ کی ملاقات، قدم بہ قدم", "jr.p": "کوئی پریشانی نہیں۔ آپ کو ہر مرحلے پر معلوم ہوگا کہ کیا ہو رہا ہے اور کیوں۔",
  "mb.book": "بکنگ", "mb.call": "کال", "mb.map": "اوقات",
  "foot.disc": "اس ویب سائٹ پر دی گئی معلومات عمومی ہیں اور ڈاکٹر سے مشورے کا متبادل نہیں۔ ایمرجنسی میں 1122 پر کال کریں۔"
};
const EN = {};
$$("[data-i18n]").forEach(el => { EN[el.dataset.i18n] = el.textContent; });
$$("[data-i18n-ph]").forEach(el => { EN[el.dataset.i18nPh] = el.placeholder; });
const QP = new URLSearchParams(location.search);
let lang = (QP.get("lang") || localStorage.getItem("lang")) === "ur" ? "ur" : "en";
const t = (en, ur) => (lang === "ur" && ur ? ur : en);
const L = {
  open: ["Open now", "ابھی کھلا ہے"], closesAt: ["closes at", "بند ہونے کا وقت"], closed: ["Closed now", "ابھی بند ہے"], opens: ["Opens", "کھلے گا"],
  today: ["Today", "آج"], tomorrow: ["Tomorrow", "کل"], days: [["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"]],
  dshort: [["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"]],
  closedDay: ["Closed", "بند"], directions: ["Get directions", "راستہ دیکھیں"], bookHere: ["Book at this clinic", "یہاں بکنگ کریں"],
  example: ["Example timings: the clinic will confirm.", "مثالی اوقات، کلینک تصدیق کرے گا۔"],
  mapSoon: ["Map appears here once the clinic address is added.", "کلینک کا پتہ شامل ہونے پر نقشہ یہاں نظر آئے گا۔"],
  addrSoon: ["Address coming soon", "پتہ جلد شامل ہوگا"], clinicName: ["Main clinic", "مرکزی کلینک"],
  pickDay: ["Choose a day first.", "پہلے دن منتخب کریں۔"], noSlots: ["No times left on this day. Choose another day.", "اس دن کوئی وقت باقی نہیں۔ دوسرا دن منتخب کریں۔"],
  eName: ["Enter the patient's name.", "مریض کا نام لکھیں۔"], ePhone: ["Enter a mobile number like 0300 1234567.", "موبائل نمبر لکھیں، مثلاً 0300 1234567"],
  eAge: ["Enter an age between 0 and 120.", "عمر 0 سے 120 کے درمیان لکھیں۔"], eDay: ["Choose a day.", "دن منتخب کریں۔"], eSlot: ["Choose a time.", "وقت منتخب کریں۔"],
  eSum: ["Please fix the highlighted fields.", "براہِ کرم نشان زدہ خانے درست کریں۔"],
  ready: ["for", "برائے"], at: ["at", "بوقت"], ref: ["Reference", "حوالہ نمبر"],
  call: ["Call", "کال کریں"], wa: ["WhatsApp", "واٹس ایپ"], email: ["Email", "ای میل"], visit: ["Visit", "تشریف لائیں"],
  soon: ["Number coming soon", "نمبر جلد شامل ہوگا"], all: ["All", "تمام"], copied: ["Copied", "کاپی ہو گیا"],
  taken: ["That time was just booked. Please pick another.", "یہ وقت ابھی بک ہو گیا۔ دوسرا وقت منتخب کریں۔"], loading: ["Checking free times…", "خالی اوقات دیکھے جا رہے ہیں…"]
};
const tl = k => L[k][lang === "ur" ? 1 : 0];

/* ---------- content data ---------- */
const ICON = {
  brain: '<path d="M9.5 4A3 3 0 0 0 6.6 6.3 3 3 0 0 0 4.5 11a3 3 0 0 0 1 4.8A3 3 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.5v-11A2.5 2.5 0 0 0 9.5 4Zm5 0a3 3 0 0 1 2.9 2.3 3 3 0 0 1 2.1 4.7 3 3 0 0 1-1 4.8 3 3 0 0 1-4 4.2"/><path d="M8 9.5c1 0 2 .7 2 2M16 9.5c-1 0-2 .7-2 2M8.5 15c1 0 1.7-.5 2-1.3M15.5 15c-1 0-1.7-.5-2-1.3"/>',
  spine: '<rect x="8" y="2.5" width="8" height="3.5" rx="1.2"/><rect x="7.5" y="8" width="9" height="3.5" rx="1.2"/><rect x="7.5" y="13.5" width="9" height="3.5" rx="1.2"/><rect x="8" y="19" width="8" height="3" rx="1.2"/>',
  nerve: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
  head: '<path d="M12 3a7 7 0 0 0-7 7c0 2.7 1.7 4 2 6v4h7v-2h2a2 2 0 0 0 2-2v-2l1.5-.5L18 10a6.5 6.5 0 0 0-6-7Z"/><path d="m10 8 1.5 2-1.5 1.5 1.5 2"/>',
  child: '<circle cx="12" cy="8" r="5"/><path d="M8 21c0-3 1.8-5 4-5s4 2 4 5M10.5 7.5h.01M13.5 7.5h.01"/>',
  alert: '<path d="M12 8v5m0 3.5v.5"/><circle cx="12" cy="12" r="9.5"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const CATS = [
  { id: "all" }, { id: "spine", en: "Spine", ur: "ریڑھ کی ہڈی" }, { id: "brain", en: "Brain", ur: "دماغ" },
  { id: "nerve", en: "Nerves", ur: "اعصاب" }, { id: "child", en: "Children", ur: "بچے" }
];
const CONDS = [
  { c: "spine", i: "spine", en: ["Slipped disc", "Disc pressing on a nerve in the lower back or neck, causing pain, numbness or weakness."], ur: ["مہرہ کھسکنا", "کمر یا گردن میں مہرہ نس کو دباتا ہے جس سے درد، سن پن یا کمزوری ہوتی ہے۔"] },
  { c: "spine", i: "spine", en: ["Sciatica and back pain", "Pain running from the back down the leg, often from a trapped nerve root."], ur: ["عرق النساء اور کمر درد", "کمر سے ٹانگ کی طرف جانے والا درد، اکثر دبی ہوئی نس کی وجہ سے۔"] },
  { c: "spine", i: "spine", en: ["Neck pain with arm symptoms", "Cervical disc or spondylosis causing tingling, pain or weak grip in the arms."], ur: ["گردن درد اور بازو میں جھنجھناہٹ", "گردن کے مہرے یا گھساؤ سے بازوؤں میں درد، سوئیاں چبھنا یا گرفت کمزور ہونا۔"] },
  { c: "spine", i: "spine", en: ["Spinal stenosis", "Narrowing of the spinal canal that makes walking painful and legs heavy."], ur: ["ریڑھ کی نالی کا تنگ ہونا", "ریڑھ کی نالی تنگ ہونے سے چلنے میں درد اور ٹانگوں کا بھاری پن۔"] },
  { c: "spine", i: "spine", en: ["Spine fractures and injury", "Injuries from falls and road accidents, assessed and fixed to protect the spinal cord."], ur: ["ریڑھ کی ہڈی کا فریکچر اور چوٹ", "گرنے یا حادثے سے لگی چوٹ کا معائنہ اور حرام مغز کی حفاظت کے لیے علاج۔"] },
  { c: "brain", i: "head", en: ["Head injury", "Assessment and surgery for skull fractures and bleeding after accidents or falls."], ur: ["سر کی چوٹ", "حادثے یا گرنے کے بعد کھوپڑی کے فریکچر اور خون بہنے کا معائنہ اور آپریشن۔"] },
  { c: "brain", i: "brain", en: ["Brain tumours", "Diagnosis, surgery and follow-up planning for tumours of the brain and its coverings."], ur: ["دماغ کی رسولی", "دماغ اور اس کی جھلیوں کی رسولی کی تشخیص، آپریشن اور بعد کا علاج۔"] },
  { c: "brain", i: "brain", en: ["Brain haemorrhage", "Bleeding inside the head from high blood pressure or a weak blood vessel."], ur: ["دماغ میں خون بہنا", "ہائی بلڈ پریشر یا کمزور شریان کی وجہ سے دماغ میں خون بہنا۔"] },
  { c: "brain", i: "brain", en: ["Hydrocephalus", "Build-up of fluid in the brain, treated with a shunt or endoscopic surgery."], ur: ["دماغ میں پانی", "دماغ میں پانی جمع ہونا، جس کا علاج شنٹ یا اینڈوسکوپک آپریشن سے ہوتا ہے۔"] },
  { c: "spine", i: "spine", en: ["Spinal tumours", "Growths in or around the spinal cord causing back pain or weakness."], ur: ["ریڑھ کی رسولی", "حرام مغز کے اندر یا اردگرد رسولی جو کمر درد یا کمزوری کا سبب بنتی ہے۔"] },
  { c: "nerve", i: "nerve", en: ["Carpal tunnel syndrome", "Trapped nerve at the wrist causing numb fingers and night pain."], ur: ["کارپل ٹنل سنڈروم", "کلائی میں نس دبنے سے انگلیاں سن ہونا اور رات کو درد۔"] },
  { c: "nerve", i: "nerve", en: ["Nerve injury and compression", "Damaged or trapped nerves in the arms and legs after injury or pressure."], ur: ["نس کی چوٹ یا دباؤ", "چوٹ یا دباؤ سے بازو اور ٹانگ کی نسوں کو نقصان۔"] },
  { c: "nerve", i: "nerve", en: ["Trigeminal neuralgia", "Sudden electric-shock pain in the face, treated with medicine or surgery."], ur: ["چہرے کی نس کا درد", "چہرے میں اچانک بجلی کے جھٹکے جیسا درد، دوا یا آپریشن سے علاج۔"] },
  { c: "child", i: "child", en: ["Spina bifida and hydrocephalus in children", "Care for babies and children born with spine or fluid problems."], ur: ["بچوں میں سپائنا بیفیڈا اور دماغ میں پانی", "ریڑھ یا دماغ میں پانی کے پیدائشی مسائل والے بچوں کا علاج۔"] },
  { c: "child", i: "child", en: ["Head injury in children", "Careful assessment of children after falls, with scans only when needed."], ur: ["بچوں کے سر کی چوٹ", "گرنے کے بعد بچوں کا احتیاط سے معائنہ، اسکین صرف ضرورت پر۔"] }
];
const FLAGS = [
  ["Sudden, severe headache, the worst ever", "اچانک شدید ترین سر درد"],
  ["Weakness or numbness of the face, arm or leg on one side", "چہرے، بازو یا ٹانگ کی ایک طرف اچانک کمزوری یا سن پن"],
  ["Drowsiness, vomiting or confusion after a head injury", "سر کی چوٹ کے بعد غنودگی، قے یا الجھن"],
  ["A first fit or a seizure lasting over 5 minutes", "پہلی بار دورہ پڑنا یا 5 منٹ سے لمبا دورہ"],
  ["Back pain with loss of bladder or bowel control", "کمر درد کے ساتھ پیشاب یا پاخانے پر قابو نہ رہنا"],
  ["Numbness between the legs or both legs getting weak", "ٹانگوں کے درمیان سن پن یا دونوں ٹانگوں میں کمزوری"],
  ["Neck pain with tingling in the arms after an accident", "حادثے کے بعد گردن درد اور بازوؤں میں جھنجھناہٹ"],
  ["Sudden loss of vision or speech", "اچانک نظر یا بولنے کی صلاحیت ختم ہونا"]
];
const PREP = [
  ["All MRI, CT and X-ray films and their reports", "تمام ایم آر آئی، سی ٹی اور ایکسرے فلمیں اور رپورٹس"],
  ["Previous prescriptions and the medicines you take", "پرانے نسخے اور جو دوائیں آپ لے رہے ہیں"],
  ["Discharge papers from any hospital stay or surgery", "ہسپتال یا آپریشن کے ڈسچارج کاغذات"],
  ["Recent blood tests, if you have them", "حالیہ خون کے ٹیسٹ، اگر ہوں"],
  ["A family member, if you need help explaining the history", "گھر کا ایک فرد، اگر تفصیل بتانے میں مدد چاہیے"]
];
const FAQ = [
  ["Does every slipped disc need an operation?", "No. Most disc problems settle within weeks with medicine, rest and physiotherapy. Surgery is advised when pain does not improve after a fair trial of treatment, or when there is growing weakness or bladder trouble.",
   "کیا ہر کھسکے ہوئے مہرے کا آپریشن ضروری ہے؟", "نہیں۔ زیادہ تر مہرے کے مسائل دوا، آرام اور فزیوتھراپی سے چند ہفتوں میں ٹھیک ہو جاتے ہیں۔ آپریشن تب تجویز کیا جاتا ہے جب علاج کے باوجود درد کم نہ ہو، یا کمزوری بڑھ رہی ہو یا پیشاب کا مسئلہ ہو۔"],
  ["Do I need an MRI before my first visit?", "Not always. Bring any scans you already have. If you need one, Dr. Khan will tell you which scan is useful so you do not pay for tests you do not need.",
   "کیا پہلی ملاقات سے پہلے ایم آر آئی ضروری ہے؟", "ہمیشہ نہیں۔ جو اسکین آپ کے پاس ہیں وہ لے آئیں۔ اگر ضرورت ہوئی تو ڈاکٹر صاحب بتائیں گے کہ کون سا اسکین مفید ہے تاکہ غیر ضروری ٹیسٹوں پر پیسے خرچ نہ ہوں۔"],
  ["How do I book an appointment?", "Use the booking form on this page, call the clinic, or send a WhatsApp message. The clinic replies to confirm your time.",
   "اپائنٹمنٹ کیسے بک کروں؟", "اس صفحے پر بکنگ فارم استعمال کریں، کلینک کال کریں یا واٹس ایپ میسج بھیجیں۔ کلینک جواب میں آپ کا وقت کنفرم کرے گا۔"],
  ["Can I send my reports before coming?", "Yes. Send clear photos of your MRI or CT report on WhatsApp. The clinic can tell you whether you should come in and how soon.",
   "کیا آنے سے پہلے رپورٹس بھیج سکتا ہوں؟", "جی ہاں۔ اپنی ایم آر آئی یا سی ٹی رپورٹ کی واضح تصاویر واٹس ایپ پر بھیجیں۔ کلینک بتا دے گا کہ آپ کو آنا چاہیے یا نہیں اور کتنی جلدی۔"],
  ["What is the consultation fee?", "Please call or message the clinic for the current fee and any follow-up charges.",
   "معائنے کی فیس کتنی ہے؟", "موجودہ فیس اور دوبارہ معائنے کی فیس کے لیے کلینک کو کال یا میسج کریں۔"],
  ["How long is recovery after spine surgery?", "It depends on the operation. After a routine disc operation many patients walk the same or next day and return to light work in a few weeks. Dr. Khan will give you a plan for your own case.",
   "ریڑھ کی ہڈی کے آپریشن کے بعد صحت یابی میں کتنا وقت لگتا ہے؟", "یہ آپریشن پر منحصر ہے۔ عام مہرے کے آپریشن کے بعد بہت سے مریض اسی دن یا اگلے دن چلنے لگتے ہیں اور چند ہفتوں میں ہلکا کام شروع کر دیتے ہیں۔ ڈاکٹر صاحب آپ کے لیے الگ منصوبہ بتائیں گے۔"]
];

/* ---------- render helpers ---------- */
const clinics = (S.clinics && S.clinics.length ? S.clinics : [{ days: [1, 2, 3, 4, 5, 6], start: "17:00", end: "21:00", slotMinutes: 20, example: true }]);
const clinicName = c => t(c.name || tl("clinicName"), c.nameUr);
const fmtTime = hm => {
  let [h, m] = hm.split(":").map(Number); const ap = h >= 12 ? (lang === "ur" ? "شام" : "pm") : (lang === "ur" ? "صبح" : "am");
  h = h % 12 || 12; return `${h}:${pad(m)} ${ap}`;
};

function renderStatic() {
  // degrees, post, pmdc
  $("#heroDeg").textContent = S.degrees || "";
  $("#footDeg").textContent = [S.degrees, t("Neurosurgeon", "نیورو سرجن")].filter(Boolean).join(", ");
  const post = t(S.post, S.postUr); $("#docPost").hidden = !post; $("#docPost").textContent = post || "";
  $("#footPmdc").hidden = !S.pmdc; $("#footPmdc").textContent = S.pmdc ? `PMDC ${S.pmdc}` : "";

  const tr = S.training || [];
  $("#trainStrip").innerHTML = tr.map(x => `<li><b>${esc(t(x.what, x.whatUr))}</b><span>${esc(t(x.place, x.placeUr))}${x.year ? ` <span class="ltr">${esc(x.year)}</span>` : ""}</span></li>`).join("");
  $("#timeline").innerHTML = tr.map(x => `<li><b>${esc(t(x.what, x.whatUr))}</b><span>${esc(t(x.place, x.placeUr))}${x.year ? `, <span class="ltr">${esc(x.year)}</span>` : ""}</span></li>`).join("")
    + `<li><b>${esc(t("Neurosurgeon in practice", "نیورو سرجن، پریکٹس"))}</b><span>${esc(t("Seeing patients for brain, spine and nerve conditions", "دماغ، ریڑھ کی ہڈی اور اعصاب کے مریضوں کا معائنہ"))}</span></li>`;

  $("#flags").innerHTML = FLAGS.map(f => `<li>${ico("alert")}<span>${esc(t(f[0], f[1]))}</span></li>`).join("");
  $("#prepList").innerHTML = PREP.map(p => `<li>${esc(t(p[0], p[1]))}</li>`).join("");
  $("#faqList").innerHTML = FAQ.map(f => `<details><summary>${esc(t(f[0], f[2]))}</summary><p>${esc(t(f[1], f[3]))}</p></details>`).join("");

  const revs = S.reviews || [];
  $("#reviews").hidden = !revs.length;
  $("#revGrid").innerHTML = revs.map(r => `<figure class="rev"><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.name)}${r.detail ? ", " + esc(r.detail) : ""}</figcaption></figure>`).join("");

  // contact
  const cards = [];
  cards.push(telHref ? `<a class="ccard" href="${esc(telHref)}">${svgPhone}<div><b>${tl("call")}</b><span class="ltr">${esc(S.phone)}</span></div></a>`
                     : `<div class="ccard">${svgPhone}<div><b>${tl("call")}</b><span>${tl("soon")}</span></div></div>`);
  cards.push(`<a class="ccard js-wa" href="#" target="_blank" rel="noopener">${svgWa}<div><b>${tl("wa")}</b><span class="ltr">${waDigits ? "+" + esc(waDigits) : esc(tl("soon"))}</span></div></a>`);
  if (S.email) cards.push(`<a class="ccard" href="mailto:${esc(S.email)}">${svgMail}<div><b>${tl("email")}</b><span>${esc(S.email)}</span></div></a>`);
  const c0 = clinics[0];
  cards.push(`<a class="ccard" href="#clinic">${svgPin}<div><b>${tl("visit")}</b><span>${esc(c0.address ? [c0.address, c0.city].filter(Boolean).join(", ") : tl("addrSoon"))}</span></div></a>`);
  $("#contactCards").innerHTML = cards.join("");

  $$(".js-call").forEach(a => { if (telHref) a.href = telHref; });
  $$(".js-wa").forEach(a => { a.href = waLink(t("Assalam o Alaikum, I would like to book an appointment with Dr. Bakht Zar Khan.", "السلام علیکم، مجھے ڈاکٹر بخت زر خان کے ساتھ اپائنٹمنٹ چاہیے۔")); });
}
const svgPhone = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const svgWa = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2Z"/></svg>';
const svgMail = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
const svgPin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const waLink = msg => `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`;

/* ---------- conditions with filter ---------- */
let cat = "all", allConds = false;
function renderConds() {
  $("#tabs").innerHTML = CATS.map(c => `<button type="button" role="tab" aria-selected="${c.id === cat}" data-cat="${c.id}">${esc(c.id === "all" ? tl("all") : t(c.en, c.ur))}</button>`).join("");
  $("#condGrid").innerHTML = CONDS.filter(x => cat === "all" || x.c === cat).map(x => {
    const [h, p] = lang === "ur" ? x.ur : x.en; const cc = CATS.find(c => c.id === x.c);
    return `<article class="cond"><div class="cond-ico">${ico(x.i)}</div><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`;
  }).join("");
  const n = CONDS.filter(x => cat === "all" || x.c === cat).length, mb = $("#moreConds");
  mb.hidden = n <= 6;
  $("#condGrid").classList.toggle("all", allConds);
  mb.setAttribute("aria-expanded", allConds);
  mb.textContent = allConds ? t("Show fewer", "کم دکھائیں") : t(`Show all ${n} conditions`, `تمام ${n} امراض دیکھیں`);
}
$("#moreConds").addEventListener("click", () => { allConds = !allConds; renderConds(); });
$("#tabs").addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (!b) return; cat = b.dataset.cat; renderConds(); $(`[data-cat="${cat}"]`).focus(); });

/* ---------- clinic + open status ---------- */
function isOpenNow(c, now) {
  const m = now.getHours() * 60 + now.getMinutes();
  return c.days.includes(now.getDay()) && m >= toMin(c.start) && m < toMin(c.end);
}
function nextOpen(c, now) {
  for (let i = 0; i < 8; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    if (!c.days.includes(d.getDay())) continue;
    if (i === 0 && now.getHours() * 60 + now.getMinutes() >= toMin(c.start)) continue;
    return { i, d };
  }
  return null;
}
function renderStatus() {
  const now = pkNow(); const c = clinics[0];
  const el = $("#openStatus");
  if (isOpenNow(c, now)) el.innerHTML = `<span class="dot"></span><span>${tl("open")}, ${tl("closesAt")} <span class="ltr">${fmtTime(c.end)}</span></span>`;
  else {
    const n = nextOpen(c, now);
    const when = n ? (n.i === 0 ? tl("today").toLowerCase() : n.i === 1 ? tl("tomorrow").toLowerCase() : tl("days")[n.d.getDay()]) : "";
    el.innerHTML = `<span class="dot off"></span><span>${tl("closed")}${n ? `. ${tl("opens")} ${when} <span class="ltr">${fmtTime(c.start)}</span>` : ""}</span>`;
  }
}
function renderClinics() {
  const now = pkNow(); const dn = tl("days");
  const order = [1, 2, 3, 4, 5, 6, 0];
  $("#clinicList").innerHTML = clinics.map((c, ix) => {
    const q = c.mapQuery || (c.address ? [c.name, c.address, c.city].filter(Boolean).join(", ") : "");
    const rows = order.map(d => `<tr class="${d === now.getDay() ? "today" : ""}"><td>${dn[d]}${d === now.getDay() ? ` (${tl("today")})` : ""}</td><td class="${c.days.includes(d) ? "" : "closed"}">${c.days.includes(d) ? `<span class="ltr">${fmtTime(c.start)} – ${fmtTime(c.end)}</span>` : tl("closedDay")}</td></tr>`).join("");
    return `<div class="clinic"><div class="clinic-info">
      <h3>${esc(clinicName(c))}</h3>
      <p class="clinic-addr">${esc(c.address ? [c.address, c.city].filter(Boolean).join(", ") : tl("addrSoon"))}</p>
      ${c.example ? `<p class="ex">${tl("example")}</p>` : ""}
      <table class="week"><tbody>${rows}</tbody></table>
      <div class="clinic-btns">
        <a class="btn btn-main" href="#book" data-pick-clinic="${ix}">${tl("bookHere")}</a>
        ${q ? `<a class="btn btn-line" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">${tl("directions")}</a>` : ""}
      </div></div>
      <div class="clinic-map">${q ? `<iframe title="${esc(clinicName(c))} map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed"></iframe>`
        : `<div class="map-empty"><div>${svgPin}<p>${tl("mapSoon")}</p></div></div>`}</div></div>`;
  }).join("");
}
$("#clinicList").addEventListener("click", e => { const a = e.target.closest("[data-pick-clinic]"); if (a) { $("#fClinic").value = a.dataset.pickClinic; renderDays(); } });

/* ---------- booking ---------- */
const form = $("#bookForm");
let selDay = null, selSlot = null, taken = {};
function renderClinicSelect() {
  const v = $("#fClinic").value || "0";
  $("#fClinic").innerHTML = clinics.map((c, i) => `<option value="${i}">${esc(clinicName(c))}${c.city ? ", " + esc(c.city) : ""}</option>`).join("");
  $("#fClinic").value = v;
  $("#clinicField").hidden = clinics.length < 2;
}
const curClinic = () => clinics[+$("#fClinic").value || 0];
function bookableDays() {
  const c = curClinic(), now = pkNow(), out = [];
  for (let i = 0; out.length < 12 && i < 30; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (!c.days.includes(d.getDay())) continue;
    if (i === 0 && now.getHours() * 60 + now.getMinutes() > toMin(c.end) - 45) continue;
    out.push({ d, key: ymd(d), i });
  }
  return out;
}
function renderDays() {
  const list = bookableDays(); const ds = tl("dshort");
  if (!list.find(x => x.key === selDay)) { selDay = null; selSlot = null; }
  $("#days").innerHTML = list.map(x => `<button type="button" class="day" role="radio" aria-checked="${x.key === selDay}" data-day="${x.key}" aria-label="${esc(tl("days")[x.d.getDay()] + " " + x.d.getDate())}">
    <small>${x.i === 0 ? tl("today") : x.i === 1 ? tl("tomorrow") : ds[x.d.getDay()]}</small><b>${x.d.getDate()}</b><small>${x.d.toLocaleString(lang === "ur" ? "ur-PK" : "en-GB", { month: "short" })}</small></button>`).join("");
  renderSlots();
}
function renderSlots() {
  const box = $("#slots");
  if (!selDay) { box.innerHTML = `<p class="empty">${tl("pickDay")}</p>`; return; }
  const c = curClinic(), step = c.slotMinutes || 20, now = pkNow();
  const isToday = selDay === ymd(now); const nowM = now.getHours() * 60 + now.getMinutes();
  const tk = taken[$("#fClinic").value + "|" + selDay] || [];
  const out = [];
  for (let m = toMin(c.start); m + step <= toMin(c.end); m += step) {
    const hm = fromMin(m);
    const off = (isToday && m < nowM + 30) || tk.includes(hm);
    out.push(`<button type="button" class="slot ltr" role="radio" aria-checked="${hm === selSlot}" data-slot="${hm}" ${off ? "disabled" : ""}>${fmtTime(hm)}</button>`);
  }
  box.innerHTML = out.some(s => !s.includes("disabled")) ? out.join("") : `<p class="empty">${tl("noSlots")}</p>`;
}
async function loadTaken() {
  if (!API || !selDay) return;
  const k = $("#fClinic").value + "|" + selDay;
  try {
    const r = await fetch(`${API}?action=slots&date=${selDay}&clinic=${$("#fClinic").value}`);
    const j = await r.json(); taken[k] = Array.isArray(j.taken) ? j.taken : [];
    if (taken[k].includes(selSlot)) { selSlot = null; toast(tl("taken")); }
    renderSlots();
  } catch (_) { /* offline: keep all slots */ }
}
$("#days").addEventListener("click", e => {
  const b = e.target.closest("[data-day]"); if (!b) return;
  selDay = b.dataset.day; selSlot = null; clearErr("days");
  $$(".day").forEach(x => x.setAttribute("aria-checked", x === b)); renderSlots(); loadTaken();
});
$("#slots").addEventListener("click", e => {
  const b = e.target.closest("[data-slot]"); if (!b || b.disabled) return;
  selSlot = b.dataset.slot; clearErr("slots");
  $$(".slot").forEach(x => x.setAttribute("aria-checked", x === b));
});
// arrow keys inside radio groups
["#days", "#slots"].forEach(sel => $(sel).addEventListener("keydown", e => {
  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
  const items = $$("button:not([disabled])", e.currentTarget); const i = items.indexOf(document.activeElement); if (i < 0) return;
  let dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
  if (root.dir === "rtl" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) dir = -dir;
  const n = items[(i + dir + items.length) % items.length]; n.focus(); n.click(); e.preventDefault();
}));
$("#fClinic").addEventListener("change", () => { selDay = null; selSlot = null; renderDays(); });

function setErr(id, msg) {
  const inp = $("#" + id); const p = $("#" + id + "-err");
  if (p) p.textContent = msg;
  if (inp && inp.tagName !== "DIV") { inp.classList.add("invalid"); inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", id + "-err"); }
}
function clearErr(id) {
  const inp = $("#" + id); const p = $("#" + id + "-err");
  if (p) p.textContent = ""; if (inp) { inp.classList.remove("invalid"); inp.removeAttribute("aria-invalid"); }
}
["fName", "fPhone", "fAge"].forEach(id => $("#" + id).addEventListener("input", () => clearErr(id)));
const cleanPhone = v => v.replace(/[^\d+]/g, "");
function validate() {
  let ok = true; const errs = [];
  const name = $("#fName").value.trim(), phone = cleanPhone($("#fPhone").value), age = $("#fAge").value.trim();
  if (name.length < 2) { setErr("fName", tl("eName")); errs.push("fName"); }
  if (!/^(\+?92|0)?3\d{9}$/.test(phone) && !/^\+?\d{10,14}$/.test(phone)) { setErr("fPhone", tl("ePhone")); errs.push("fPhone"); }
  if (age && (+age < 0 || +age > 120)) { setErr("fAge", tl("eAge")); errs.push("fAge"); }
  if (!selDay) { setErr("days", tl("eDay")); errs.push("days"); }
  if (!selSlot) { setErr("slots", tl("eSlot")); errs.push("slots"); }
  const sum = $("#errSum");
  if (errs.length) {
    ok = false; sum.hidden = false; sum.textContent = tl("eSum"); sum.focus();
  } else sum.hidden = true;
  return ok;
}
let last = null;
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!validate()) return;
  const c = curClinic(); const ci = +$("#fClinic").value || 0;
  const [y, mo, d] = selDay.split("-").map(Number); const dt = new Date(y, mo - 1, d);
  const ref = "BZK-" + selDay.slice(5).replace("-", "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const b = {
    ref, name: $("#fName").value.trim(), phone: cleanPhone($("#fPhone").value), age: $("#fAge").value.trim(),
    visit: $("input[name=visit]:checked").value, clinic: ci, clinicName: c.name || "Main clinic", date: selDay, time: selSlot,
    reason: $("#fReason").value.trim(), scan: $("#fScan").checked, lang
  };
  const dayName = L.days[0][dt.getDay()];
  const msg = [
    "Assalam o Alaikum. Appointment request for Dr. Bakht Zar Khan",
    `Ref: ${ref}`, `Patient: ${b.name}${b.age ? ` (${b.age} yrs)` : ""}`, `Mobile: ${b.phone}`,
    `Visit: ${b.visit === "new" ? "First visit" : "Follow-up"}`, `Clinic: ${b.clinicName}`,
    `Day: ${dayName} ${dt.getDate()} ${dt.toLocaleString("en-GB", { month: "long" })}, ${fmtTimeEn(b.time)}`,
    b.reason ? `Problem: ${b.reason}` : "", b.scan ? "I have an MRI/CT scan to show." : ""
  ].filter(Boolean).join("\n");
  const url = waLink(msg);
  if (API) fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "book", ...b }), keepalive: true }).catch(() => {});
  if (waDigits) window.open(url, "_blank", "noopener");
  last = { ...b, dt, url };
  try { localStorage.setItem("lastBooking", JSON.stringify({ ref, date: b.date, time: b.time })); } catch (_) {}
  form.hidden = true; const dn = $("#done"); dn.hidden = false;
  $("#doneTxt").textContent = `${b.name}: ${tl("days")[dt.getDay()]} ${dt.getDate()} ${dt.toLocaleString(lang === "ur" ? "ur-PK" : "en-GB", { month: "long" })}, ${fmtTime(b.time)}. ${tl("ref")}: ${ref}`;
  const dw = $("#doneWa"), dp = $('#done [data-i18n="done.p"]');
  if (waDigits) {
    dw.href = url; dw.textContent = t(EN["done.wa"], UR["done.wa"]); dw.onclick = null;
    dp.textContent = t(EN["done.p"], UR["done.p"]);
  } else {
    // no clinic WhatsApp number yet: let the patient copy the request instead of opening an empty chat
    dw.removeAttribute("href"); dw.setAttribute("role", "button"); dw.tabIndex = 0;
    dw.textContent = t("Copy request", "درخواست کاپی کریں");
    dp.textContent = t("Online sending opens once the clinic's WhatsApp number is added. Copy your request to send it yourself.", "کلینک کا واٹس ایپ نمبر شامل ہونے پر آن لائن بھیجنا شروع ہوگا۔ اپنی درخواست کاپی کر کے خود بھیجیں۔");
    dw.onclick = e => {
      e.preventDefault();
      const done = () => toast(tl("copied"));
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(done, () => toast(msg));
      else toast(msg);
    };
  }
  dn.focus();
});
const fmtTimeEn = hm => { let [h, m] = hm.split(":").map(Number); const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return `${h}:${pad(m)} ${ap}`; };
$("#doneNew").addEventListener("click", () => {
  form.reset(); selDay = null; selSlot = null; renderDays(); $("#done").hidden = true; form.hidden = false; $("#fName").focus();
});
$("#doneIcs").addEventListener("click", () => {
  if (!last) return;
  const c = clinics[last.clinic]; const step = c.slotMinutes || 20;
  const [h, m] = last.time.split(":").map(Number);
  const startUtc = new Date(Date.UTC(last.dt.getFullYear(), last.dt.getMonth(), last.dt.getDate(), h - 5, m)); // PKT = UTC+5
  const endUtc = new Date(startUtc.getTime() + step * 60000);
  const f = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const loc = [c.name, c.address, c.city].filter(Boolean).join(", ");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BZK//Appointments//EN", "BEGIN:VEVENT", `UID:${last.ref}@bzk`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(startUtc)}`, `DTEND:${f(endUtc)}`, "SUMMARY:Appointment with Dr. Bakht Zar Khan (Neurosurgeon)",
    `DESCRIPTION:Ref ${last.ref}. Bring your MRI/CT films and reports.`, loc ? `LOCATION:${loc.replace(/[,;]/g, "\\$&")}` : "",
    "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", "DESCRIPTION:Appointment in 2 hours", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = `appointment-${last.date}.ics`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});

/* ---------- hero drawing: brain flowing into the spine ---------- */
function drawNeuro() {
  const s = $("#neuroSvg");
  const gyri = ["M108 150 C126 122 158 112 182 132", "M150 98 C170 118 196 112 206 86", "M222 74 C236 98 262 100 278 82", "M286 104 C302 126 330 126 344 112",
    "M96 196 C122 180 148 196 170 182", "M190 140 C212 128 236 150 262 140", "M282 150 C300 168 326 166 352 156", "M118 236 C146 222 168 240 196 230",
    "M300 210 C318 222 338 214 352 198", "M206 190 C226 178 250 196 272 186"];
  let spine = "", y = 342;
  for (let i = 0; i < 9; i++, y += 27) {
    const x = 226 + Math.sin(i / 2.6) * 10;
    spine += `<rect class="mid fillw" x="${x - 22}" y="${y}" width="40" height="20" rx="6" fill="none" stroke-width="1.6"/>
      <path class="soft" d="M${x + 18} ${y + 6} l22 4 l-2 7 l-20 -3" fill="none" stroke-width="1.4"/>`;
  }
  s.innerHTML = `
    <g fill="none" stroke-width="1"><circle class="soft" cx="222" cy="190" r="196"/><circle class="soft" cx="222" cy="190" r="236" stroke-dasharray="2 8"/></g>
    <path class="hard fillw" stroke-width="2.4" stroke-linejoin="round" d="M72 196 C56 118 122 50 216 48 C312 46 374 106 370 182 C368 222 350 246 322 254 C304 259 288 256 274 248 C262 262 246 268 232 268 C204 270 176 262 150 256 C110 248 80 232 72 196 Z"/>
    <path class="hard fillw" stroke-width="2" d="M272 250 C280 282 306 298 330 290 C352 283 358 260 344 250"/>
    <g class="soft" fill="none" stroke-width="1.2"><path d="M286 262 C302 270 322 270 338 264"/><path d="M292 276 C306 282 322 282 334 276"/></g>
    <path class="mid" fill="none" stroke-width="1.8" d="M146 186 C186 156 270 154 304 196"/>
    <path class="mid" fill="none" stroke-width="1.6" d="M168 196 C200 180 262 180 286 204"/>
    <g class="mid" fill="none" stroke-width="1.6" stroke-linecap="round">${gyri.map(d => `<path d="${d}"/>`).join("")}</g>
    <path class="hard" fill="none" stroke-width="2" d="M222 262 C226 290 228 316 226 342 M248 262 C250 290 250 316 246 342"/>
    ${spine}
    <path class="mid" fill="none" stroke-width="2" d="M238 270 C240 330 232 420 238 560"/>
    <path class="signal" fill="none" stroke-width="3" stroke-linecap="round" d="M300 132 C280 170 250 200 240 262 C240 330 232 420 238 560"/>
    <circle cx="300" cy="132" r="5" fill="#9be7c7"/><circle class="pulse" cx="300" cy="132" r="5"/>`;
}

/* ---------- theme, language, menu, misc ---------- */
const root = document.documentElement;
function applyTheme(th) {
  if (th) root.dataset.theme = th; else delete root.dataset.theme;
  const dark = th ? th === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.classList.toggle("is-dark", dark);
  $("#themeBtn").setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  $("#themeBtn2").textContent = dark ? t("Light mode", "لائٹ موڈ") : t("Dark mode", "ڈارک موڈ");
}
if (["light", "dark"].includes(QP.get("theme"))) localStorage.setItem("theme", QP.get("theme"));
applyTheme(localStorage.getItem("theme"));
{ const mq = matchMedia("(prefers-color-scheme: dark)"), on = () => applyTheme(localStorage.getItem("theme"));
  if (mq.addEventListener) mq.addEventListener("change", on); else if (mq.addListener) mq.addListener(on); }
$("#themeBtn2").addEventListener("click", () => $("#themeBtn").click());
$("#themeBtn").addEventListener("click", () => { const nx = root.classList.contains("is-dark") ? "light" : "dark"; localStorage.setItem("theme", nx); applyTheme(nx); });

function applyLang() {
  root.lang = lang; root.dir = lang === "ur" ? "rtl" : "ltr";
  $$("[data-i18n]").forEach(el => { const k = el.dataset.i18n; el.textContent = lang === "ur" && UR[k] ? UR[k] : EN[k]; });
  $$("[data-i18n-ph]").forEach(el => { const k = el.dataset.i18nPh; el.placeholder = lang === "ur" && UR[k] ? UR[k] : EN[k]; });
  const lb = $("#langBtn"); lb.textContent = lang === "ur" ? "English" : "اردو";
  lb.setAttribute("aria-label", lang === "ur" ? "Switch language to English" : "Switch language to Urdu");
  renderAll();
  applyTheme(localStorage.getItem("theme"));
}
$("#langBtn").addEventListener("click", () => { lang = lang === "ur" ? "en" : "ur"; localStorage.setItem("lang", lang); applyLang(); });

const menuBtn = $("#menuBtn"), nav = $("#nav");
const setMenu = open => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
const top = $("#top");
addEventListener("scroll", () => top.classList.toggle("scrolled", scrollY > 8), { passive: true });

// Call / WhatsApp buttons before the numbers are added: say so instead of failing silently
document.addEventListener("click", e => {
  const call = e.target.closest(".js-call"), wa = e.target.closest(".js-wa");
  if (call && !telHref) { e.preventDefault(); toast(t("The clinic phone number has not been added yet.", "کلینک کا فون نمبر ابھی شامل نہیں کیا گیا۔")); }
  if (wa && !waDigits) { e.preventDefault(); toast(t("The clinic WhatsApp number has not been added yet.", "کلینک کا واٹس ایپ نمبر ابھی شامل نہیں کیا گیا۔")); }
});

let toastT;
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 3200); }

// photo with monogram fallback
const img = $("#docPhoto");
img.addEventListener("error", () => { img.hidden = true; });
img.src = S.photo || "assets/doctor.jpg";
$("#yr").textContent = new Date().getFullYear();

// setup notice: lists what still needs filling in
const missing = [];
if (!S.phone) missing.push("phone number");
if (!waDigits) missing.push("WhatsApp number");
if (!clinics[0].address) missing.push("clinic address");
if (clinics.some(c => c.example)) missing.push("confirmed clinic timings");
if (!API) missing.push("bookings sheet link (for the staff dashboard)");
// only on the developer's own computer (or with ?setup), never on the live site
const isLocal = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || QP.has("setup");
const staffLink = $("#staffLink"); if (staffLink) staffLink.hidden = !API;
if (missing.length && isLocal) {
  const box = $("#setup"); box.hidden = false;
  box.innerHTML = `<b>Setup:</b> add ${esc(missing.join(", "))} in <code>js/config.js</code>. This notice disappears when they are filled in.`;
}

// structured data for Google
const ld = {
  "@context": "https://schema.org", "@type": "Physician", name: S.name, medicalSpecialty: "Neurosurgery",
  description: "Neurosurgeon for brain, spine and nerve conditions.",
  alumniOf: (S.training || []).map(x => ({ "@type": "EducationalOrganization", name: x.place })),
  telephone: S.phone || undefined,
  address: clinics[0].address ? { "@type": "PostalAddress", streetAddress: clinics[0].address, addressLocality: clinics[0].city, addressCountry: "PK" } : undefined,
  openingHoursSpecification: clinics.map(c => ({ "@type": "OpeningHoursSpecification", dayOfWeek: c.days.map(d => L.days[0][d]), opens: c.start, closes: c.end }))
};
const sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);

function renderAll() { renderStatic(); renderConds(); renderClinics(); renderStatus(); renderClinicSelect(); renderDays(); }
drawNeuro();
applyLang();
setInterval(renderStatus, 60000);

/* Journey: steps + a signal that travels with the scroll */
const JOURNEY = [
  ["Book", "Pick a time online or send a WhatsApp message. The clinic confirms your slot.", "بکنگ", "آن لائن وقت منتخب کریں یا واٹس ایپ کریں۔ کلینک آپ کا وقت کنفرم کرے گا۔"],
  ["Consultation", "Dr. Khan listens to your story, examines you and goes through your scans with you.", "معائنہ", "ڈاکٹر صاحب آپ کی بات سنتے ہیں، معائنہ کرتے ہیں اور آپ کے ساتھ اسکین دیکھتے ہیں۔"],
  ["Your plan", "Medicine, physiotherapy or surgery: you hear the options, the risks and the recovery time before you decide.", "علاج کا منصوبہ", "دوا، فزیوتھراپی یا آپریشن: فیصلے سے پہلے آپ کو تمام راستے، خطرات اور صحت یابی کا وقت بتایا جاتا ہے۔"],
  ["Treatment", "If you need an operation, every step is explained to you and your family, from admission to discharge.", "علاج", "اگر آپریشن کی ضرورت ہو تو داخلے سے چھٹی تک ہر قدم آپ اور آپ کے گھر والوں کو سمجھایا جاتا ہے۔"],
  ["Follow-up", "Check-ups continue until you are back to your normal life.", "دوبارہ معائنہ", "معمول کی زندگی میں واپسی تک باقاعدہ چیک اپ جاری رہتے ہیں۔"]
];
const renderJourney = () => {
  $("#jrSteps").innerHTML = JOURNEY.map((s, i) => `<li><span class="jr-num">${i + 1}</span><h3>${esc(t(s[0], s[2]))}</h3><p>${esc(t(s[1], s[3]))}</p></li>`).join("");
  journeyScroll();
};
function journeyScroll() {
  const j = $(".journey"); if (!j) return;
  const r = j.getBoundingClientRect(), vh = innerHeight;
  const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.25)));
  j.style.setProperty("--p", p.toFixed(3));
  const steps = $$("#jrSteps li");
  steps.forEach((li, i) => li.classList.toggle("on", p >= i / (steps.length - 1) - 0.02));
}
addEventListener("scroll", journeyScroll, { passive: true });
addEventListener("resize", journeyScroll);
addEventListener("load", () => setTimeout(journeyScroll, 60));
addEventListener("hashchange", () => setTimeout(journeyScroll, 60));
renderJourney();
$("#langBtn").addEventListener("click", renderJourney);

/* 3D tilt on cards, mouse only */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.addEventListener("pointermove", e => {
    const c = e.target.closest && e.target.closest(".cond, .ccard");
    $$(".tilt").forEach(x => { if (x !== c) { x.classList.toggle("tilt", false); x.style.setProperty("--rx", "0deg"); x.style.setProperty("--ry", "0deg"); } });
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.classList.add("tilt");
    c.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(2) + "deg");
    c.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(2) + "deg");
    c.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  }, { passive: true });
}
}
