// ألوان وطوابع الأفكار: من هون بس. بتستعملها الرئيسية، و"أفكارك"، ولوحة التحكم.
// إذا ضفت لون أو طابع، ضيف مفتاحه كمان بـ server/worker.js (COLORS و VIBES)
window.LOOKS = {
  // الاسم [عربي، إنجليزي]، الخلفية، الكلام، اللون المميز، والكلام اللي عليه
  colors: {
    gold: { name: ['أسود وذهبي', 'Black and gold'], bg: '#14110B', fg: '#F5ECD9', ac: '#CFA84C', on: '#14110B' },
    mono: { name: ['أبيض وأسود', 'White and black'], bg: '#FFFFFF', fg: '#111111', ac: '#111111', on: '#FFFFFF' },
    green: { name: ['أخضر وكريمي', 'Green and cream'], bg: '#1E3A2F', fg: '#F4EFE3', ac: '#E7D9B4', on: '#1E3A2F' },
    rose: { name: ['زهري هادي', 'Soft pink'], bg: '#FBF1F0', fg: '#4A2A33', ac: '#C66A80', on: '#FFFFFF' },
    red: { name: ['أحمر وأبيض', 'Red and white'], bg: '#FFFFFF', fg: '#2A1210', ac: '#D2332B', on: '#FFFFFF' },
    violet: { name: ['بنفسجي وليلي', 'Violet and night'], bg: '#1B1630', fg: '#EFEAFB', ac: '#A78BFA', on: '#1B1630' },
    any: { name: ['اختاروا إنتو', 'You choose'] }
  },
  // الخط ووزنه، وتدوير الزوايا
  vibes: {
    luxe: { name: ['فخم', 'Elegant'], font: "'El Messiri'", weight: 600, round: '3px' },
    calm: { name: ['هادي', 'Calm'], font: 'Alexandria', weight: 300, round: '18px' },
    bold: { name: ['جريء', 'Bold'], font: 'Lalezar', weight: 400, round: '8px' },
    fun: { name: ['مرح', 'Playful'], font: "'Baloo Bhaijaan 2'", weight: 700, round: '22px' },
    plain: { name: ['بسيط', 'Simple'], font: 'Alexandria', weight: 500, round: '10px' }
  }
};
