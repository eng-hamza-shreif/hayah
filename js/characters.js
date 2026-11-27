/* حياة — شخصيات اللاعبين ومسارات الحياة */
'use strict';

const HEROES = [
  {
    id: 'karim', name: 'كريم',
    personality: 'مغامر وبيحب يكلّم الناس',
    skill: 'charm', skillName: 'كاريزما', skillDesc: 'أي مكافأة تجيبها تزيد ٥ جنيه',
    colors: null, // بورتريه من art.js
    catchline: 'الناس بتحب تتعامل معاه، والفرص بتلاقيه.',
  },
  {
    id: 'laila', name: 'ليلى',
    personality: 'شاطرة وسريعة البديهة',
    skill: 'wits', skillName: 'ذكاء', skillDesc: 'غلطة القراءة تخسّرك نص الفلوس بس',
    colors: null,
    catchline: 'بتقرأ بين السطور، وقليل جداً ما بتغلط.',
  },
  {
    id: 'omar', name: 'عمر',
    personality: 'هادي وبيخطط لبكرة',
    skill: 'hustle', skillName: 'شقاوة', skillDesc: 'مباني مدينتك أرخص ١٠٪',
    colors: null,
    catchline: 'بيحوّش ويبني، وكل قرش محسوب.',
  },
];

const PATHS = [
  {
    id: 'guide', name: 'حياة المرشد السياحي 🧭',
    desc: 'تبدأ تحت الهرم، تتعلم من الميدان، وتوصل للطيارات والرحلات الكبيرة.',
    scenes: ['pyramids', 'khan', 'airport'],
  },
  {
    id: 'merchant', name: 'حياة التاجر 🏺',
    desc: 'تبدأ من محل في خان الخليلي، تعرف تبيع وتشتري، وتكبّر تجارتك للعالم.',
    scenes: ['khan', 'pyramids', 'airport'],
  },
];

function heroById(id) { return HEROES.find(h => h.id === id) || HEROES[0]; }
function pathById(id) { return PATHS.find(p => p.id === id) || PATHS[0]; }
