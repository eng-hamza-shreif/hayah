/* ============================================================
   حياة — بيانات الموسم ١: القاهرة
   كل مشهد = خطوات. أنواع الخطوات:
   say      : شخصية بتتكلم (صوت en)        {t,who,en,ar?}
   narrator : سرد بالعربي                   {t,ar}
   choice   : اللاعب بيرد صوتياً (اختيار)   {t,prompt,options:[{en,go?,fx?}]}
   artifact : ورقة مكتوبة + سؤال قراءة      {t,kind,title,lines,q,options:[{ar,correct}],right:{...},wrong:{...}}
   arrange  : ترتيب كلمات إنجليزي           {t,prompt,words,answer,extra?,coins}
   typing   : كتابة بإيدك                   {t,prompt,accept:[...],coins}
   end      : نهاية المشهد                  {t,reward:{coins,rep,keepsake?}}
   ============================================================ */

const CHARACTERS = {
  salem:  { name: 'عم سالم سواق الجمل', emoji: '🐪' },
  emma:   { name: 'إيما السائحة', emoji: '👩‍🦰' },
  mark:   { name: 'مارك السائح', emoji: '🧔' },
  karima: { name: 'أم كريمة', emoji: '🧕' },
  officer:{ name: 'موظف الجوازات', emoji: '👮' },
};

const SEASON1 = {
  id: 'cairo', name: 'القاهرة', scenes: ['pyramids', 'khan', 'airport'],
};

const SCENES = {

  /* ---------- المشهد ١: الأهرامات ---------- */
  pyramids: {
    id: 'pyramids', emoji: '🐫', name: 'الأهرامات',
    introByPath: {
      guide: 'الصبح بدري. الشمس طالعة على الهرم، وإنت واقف تحت السلم. كل اللي حواليك بيتكلم إنجليزي… وإنت فاهمهم، بس الحكاية الحقيقية مكتوبة.',
      merchant: 'جيت الأهرامات بدري عشان تشوف البضاعة اللي بيعها الباعة للسياح بنفسك. الأسعار هنا كلها مكتوبة… واللي يقرأ صح بيكسب.',
    },
    desc: 'أول يوم ليك تحت الهرم. سواق جمل بيسألك: عايز إيه؟',
    next: 'khan',
    steps: [
      { t: 'narrator', ar: 'الصبح بدري. الشمس طالعة على الهرم، وإنت واقف تحت السلم. كل اللي حواليك بيتكلم إنجليزي… وإنت فاهمهم، بس الحكاية الحقيقية مكتوبة.' },
      { t: 'say', who: 'salem', en: 'Good morning, my friend! What do you want?' },
      { t: 'choice', prompt: 'رد على عم سالم:', options: [
        { en: 'I want a camel ride.' },
        { en: 'I want a photo.' },
        { en: 'Nothing, thanks.' },
      ]},
      { t: 'say', who: 'salem', en: 'Ha! Good choice. Here is my price list. Read it well, my friend.' },
      { t: 'artifact', kind: 'paper', title: '🐪 SALEM CAMELS — PRICE LIST', keyLine: 2,
        lines: ['Camel ride ........ 50 LE', 'Photo with camel .... 10 LE', 'Pyramids tour (1 hour)  100 LE', 'Cold water .......... 5 LE'],
        q: 'بكام جولة الأهرامات (tour) في القايمة؟',
        options: [ { ar: '50 جنيه' }, { ar: '100 جنيه', correct: true }, { ar: '10 جنيه' } ],
        right: { say: 'Yes! One hundred. You read well!', coins: 20 },
        wrong: { say: 'No no! Look again, my friend. The tour is one hundred.', coins: -10 } },
      { t: 'arrange', prompt: 'قوله إنك عايز الجولة — رتب الكلمات:', words: ['I','want','the','Pyramids','tour'], extra: ['photo','water'], answer: 'I want the Pyramids tour', coins: 30 },
      { t: 'say', who: 'salem', en: 'Smart! Your tour starts now. Hold on tight!' },
      { t: 'narrator', ar: 'لفيت الهرم على الجمل 🐪 وإنت نازل، سائحة قربت منك…' },
      { t: 'say', who: 'emma', en: 'Excuse me! Can you help me, please?' },
      { t: 'choice', prompt: 'إيما بتطلب مساعدتك:', options: [
        { en: 'Yes, I can help you.', go: 'help' },
        { en: 'Sorry, I am busy.', go: 'busy' },
      ]},
      // فرع: ساعدها
      { id: 'help', t: 'say', who: 'emma', en: 'Thank you! I cannot say it now… but read this.' },
      { id: 'help', t: 'artifact', kind: 'paper', title: '✉️ A NOTE', keyLine: 0,
        lines: ['Meet me near the Sphinx', 'at 5 o\'clock.', 'I have a job for you.', '— Emma'],
        q: 'إيما عايزاك تلاقيها فين؟',
        options: [ { ar: 'جنب أبو الهول', correct: true }, { ar: 'في الفندق' }, { ar: 'في المطار' } ],
        right: { say: 'See you at five!', coins: 30, keepsake: 'emma_note' },
        wrong: { say: '', coins: 0, wrongNote: 'روحت المكان الغلط… إيما استنت ومشيت. القراءة الصح كانت هتفتحلك شغل.' } },
      { id: 'help', t: 'narrator', ar: 'ورقة غامضة ووعد بشغل… ده أول سر تفتحه بقراءتك. 🔓' },
      // فرع: مشغول
      { id: 'busy', t: 'say', who: 'emma', en: 'Oh… okay. Have a nice day.' },
      { id: 'busy', t: 'narrator', ar: 'إيما مشيت. كان معاها ورقة مكتوبة… محدش هيعرف كان فيها إيه. (القارئ بس هو اللي بيلاقي الأسرار)' },
      { t: 'end', summary: 'خلصت أول يوم تحت الهرم: ركبت الجمل، قرأت قايمة الأسعار، وكتبت أول جملة.',
        reward: { coins: 40, rep: 1, keepsake: 'camel_ticket' } },
    ],
  },

  /* ---------- المشهد ٢: خان الخليلي ---------- */
  khan: {
    id: 'khan', emoji: '🏮', name: 'خان الخليلي',
    introByPath: {
      guide: 'خان الخليلي، نص النهار. أم كريمة صاحبتك رايحة تجيب شاي وسايبالك المحل: "لو حد سأل عن الأسعار، حسام بعتلك رسالة بيها… اقراها كويس!"',
      merchant: 'خان الخليلي، نص النهار. ده محلك النهاردة: أم كريمة رايحة تجيب شاي وسايباهولك: "لو حد سأل عن الأسعار، حسام بعتلك رسالة بيها… اقراها كويس!"',
    },
    desc: 'أم كريمة سايبالك المحل، وسائح بيسأل عن سعر الوشاح.',
    next: 'airport',
    steps: [
      { t: 'narrator', ar: 'خان الخليلي، نص النهار. أم كريمة رايحة تجيب شاي وسايبالك المحل: "لو حد سأل عن الأسعار، حسام بعتلك رسالة بيها… اقراها كويس!"' },
      { t: 'say', who: 'mark', en: 'Hello! How much is this scarf?' },
      { t: 'choice', prompt: 'رد على السائح:', options: [
        { en: 'One moment, please.' },
        { en: 'I will check the price.' },
      ]},
      { t: 'artifact', kind: 'phone', title: '📱 Hossam (SMS)', keyLine: 1,
        lines: ['Hi! New prices today:', 'Scarf .......... 120 LE', 'Wallet ......... 80 LE', 'Small statue ... 150 LE', 'Don\'t sell less! — Hossam'],
        q: 'بكام الوشاح (scarf) النهاردة؟',
        options: [ { ar: '80 جنيه' }, { ar: '150 جنيه' }, { ar: '120 جنيه', correct: true } ],
        right: { say: '', coins: 20 },
        wrong: { say: '', coins: -20, wrongNote: 'بعت بسعر أقل من المكتوب… حسام هيزعل! القراءة الصح كانت هتوفرلك ٢٠ جنيه.' } },
      { t: 'arrange', prompt: 'قوله السعر — رتب الكلمات:', words: ['The','scarf','is','120','pounds'], extra: ['80','shirt'], answer: 'The scarf is 120 pounds', coins: 30 },
      { t: 'say', who: 'mark', en: 'That is a good price! I will take two, please.' },
      { t: 'narrator', ar: 'بيعت وشاحين بسعر صح 💪. أم كريمة رجعت ومعاها جواب…' },
      { t: 'say', who: 'karima', en: 'Well done, ya ibnni! And look — a letter came for you.' },
      { t: 'artifact', kind: 'paper', title: '✉️ CAIRO TRAVEL', keyLine: 1,
        lines: ['Dear friend,', 'We need a guide for the', 'airport trip tomorrow.', 'Good pay. Be there at 8 AM.', '— Cairo Travel Agency'],
        q: 'الجواب بيعرض عليك إيه؟',
        options: [ { ar: 'شغل مرشد سياحي', correct: true }, { ar: 'وشاح جديد' }, { ar: 'تذكرة للأقصر' } ],
        right: { say: '', coins: 30, keepsake: 'travel_letter' },
        wrong: { say: '', coins: 0, wrongNote: 'الجواب كان عرض شغل… وكداب اللي قال القراءة مش شغل.' } },
      { t: 'end', summary: 'بعت بأذكى سعر في الخان، ووصلك عرض شغل من شركة سياحة!',
        reward: { coins: 50, rep: 1, keepsake: 'khan_keychain' } },
    ],
  },

  /* ---------- المشهد ٣: المطار ---------- */
  airport: {
    id: 'airport', emoji: '✈️', name: 'مطار القاهرة',
    introByPath: {
      guide: 'الساعة ٧ الصبح، مطار القاهرة. أول يوم ليك مرشد سياحي. إيما — اللي ساعدتها تحت الهرم — هي اللي جابتلك الشغل ده. كل حاجة حواليك مكتوبة… وغلطة واحدة تضيع الرحلة.',
      merchant: 'الساعة ٧ الصبح، مطار القاهرة. أول رحلة استيراد ليك: رايح الأقصر تقفل أكبر صفقة في حياتك. كل حاجة حواليك مكتوبة… وغلطة واحدة تضيع الرحلة.',
    },
    desc: 'أول يوم شغل: مرشد لرحلة الأقصر. تذكرتك مكتوبة… اقراها صح.',
    next: null,
    steps: [
      { t: 'narrator', ar: 'الساعة ٧ الصبح، مطار القاهرة. أول يوم ليك مرشد سياحي. إيما — اللي ساعدتها تحت الهرم — هي اللي جابتلك الشغل ده. كل حاجة حواليك مكتوبة… وغلطة واحدة تضيع الرحلة.' },
      { t: 'say', who: 'emma', en: 'You came! I knew you would. Here is your ticket. Read it carefully!' },
      { t: 'artifact', kind: 'ticket', title: '🎫 BOARDING PASS', keyLine: 2,
        lines: ['Cairo (CAI) → Luxor (LXR)', 'Flight: MS 60', 'Gate: B4', 'Boarding: 8:30 AM', 'Seat: 14C'],
        q: 'الطيارة طالعة من بوابة (gate) كام؟',
        options: [ { ar: 'B4', correct: true }, { ar: '14C' }, { ar: '8:30' } ],
        right: { say: 'Exactly. Gate B4. You are learning fast!', coins: 20 },
        wrong: { say: 'Careful! 14C is your seat, not the gate.', coins: -10, wrongNote: 'ركضت لبوابة غلط… 14C ده رقم الكرسي، والبوابة B4.' } },
      { t: 'say', who: 'officer', en: 'Good morning. Where are you flying today?' },
      { t: 'choice', prompt: 'رد على الموظف (اقرأ التذكرة!):', options: [
        { en: 'We are flying to Luxor.' },
        { en: 'We are flying to London.' },
        { en: 'We are flying to Aswan.' },
      ], mustRead: { answer: 0, wrongNote: 'ده مش اللي مكتوب في التذكرة! الرحلة للأقصر. -١٠ جنيه', coins: -10 } },
      { t: 'typing', prompt: 'اكتب رقم الرحلة زي ما هو مكتوب في التذكرة:', accept: ['ms60', 'ms 60', 'MS 60'], hint: 'MS 60', coins: 40 },
      { t: 'arrange', prompt: 'طمن إيما — رتب الكلمات:', words: ['We','are','flying','to','Luxor','today'], extra: ['London','yesterday'], answer: 'We are flying to Luxor today', coins: 30 },
      { t: 'say', who: 'officer', en: 'Everything is correct. Have a nice flight!' },
      { t: 'say', who: 'emma', en: 'You read everything perfectly. You are a real guide now!' },
      { t: 'end', summary: 'قرأت التذكرة صح، كتبت رقم الرحلة بإيدك، وطرت للأقصر. دي بداية حياة جديدة.',
        reward: { coins: 100, rep: 2, keepsake: 'guide_badge' } },
      { t: 'narrator', ar: '🌇 في الموسم الجاي: مدينة جديدة… ولغة جديدة. وحكايتك لسه في أولها.' },
    ],
  },
};

/* ---------- مباني المدينة ---------- */
const CITY_BUILDINGS = [
  { id: 'tea',    emoji: '⛺', name: 'خيمة الشاي',      sign: 'TEA TENT',      coins: 50,  needs: null },
  { id: 'bazaar', emoji: '🏪', name: 'بازار الهدايا',    sign: 'GIFT BAZAAR',   coins: 100, needs: null },
  { id: 'camels', emoji: '🐪', name: 'محطة الجمال',      sign: 'CAMEL STATION', coins: 150, needs: 'pyramids' },
  { id: 'office', emoji: '🧭', name: 'مكتب السياحة',     sign: 'TRAVEL OFFICE', coins: 250, needs: 'khan' },
  { id: 'hotel',  emoji: '🏨', name: 'فندق صغير',        sign: 'HOTEL CAIRO',   coins: 400, needs: 'airport' },
  { id: 'museum', emoji: '🏛️', name: 'متحف حكايتك',      sign: 'STORY MUSEUM',  coins: 600, needs: 'airport' },
];

/* ---------- التذكارات ---------- */
const KEEPSAKES = {
  camel_ticket:   { emoji: '🎟️', name: 'تذكرة الجمل',        story: 'أول قايمة أسعار قرأتها صح تحت الهرم.' },
  emma_note:      { emoji: '✉️', name: 'ورقة إيما',          story: 'أول سر فتحته بقراءتك — والسر ده جابلك شغل.' },
  khan_keychain:  { emoji: '🗝️', name: 'ميدالية الخان',       story: 'بعت بأذكى سعر في خان الخليلي.' },
  travel_letter:  { emoji: '📜', name: 'جواب شركة السياحة',    story: 'أول عرض شغل قرأته… وفهمته صح.' },
  guide_badge:    { emoji: '🎖️', name: 'بادج المرشد',         story: 'بقيت مرشد رسمي. القراءة وصلتك للطيارة.' },
};
