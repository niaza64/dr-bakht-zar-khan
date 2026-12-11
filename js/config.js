/* =====================================================================
   SITE SETTINGS: edit this one file to update the whole website.
   Anything left empty ("") shows a "setup" notice at the top of the
   site until you fill it in, so nothing wrong goes live by accident.
   ===================================================================== */
window.SITE = {
  name: "Dr. Bakht Zar Khan",
  nameUr: "ڈاکٹر بخت زر خان",

  // Degrees shown under his name. Add only what he holds, e.g. "MBBS, FCPS (Neurosurgery)"
  degrees: "MBBS",

  // Current post, e.g. "Consultant Neurosurgeon, Lady Reading Hospital". Leave "" to hide.
  post: "",
  postUr: "",

  // PMDC registration number, shown in the footer. Leave "" to hide.
  pmdc: "",

  // Contact. Phone in international format, WhatsApp as digits only.
  phone: "",          // e.g. "+92 300 1234567"
  whatsapp: "",       // e.g. "923001234567"
  email: "",          // e.g. "clinic@example.com"

  // Link to the Google Sheet bookings script (see README, "Staff dashboard").
  // Leave "" and bookings still work through WhatsApp, but the dashboard can't count them.
  bookingsApi: "https://script.google.com/macros/s/AKfycbykyyzueqqapnPf9jGQgBHlvT1Je603ba2zRZiMKWn8GVL1oQuv-BYanZE4SF2iUAaI/exec",

  // Put his photo at assets/doctor.jpg (portrait, about 800x1000px).
  photo: "assets/doctor.jpg",

  // Clinics. days: 0=Sun 1=Mon ... 6=Sat. Times are 24-hour, Pakistan time.
  // "example: true" marks timings that have not been confirmed yet.
  clinics: [
    {
      name: "Rehman Medical Center",
      nameUr: "رحمان میڈیکل سینٹر",
      address: "Daggar, District Buner",
      city: "Khyber Pakhtunkhwa",
      mapQuery: "Rehman Medical Center, Daggar, Buner",   // what you would type in Google Maps to find it
      days: [1, 2, 3, 4, 5, 6],
      start: "17:00",
      end: "21:00",
      slotMinutes: 20,
      example: true
    }
  ],

  // Training timeline (confirm the years and add them).
  training: [
    { year: "", place: "Saidu Medical College, Swat", placeUr: "سیدو میڈیکل کالج، سوات", what: "MBBS", whatUr: "ایم بی بی ایس" },
    { year: "", place: "Aga Khan University Hospital, Karachi", placeUr: "آغا خان یونیورسٹی ہسپتال، کراچی", what: "House job", whatUr: "ہاؤس جاب" },
    { year: "", place: "Lady Reading Hospital, Peshawar", placeUr: "لیڈی ریڈنگ ہسپتال، پشاور", what: "Neurosurgery training", whatUr: "نیورو سرجری کی تربیت" }
  ],

  // Real patient reviews only (with their permission). The section stays hidden while empty.
  // { text: "...", name: "Patient initials", detail: "Lumbar disc surgery, 2025" }
  reviews: [],

  social: { facebook: "", instagram: "", youtube: "" }
};
