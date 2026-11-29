// ===========================================================================
// /department-info section registry.
//
// The public page (app/(portal)/department-info/page.js) and the dashboard
// editors (components/dashboard/department-info/*) both render from this one
// file, so a field can never exist in the editor without a place to land on
// the page (or vice versa). Each `key` here is a whitelisted field on the
// DepartmentInfo singleton — see server/controllers/departmentInfoController.js.
//
// `type` drives both renderings:
//   "text"      single-line input  → paragraph
//   "prose"     textarea           → multi-paragraph text
//   "list"      array of strings   → bullet list
//   "images"    array of image URLs → cover strip
//   "cards"     array of objects   → icon/photo card grid (schema below)
//   "faqs"      array of objects   → accordion
//   "gallery"   array of objects   → photo/video grid
//
// Editor-only keys (`help`, `full`, `placeholder`) are read by the dashboard
// editor and ignored by the page, so guidance can be written next to the field
// it explains instead of in a separate doc.
//   `help`        one-line plain-Bangla hint under the label
//   `full`        force the field onto its own full-width row
//   `placeholder` example value shown in an empty input
//
// Section-only keys:
//   `publicTitle` the heading the public page prints for that section
//   `eyebrow`     the small label above the public heading
// ===========================================================================

// The server truncates a field instead of rejecting it, so the editor must
// warn before that happens. These caps mirror the server's
// `SHORT_FIELDS` / `MAX_SHORT_LENGTH` / `MAX_TEXT_LENGTH` — keep both in sync.
export const MAX_TEXT_LENGTH = 6000;
export const MAX_SHORT_LENGTH = 200;

const SHORT_FIELD_NAMES = new Set([
  "collegeName",
  "collegeNameEn",
  "collegeAlias",
  "established",
  "departmentNameEn",
  "officeHours",
  "contactAddress",
  "departmentRoom",
  "departmentBuilding",
  "facultyNote",
  "noticeBoardTitle",
  "queryRecipient",
]);

// How many characters a single-line field accepts.
export const fieldMax = (field) =>
  SHORT_FIELD_NAMES.has(field?.name) ? MAX_SHORT_LENGTH : MAX_TEXT_LENGTH;


// Object-list column schemas. The editor builds one row per column and the page
// maps the stored row straight onto these names.
export const CARD_FIELDS = {
  program: [
    { name: "name", label: "প্রোগ্রামের নাম", wide: true },
    { name: "duration", label: "মেয়াদ" },
    { name: "seats", label: "আসন সংখ্যা" },
    { name: "description", label: "বিবরণ", multiline: true },
  ],
  syllabus: [
    { name: "title", label: "বর্ষ/শিরোনাম" },
    { name: "details", label: "বিষয়তালিকা", multiline: true },
  ],
  facility: [
    { name: "title", label: "সুবিধার নাম" },
    { name: "description", label: "বিবরণ", multiline: true },
    { name: "image", label: "ছবি", image: true, wide: true },
  ],
  activity: [
    { name: "title", label: "শিরোনাম" },
    { name: "description", label: "বিবরণ", multiline: true },
  ],
  message: [
    { name: "name", label: "নাম" },
    { name: "designation", label: "পদবি / বিবরণ" },
    { name: "message", label: "বার্তা / তথ্য", multiline: true, wide: true },
    { name: "avatar", label: "ছবি", image: true, wide: true },
  ],
  link: [
    { name: "name", label: "প্ল্যাটফর্ম / নাম" },
    { name: "designation", label: "বিবরণ" },
    { name: "value", label: "লিংক", link: true, wide: true },
  ],
  testimonial: [
    { name: "name", label: "নাম" },
    { name: "batch", label: "ব্যাচ / বর্ষ" },
    { name: "message", label: "মতামত", multiline: true, wide: true },
    { name: "avatar", label: "ছবি", image: true, wide: true },
  ],
  gallery: [
    {
      name: "type",
      label: "ধরন",
      select: [
        { value: "image", label: "ছবি" },
        { value: "video", label: "ভিডিও" },
      ],
    },
    {
      name: "url",
      label: "ছবি / ভিডিও লিংক",
      image: true,
      wide: true,
      // A photo row uploads an image; a video row needs a YouTube/Vimeo link
      // instead, so the column switches shape with the row's `type`.
      linkWhen: { field: "type", value: "video" },
    },
    { name: "caption", label: "ক্যাপশন" },
  ],
  faq: [
    { name: "group", label: "বিভাগ (গ্রুপ)" },
    { name: "question", label: "প্রশ্ন", wide: true },
    { name: "answer", label: "উত্তর", multiline: true, wide: true },
  ],
  stat: [
    { name: "label", label: "লেবেল" },
    { name: "value", label: "সংখ্যা", wide: true },
  ],
};

// The tabbed layout: one entry per top-level section of the page. `id` doubles
// as the scroll/`#hash` target and the DeepLink key. `blurb` is the editor's
// one-line explanation of what the section controls on the public page.
export const DEPT_SECTIONS = [
  {
    id: "overview",
    label: "পরিচিতি",
    publicTitle: "আমাদের পরিচয় ও পথচলা",
    eyebrow: "বিভাগ পরিচিতি",
    blurb: "পাতার উপরের অংশ — কলেজ ও বিভাগের পরিচয়, ইতিহাস ও প্রধানদের বাণী।",
    icon: "FaUniversity",
    groups: [
      {
        title: "কলেজ পরিচিতি",
        description:
          "এখানকার নাম ও পরিচিতি দিয়ে পাবলিক পাতার একেবারে উপরের হেডার তৈরি হয়।",
        fields: [
          {
            name: "collegeName",
            label: "কলেজের নাম",
            type: "text",
            help: "পাতার সবচেয়ে বড় শিরোনাম হিসেবে দেখা যাবে।",
            placeholder: "সখিপুর সরকারি কলেজ",
          },
          {
            name: "collegeNameEn",
            label: "কলেজের নাম (English)",
            type: "text",
            help: "ইংরেজি নাম — ব্রাউজার ট্যাবের শিরোনামেও ব্যবহৃত হয়।",
            placeholder: "Sakhipur Govt. College",
          },
          {
            name: "collegeAlias",
            label: "পরিচিত নাম",
            type: "text",
            help: "হেডারের উপরে ছোট করে দেখানো হয়।",
            placeholder: "সখিপুর সরকারি কলেজ",
          },
          {
            name: "established",
            label: "প্রতিষ্ঠাকাল",
            type: "text",
            help: "সাল লিখুন (যেমন ১৯৭২)।",
            placeholder: "১৯৭২",
          },
          {
            name: "collegeIntro",
            label: "সংক্ষিপ্ত পরিচিতি",
            type: "prose",
            rows: 3,
            full: true,
            help: "হেডারে ২–৩ লাইনের ভূমিকা। সংক্ষেপে লিখুন।",
          },
          {
            name: "collegeStory",
            label: "কলেজের ইতিহাস",
            type: "prose",
            rows: 5,
            full: true,
            help: "বিস্তারিত ইতিহাস। অনুচ্ছেদ আলাদা করতে ফাঁকা লাইন দিন।",
          },
          {
            name: "coverImages",
            label: "ক্যাম্পাসের ছবি",
            type: "images",
            full: true,
            help: "প্রথম ছবিটি হেডারের ব্যানার হয়। চওড়া (landscape) ছবি ভালো দেখায়।",
          },
        ],
      },
      {
        title: "বিভাগ পরিচিতি",
        description: "সমাজকর্ম বিভাগের নিজস্ব পরিচয় ও লক্ষ্য এখানে লিখুন।",
        fields: [
          {
            name: "departmentNameEn",
            label: "Department Name (English)",
            type: "text",
            help: "হেডারে বাংলা নামের নিচে দেখানো হয়।",
            placeholder: "Department of Social Work",
          },
          {
            name: "departmentTagline",
            label: "বিভাগের স্লোগান / শিরোনাম",
            type: "text",
            help: "এক লাইনের স্লোগান।",
          },
          {
            name: "departmentIntro",
            label: "বিভাগের পরিচিতি",
            type: "prose",
            rows: 4,
            full: true,
          },
          {
            name: "departmentHistory",
            label: "বিভাগের ইতিহাস ও প্রতিষ্ঠা",
            type: "prose",
            rows: 5,
            full: true,
          },
          { name: "vision", label: "ভিশন", type: "prose", rows: 3, full: true,
            help: "সবুজ কার্ডে আলাদা করে দেখানো হয়।" },
          { name: "mission", label: "মিশন", type: "prose", rows: 3, full: true },
        ],
      },
      {
        title: "প্রধানদের বাণী",
        description:
          "অধ্যক্ষ ও বিভাগীয় প্রধানের বাণী — নাম, পদবি, ছবি ও বার্তা।",
        fields: [
          {
            name: "principalMessage",
            label: "অধ্যক্ষের বাণী",
            type: "message",
            full: true,
          },
          {
            name: "headMessage",
            label: "বিভাগীয় প্রধানের বাণী",
            type: "message",
            full: true,
          },
        ],
      },
    ],
  },
  {
    id: "faculty",
    label: "শিক্ষকমণ্ডলী",
    publicTitle: "অভিজ্ঞ ও নিবেদিত শিক্ষক",
    eyebrow: "আমাদের শিক্ষকমণ্ডলী",
    blurb: "শিক্ষক সেকশনের ভূমিকা ও সাপোর্ট স্টাফ। শিক্ষকদের কার্ড আলাদা পাতায়।",
    icon: "FaChalkboardTeacher",
    groups: [
      {
        title: "শিক্ষক তালিকা",
        description:
          "শিক্ষকদের কার্ড এখানে লেখা হয় না — 「শিক্ষক পরিচিতি」 পাতায় যোগ করলে এই সেকশনে স্বয়ংক্রিয়ভাবে দেখা যাবে। এখানে শুধু সেকশনের ভূমিকা লিখুন।",
        fields: [
          {
            name: "facultyIntro",
            label: "শিক্ষক সেকশনের ভূমিকা",
            type: "prose",
            rows: 3,
            full: true,
          },
          {
            name: "facultyNote",
            label: "নোট / ঘোষণা",
            type: "text",
            full: true,
            help: "ভূমিকার নিচে ছোট নোট। খালি রাখলে দেখা যাবে না।",
          },
        ],
      },
      {
        title: "সহকারী ও সাপোর্ট স্টাফ",
        description: "শিক্ষক ছাড়া অন্য স্টাফদের তালিকা (ল্যাব সহকারী, অফিস স্টাফ ইত্যাদি)।",
        fields: [
          {
            name: "supportStaff",
            label: "সাপোর্ট স্টাফ তালিকা",
            type: "cards",
            card: "message",
            addLabel: "নতুন স্টাফ যোগ করুন",
          },
        ],
      },
    ],
  },
  {
    id: "academic",
    label: "একাডেমিক",
    publicTitle: "প্রোগ্রাম, ভর্তি ও পাঠ্যক্রম",
    eyebrow: "একাডেমিক তথ্য",
    blurb: "প্রোগ্রাম, আসনসংখ্যা, সিলেবাস, পরীক্ষা ও একাডেমিক ক্যালেন্ডার।",
    icon: "FaBookReader",
    groups: [
      {
        title: "অফারকৃত প্রোগ্রাম ও ভর্তি",
        description: "বিভাগের ডিগ্রি প্রোগ্রাম ও ভর্তির তথ্য।",
        fields: [
          { name: "academicIntro", label: "একাডেমিক সেকশনের ভূমিকা", type: "prose", rows: 3, full: true },
          {
            name: "programs",
            label: "প্রোগ্রাম তালিকা",
            type: "cards",
            card: "program",
            addLabel: "নতুন প্রোগ্রাম যোগ করুন",
          },
          { name: "admissionInfo", label: "ভর্তি তথ্য ও আসন সংখ্যা", type: "prose", rows: 4, full: true },
        ],
      },
      {
        title: "কোর্স কারিকুলাম ও সিলেবাস",
        description: "বর্ষভিত্তিক বিষয়তালিকা — প্রতি বর্ষ একটি কার্ড।",
        fields: [
          { name: "curriculum", label: "কারিকুলামের সারসংক্ষেপ", type: "prose", rows: 5, full: true },
          {
            name: "syllabus",
            label: "বর্ষভিত্তিক বিষয়তালিকা",
            type: "cards",
            card: "syllabus",
            addLabel: "নতুন বর্ষ যোগ করুন",
          },
        ],
      },
      {
        title: "পরীক্ষা ও ফলাফল",
        description: "পরীক্ষার নিয়ম ও একাডেমিক ক্যালেন্ডার।",
        fields: [
          { name: "academicCalendar", label: "একাডেমিক ক্যালেন্ডার ও পরীক্ষা নির্দেশিকা", type: "prose", rows: 4, full: true },
        ],
      },
    ],
  },
  {
    id: "facilities",
    label: "সুযোগ-সুবিধা",
    publicTitle: "পড়াশোনার অনুকূল পরিবেশ",
    eyebrow: "অবকাঠামো ও সুযোগ-সুবিধা",
    blurb: "ল্যাব, লাইব্রেরি, হলসহ অবকাঠামো এবং গবেষণা ও প্রকাশনা।",
    icon: "FaBuilding",
    groups: [
      {
        title: "অবকাঠামো",
        description: "সংক্ষিপ্ত তালিকা + বিস্তারিত কার্ড (ছবিসহ)।",
        fields: [
          {
            name: "facilitiesIntro",
            label: "সুযোগ-সুবিধার ভূমিকা",
            type: "prose",
            rows: 3,
            full: true,
          },
          {
            name: "facilities",
            label: "সুযোগ-সুবিধার তালিকা (সংক্ষিপ্ত)",
            type: "list",
            full: true,
            help: "প্রতি লাইনে একটি সুবিধা লিখুন — টিক-চিহ্নসহ তালিকা হিসেবে দেখা যাবে।",
          },
          {
            name: "facilityCards",
            label: "সুবিধার বিস্তারিত কার্ড",
            type: "cards",
            card: "facility",
            addLabel: "নতুন সুবিধা কার্ড যোগ করুন",
          },
        ],
      },
      {
        title: "গবেষণা ও প্রকাশনা",
        description: "শিক্ষক ও শিক্ষার্থীদের গবেষণা কার্যক্রম ও প্রকাশনা।",
        fields: [
          {
            name: "researchPublications",
            label: "গবেষণা ও প্রকাশনা",
            type: "prose",
            rows: 5,
            full: true,
          },
        ],
      },
    ],
  },
  {
    id: "activities",
    label: "কার্যক্রম",
    publicTitle: "ক্লাব, আয়োজন ও সাফল্য",
    eyebrow: "বাস্তব কার্যক্রম",
    blurb: "ক্লাব, বার্ষিক ইভেন্ট, সাফল্য, মাঠকর্ম ও কর্মসংস্থান।",
    icon: "FaUsers",
    groups: [
      {
        title: "বিভাগীয় ক্লাব ও সংস্থা",
        description: "শিক্ষার্থীদের ক্লাব ও সংগঠনের তালিকা।",
        fields: [
          {
            name: "clubs",
            label: "ক্লাব তালিকা",
            type: "cards",
            card: "activity",
            addLabel: "নতুন ক্লাব যোগ করুন",
          },
        ],
      },
      {
        title: "বার্ষিক ইভেন্ট ও অনুষ্ঠান",
        description: "প্রতি বছরের নিয়মিত আয়োজন।",
        fields: [
          {
            name: "annualEvents",
            label: "ইভেন্ট তালিকা",
            type: "cards",
            card: "activity",
            addLabel: "নতুন ইভেন্ট যোগ করুন",
          },
        ],
      },
      {
        title: "সাফল্য, মাঠকর্ম ও ভবিষ্যৎ",
        description: "অর্জন, মাঠকর্ম প্রশিক্ষণ ও কর্মসংস্থানের সম্ভাবনা।",
        fields: [
          {
            name: "achievements",
            label: "সাফল্য ও অ্যাওয়ার্ড",
            type: "cards",
            card: "activity",
            addLabel: "নতুন সাফল্য যোগ করুন",
          },
          {
            name: "practicalTraining",
            label: "মাঠকর্ম ও ইন্টার্নশিপ",
            type: "prose",
            rows: 4,
            full: true,
          },
          {
            name: "careerOutcomes",
            label: "কর্মসংস্থানের সম্ভাবনা",
            type: "prose",
            rows: 4,
            full: true,
          },
        ],
      },
    ],
  },
  {
    id: "gallery",
    label: "গ্যালারি ও মতামত",
    publicTitle: "গ্যালারি ও শিক্ষার্থীদের কথা",
    eyebrow: "ছবিতে বিভাগ",
    blurb: "ছবি-ভিডিও গ্যালারি, শিক্ষার্থীদের মতামত ও পরিসংখ্যান কাউন্টার।",
    icon: "FaImages",
    groups: [
      {
        title: "ফটো ও ভিডিও গ্যালারি",
        description:
          "প্রথম আইটেমটি বড় করে দেখানো হয়। ছবি আপলোড করুন; ভিডিওর জন্য লিংক দিন ও ধরন 「ভিডিও」 নির্বাচন করুন।",
        fields: [
          {
            name: "gallery",
            label: "গ্যালারি আইটেম",
            type: "gallery",
            card: "gallery",
            addLabel: "নতুন ছবি যোগ করুন",
          },
        ],
      },
      {
        title: "শিক্ষার্থীদের মতামত",
        description: "প্রাক্তন ও বর্তমান শিক্ষার্থীদের মতামত।",
        fields: [
          {
            name: "testimonials",
            label: "মতামত তালিকা",
            type: "cards",
            card: "testimonial",
            addLabel: "নতুন মতামত যোগ করুন",
          },
        ],
      },
      {
        title: "পরিসংখ্যান কাউন্টার",
        description:
          "মোট শিক্ষার্থী সংখ্যা সাইট থেকে স্বয়ংক্রিয়ভাবে যোগ হয় — সেটি এখানে লিখতে হবে না। শুধু বাকি সংখ্যাগুলো লিখুন (যেমন: ১২০+)।",
        fields: [
          {
            name: "stats",
            label: "কাউন্টার তালিকা",
            type: "cards",
            card: "stat",
            addLabel: "নতুন কাউন্টার যোগ করুন",
          },
        ],
      },
    ],
  },
  {
    id: "contact",
    label: "নোটিশ ও যোগাযোগ",
    publicTitle: "সাম্প্রতিক খবর ও যোগাযোগের তথ্য",
    eyebrow: "নোটিশ ও যোগাযোগ",
    blurb: "লাইভ নোটিশ বোর্ড, ঠিকানা, ম্যাপ ও সোশ্যাল লিংক।",
    icon: "FaEnvelopeOpenText",
    groups: [
      {
        title: "নোটিশ বোর্ড",
        description:
          "নোটিশের তালিকা সাইটের সাম্প্রতিক নোটিশ থেকে স্বয়ংক্রিয়ভাবে আসে — এখানে শুধু শিরোনাম ও নোট লিখুন।",
        fields: [
          {
            name: "noticeBoardTitle",
            label: "নোটিশ বোর্ডের শিরোনাম",
            type: "text",
            placeholder: "সাম্প্রতিক নোটিশ",
          },
          {
            name: "noticeBoardNote",
            label: "নোটিশ বোর্ডের নোট",
            type: "text",
            full: true,
          },
        ],
      },
      {
        title: "যোগাযোগের তথ্য",
        description: "বিভাগে যোগাযোগের সব উপায়।",
        fields: [
          {
            name: "departmentBuilding",
            label: "বিভাগীয় ভবন",
            type: "text",
            placeholder: "সমাজকর্ম ভবন",
          },
          { name: "departmentRoom", label: "কক্ষ নম্বর", type: "text", placeholder: "১০৪" },
          {
            name: "officeHours",
            label: "অফিস সময়",
            type: "text",
            placeholder: "রবি–বৃহস্পতি, সকাল ৯টা–বিকাল ৪টা",
          },
          {
            name: "contactAddress",
            label: "ঠিকানা",
            type: "text",
            full: true,
            placeholder: "সখিপুর, টাঙ্গাইল",
          },
          {
            name: "mapEmbedUrl",
            label: "গুগল ম্যাপ এমবেড লিংক",
            type: "text",
            full: true,
            placeholder: "https://www.google.com/maps/embed?pb=...",
            help: "গুগল ম্যাপে 「Share → Embed a map」 থেকে iframe-এর src লিংকটি দিন। শুধু google.com/maps/embed লিংক গ্রহণ করা হয়।",
          },
        ],
      },
      {
        title: "সোশ্যাল মিডিয়া",
        description: "সোশ্যাল পেজের লিংক।",
        fields: [
          {
            name: "socialLinks",
            label: "সোশ্যাল মিডিয়া লিংক",
            type: "cards",
            card: "link",
            addLabel: "নতুন লিংক যোগ করুন",
          },
        ],
      },
    ],
  },
  {
    id: "faq",
    label: "প্রশ্নোত্তর",
    publicTitle: "প্রশ্নোত্তর ও সরাসরি জিজ্ঞাসা",
    eyebrow: "সাধারণ জিজ্ঞাসা",
    blurb: "সাধারণ প্রশ্নোত্তর এবং সরাসরি যোগাযোগ / ইনকোয়ারি ফর্ম।",
    icon: "FaQuestionCircle",
    groups: [
      {
        title: "সাধারণ প্রশ্ন (FAQ)",
        description:
          "নিচের ইনকোয়ারি ফর্মটি দর্শকের কাছ থেকে প্রশ্ন নেয়; ফর্মের প্রশ্ন ও উত্তর এখানে লিখুন।",
        fields: [
          {
            name: "faqs",
            label: "প্রশ্ন ও উত্তর",
            type: "faqs",
            card: "faq",
            addLabel: "নতুন প্রশ্ন যোগ করুন",
          },
        ],
      },
      {
        title: "সরাসরি যোগাযোগ / ইনকোয়ারি ফর্ম",
        description: "ফর্মে পাঠানো প্রশ্ন কোন ইমেইলে যাবে।",
        fields: [
          {
            name: "queryFormNote",
            label: "ফর্মের উপরের নির্দেশনা",
            type: "prose",
            rows: 2,
            full: true,
          },
          {
            name: "queryRecipient",
            label: "বার্তা যাবে যে ইমেইলে",
            type: "text",
            placeholder: "socialwork@sakhipurcollege.edu.bd",
            help: "ফর্ম পূরণ করে পাঠাতে চাইলে এই ঠিকানায় ইমেইল খুলবে।",
          },
        ],
      },
    ],
  },
];

// Every top-level field name the editor/page knows about, in section order.
export const DEPT_FIELD_NAMES = DEPT_SECTIONS.flatMap((section) =>
  section.groups.flatMap((group) => group.fields.map((field) => field.name))
);

// ---------------------------------------------------------------------------
// Helpers shared by the section rail and the per-section pages.
//
// Both count "how much of this section is filled" the same way, so the number
// on the rail always matches the number inside the section.
// ---------------------------------------------------------------------------

// The field kinds whose value is a list.
export const isListField = (field) =>
  field.type === "images" ||
  field.type === "list" ||
  field.type === "cards" ||
  field.type === "faqs" ||
  field.type === "gallery";

// The value a brand-new (empty) field starts with.
export const fieldEmptyValue = (field) => {
  if (isListField(field)) return [];
  if (field.type === "message") {
    return { name: "", designation: "", message: "", avatar: "" };
  }
  return "";
};

// Coerce whatever the API returned into the shape the editor works with.
export const normalizeFieldValue = (field, raw) => {
  if (isListField(field)) return Array.isArray(raw) ? raw : [];
  if (field.type === "message") {
    return {
      name: raw?.name ?? "",
      designation: raw?.designation ?? "",
      message: raw?.message ?? "",
      avatar: raw?.avatar ?? "",
    };
  }
  return raw ?? "";
};

// How many values a field actually holds — drives the "N items" chip on a
// field label and the per-section filled/total tally.
export const countFieldValue = (field, value) => {
  if (isListField(field)) {
    if (!Array.isArray(value)) return 0;
    return value.filter((row) =>
      typeof row === "string"
        ? row.trim()
        : Object.values(row || {}).some((v) => String(v ?? "").trim())
    ).length;
  }
  if (field.type === "message") {
    return Object.values(value || {}).some((v) => String(v ?? "").trim()) ? 1 : 0;
  }
  return String(value ?? "").trim() ? 1 : 0;
};

// Every field of one section, flattened out of its groups.
export const sectionFields = (section) =>
  (section?.groups ?? []).flatMap((group) => group.fields);

// Filled/total for one section, given a flat `{ fieldName: value }` map.
export const sectionStats = (section, values) => {
  let filled = 0;
  let total = 0;
  for (const field of sectionFields(section)) {
    total += 1;
    if (countFieldValue(field, values?.[field.name]) > 0) filled += 1;
  }
  return { filled, total };
};

// The state a section is in, used for the status chips.
export const sectionState = (stat) => {
  if (!stat || stat.total === 0) return "empty";
  if (stat.filled === 0) return "empty";
  if (stat.filled === stat.total) return "complete";
  return "partial";
};

export const SECTION_STATE_LABELS = {
  complete: "সম্পূর্ণ",
  partial: "আংশিক",
  empty: "খালি",
};

