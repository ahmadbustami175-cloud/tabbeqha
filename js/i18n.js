// كل نصوص الموقع بالعربي والإنجليزي. التعديلات من الموقع بتنحفظ بقاعدة البيانات وبتغطّي على هاي القيم.
const STRINGS = {
  brand: ['طبّقها', 'Tabbeqha'], title: ['طبّقها | مواقع وتطبيقات ويب', 'Tabbeqha | Websites and web apps'],
  'w.title': ['شغلك يستاهل تطبيق.', 'Your business deserves an app.'], 'w.sub': ['احكيلنا فكرتك، ومنعملها موقع أو تطبيق ويب.', 'Tell us your idea and we turn it into a website or web app.'],
  'w.salon': ['صالونك', 'Your salon'], 'w.book': ['احجز موعدك', 'Book your visit'], 'w.cut': ['قص شعر', 'Haircut'], 'w.dye': ['صبغة', 'Coloring'], 'w.style': ['تسريحة', 'Styling'],
  'w.more': ['ومش بس صالونات.', 'Not just salons.'], 'w.ours': ['من تصميمنا.', 'Our design.'],
  'w.how': ['من الفكرة للتسليم.', 'From idea to delivery.'], 'w.turn': ['دورك الآن.', 'Your turn now.'], 'w.send': ['ابعتلنا فكرتك، ولو بسطرين.', 'Send us your idea, even two lines.'],
  signin: ['ادخل بحساب Google', 'Sign in with Google'], skip: ['شوف كيف بيطلع تطبيقك', 'See how your app could look'], signout: ['تسجيل خروج', 'Sign out'],
  'mode.name': ['الوضع الغامق', 'Dark mode'],
  'tab.idea': ['جرّب', 'Try it'], 'tab.work': ['شغلنا', 'Our work'], 'tab.how': ['كيف منشتغل', 'Process'], 'tab.send': ['ابعت فكرتك', 'Send idea'],
  'idea.title': ['شو شغلك؟', 'What do you do?'], 'idea.sub': ['اختار، وشوف كيف ممكن تطلع شاشتك.', 'Pick one and see how your screen could look.'],
  'k.shop': ['محل', 'Shop'], 'k.salon': ['صالون', 'Salon'], 'k.food': ['مطعم', 'Restaurant'], 'k.other': ['شيء آخر', 'Other'],
  'other.q': ['شو هو؟', 'What is it?'], 'other.ph': ['مثلاً: عيادة، نادي، مكتب عقاري', 'e.g. clinic, gym, real estate office'], 'other.msg': ['بدي موقع أو تطبيق لـ ', 'I want a website or app for '],
  'hk.title': ['Hallakak', 'Hallakak'], 'hk.desc': ['نموذج من تصميمنا لمحل حلاقة: الزبون بيختار حلاقه ووقته، وصاحب المحل بيشوف الحجز فوراً.', 'A sample we designed for a barbershop: customers pick their barber and time, and the owner sees the booking right away.'],
  'hk.try': ['افتحه وجرّب', 'Open and try it'], 'hk.foot': ['جرّب Hallakak', 'Try Hallakak'],
  'hk.alt1': ['موقع Hallakak على الكمبيوتر', 'The Hallakak site on a computer'], 'hk.alt2': ['شاشة الزبون في Hallakak على الموبايل', 'The customer screen in Hallakak on a phone'], 'hk.alt3': ['شاشة صاحب المحل في Hallakak على الموبايل', 'The shop owner screen in Hallakak on a phone'], 'p.try': ['جرّب', 'Try'],
  'install': ['تثبيت', 'Install'], 'install.title': ['ثبّت طبّقها على موبايلك', 'Install Tabbeqha on your phone'],
  'install.s1': ['اكبس زر المشاركة بالمتصفح.', 'Tap the Share button in your browser.'], 'install.s2': ['اختار "إضافة إلى الشاشة الرئيسية".', 'Choose "Add to Home Screen".'],
  'install.s3': ['اكبس "إضافة".', 'Tap "Add".'], 'install.ok': ['تمام', 'Got it'],
  'ft.title': ['جاهز تبدأ؟', 'Ready to begin?'], 'ft.made': ['معمول بحب ❤', 'Made with love ❤'], 'ft.up': ['ارجع لفوق', 'Back to top'],
  'how.title': ['كيف منشتغل', 'How we work'],
  'st1.t': ['بتبعت فكرتك', 'Send your idea'], 'st1.d': ['من الفورم، ولو بسطرين.', 'Use the form, even two lines.'],
  'st2.t': ['منتفق', 'We agree'], 'st2.d': ['على السعر والمدة قبل أي شغل.', 'On price and timing before any work.'],
  'st3.t': ['بتشوف نموذج', 'You see a sample'], 'st3.d': ['شاشة وحدة، ببلاش.', 'One screen, free.'],
  'st4.t': ['منبدأ', 'We start'], 'st4.d': ['بتدفع عربون 30%.', 'You pay a 30% deposit.'],
  'st5.t': ['بتشوف وبتستلم', 'Review and receive'], 'st5.d': ['منورجيك الموقع شغّال، منعدّل جولتين، وبعد الدفعة الأخيرة منسلّمك ياه.', 'We show you the site working, do two rounds of changes, and hand it over after the final payment.'],
  'f.title': ['شو فكرتك؟', 'What is your idea?'], 'f.name': ['اسمك', 'Your name'], 'f.contact': ['رقم واتساب أو إيميل', 'WhatsApp number or email'], 'f.msg': ['فكرتك', 'Your idea'], 'f.go': ['ابعت الفكرة', 'Send'], 'f.note': ['منرد عليك بالسعر والمدة، وبدون أي التزام.', 'We reply with price and timing, with no commitment.'],
  'f.off': ['الإرسال لسا مش مربوط، فالفكرة ما انبعتت.', 'Sending is not set up, so your idea was not sent.'], 'f.sending': ['عم نبعت...', 'Sending...'],
  'f.ok': ['وصلتنا فكرتك، منرجعلك قريب.', 'We got your idea and will get back to you soon.'], 'f.done': ['وصلتنا فكرتك', 'We got your idea'], 'f.retry': ['ما وصلت، جرّب كمان مرة', 'Not delivered, try again'], 'f.fail': ['ما وصلت، جرّب كمان مرة.', 'Not delivered, please try again.'],
  'a.off': ['تسجيل الدخول لسا مش مربوط. قريباً.', 'Sign-in is not set up yet.'], 'a.load': ['ما قدرنا نحمّل تسجيل الدخول. حدّث الصفحة وجرّب كمان.', 'Sign-in could not load. Refresh and try again.'],
  'a.wait': ['لحظة، عم يتحمّل...', 'One moment, loading...'], 'a.blocked': ['المتصفح منع النافذة. اسمح بالنوافذ المنبثقة وجرّب كمان.', 'The browser blocked the window. Allow pop-ups and try again.'], 'a.fail': ['ما زبط الدخول. جرّب كمان مرة.', 'Sign-in failed. Please try again.'],
  's.shop': ['محلك', 'Your shop'], 's.new': ['وصل جديد', 'New arrivals'], 's.browse': ['شوف البضاعة واطلب', 'Browse and order'], 's.shirt': ['قميص', 'Shirt'], 's.shoe': ['حذاء', 'Shoes'], 's.bag': ['شنطة', 'Bag'], 's.wa': ['اطلب على واتساب', 'Order on WhatsApp'],
  's.pick': ['اختار الوقت المناسب', 'Pick a good time'], 's.confirm': ['ثبّت الحجز', 'Confirm booking'],
  's.other': ['فكرتك', 'Your idea'], 's.fit': ['على مقاس شغلك', 'Fitted to your work'], 's.screens': ['الشاشات حسب اللي بتحتاجه', 'Screens based on what you need'], 's.services': ['خدماتك', 'Your services'], 's.sorted': ['مرتّبة', 'Organized'], 's.orders': ['طلبات الزباين', 'Customer orders'], 's.onep': ['بمكان واحد', 'In one place'], 's.contact': ['تواصل معنا', 'Contact us'],
  's.food': ['مطعمك', 'Your restaurant'], 's.menu': ['منيو اليوم', 'Today\u2019s menu'], 's.prices': ['أسعار محدّثة', 'Up-to-date prices'], 's.dish': ['طبق اليوم', 'Dish of the day'], 's.grill': ['مشاوي', 'Grills'], 's.sweet': ['حلو البيت', 'House dessert'], 's.avail': ['متوفر', 'Available'], 's.out': ['خلص', 'Sold out'], 's.send': ['ابعت الطلب', 'Send order'],
  'col.cap': ['طاقية', 'Cap'], 'col.total': ['المجموع', 'Total'],
                      'tr.msg.shop': ['بدي موقع أو تطبيق لمحلي.', 'I want a website or app for my shop.'],
  'tr.msg.salon': ['بدي موقع أو تطبيق لصالوني.', 'I want a website or app for my salon.'],
  'tr.msg.food': ['بدي موقع أو تطبيق لمطعمي.', 'I want a website or app for my restaurant.'],
                                                                                                                                                'tab.price': ['كم بيكلف؟', 'Pricing'],
  'calc.need': ['شو بدك؟', 'What do you need?'],
  'calc.w.page': ['صفحة تعريف', 'Intro page'],
  'calc.w.catalog': ['كتالوج أو منيو', 'Catalog or menu'],
  'calc.w.booking': ['حجز مواعيد', 'Booking'],
  'calc.w.accounts': ['تطبيق بحسابات', 'App with accounts'],
  'calc.w.other': ['شيء آخر', 'Something else'],
  'calc.from': ['بيبدأ من {p}', 'Starting at {p}'],
  'calc.dep': ['بتبدأ بـ {p} بس، والباقي بعد ما تشوفه شغّال', 'Start with just {p}, and pay the rest once you see it working'],
  'calc.p1': ['تصميم خاص فيك، مش قالب جاهز', 'Designed for you, not a ready template'],
  'calc.l.page': ['بتفتح مرتبة على الموبايل والكمبيوتر', 'Looks tidy on phones and computers'],
  'calc.l.catalog': ['كل منتج بصورته وسعره', 'Every product with its photo and price'],
  'calc.l.booking': ['إشعار بكل حجز جديد', 'A notification for every new booking'],
  'calc.l.accounts': ['كل زبون إله حسابه الخاص', 'Every customer gets their own account'],
  'calc.p3': ['شاشة مجانية بتشوفها قبل ما تدفع', 'See a free screen before you pay'],
  'calc.less': ['ميزانيتك أقل؟ احكيلنا كم معك', 'Smaller budget? Tell us what you have'],
  'calc.note': ['سعر تقريبي، والنهائي بعد ما نفهم فكرتك', 'An estimate. The final price comes after we understand your idea'],
  'calc.talk': ['احكيلنا فكرتك ومنعطيك سعر', 'Tell us your idea and we will give you a price'],
  'calc.budget': ['كم ميزانيتك؟ (اختياري)', 'What is your budget? (optional)'],
  'd.theirs': ['هاي شاشة زبونك', 'This is your customer’s screen'],
  'd.mine': ['وهاي شاشتك إنت، صاحب الشغل', 'And this is yours, the owner'],
  'd.want': ['بدك زيه لشغلك؟', 'Want one like it for your business?'],
  'd.service': ['اختار الخدمة', 'Pick a service'],
  'd.eat': ['شو بتحب تاكل؟', 'What would you like?'],
  'd.yourwork': ['شغلك', 'Your business'],
  'd.anyservice': ['أي خدمة بتقدمها', 'Whatever you offer'],
  'd.orders': ['الطلبات', 'Orders'],
  'd.bookings': ['الحجوزات', 'Bookings'],
  'd.kitchen': ['طلبات المطبخ', 'Kitchen orders'],
  'd.order': ['ثبّت الطلب', 'Place order'],
  'd.gotorder': ['وصلك طلب جديد', 'You have a new order'],
  'd.gotbook': ['وصلك حجز جديد', 'You have a new booking'],
  'd.size': ['المقاس', 'Size'],
  'd.way': ['كيف بدك تاخذه؟', 'How do you want it?'],
  'd.pickup': ['استلام', 'Pickup'],
  'd.delivery': ['توصيل', 'Delivery'],
  'd.day': ['أي يوم؟', 'Which day?'],
  'd.today': ['اليوم', 'Today'],
  'd.tomorrow': ['بكرا', 'Tomorrow'],
  'd.after': ['بعد بكرا', 'In 2 days'],
  'd.time': ['الوقت', 'Time'],
  'd.portion': ['الحجم', 'Portion'],
  'd.regular': ['عادي', 'Regular'],
  'd.large': ['كبير', 'Large'],
  'd.where': ['وين؟', 'Where?'],
  'd.ours': ['بمكاننا', 'Our place'],
  'd.yours': ['بمكانك', 'Your place'],
  'd.t0': ['اليوم 2:00', 'Today 2:00'],
  'd.t1': ['اليوم 5:00', 'Today 5:00'],
  'd.t2': ['بكرا 10:00', 'Tomorrow 10:00'],
  'd.t3': ['بكرا 4:00', 'Tomorrow 4:00'],
  'd.x.way': ['استلام أو توصيل', 'pickup or delivery'],
  'd.x.size': ['المقاس', 'a size'],
  'd.x.day': ['اليوم', 'a day'],
  'd.x.time': ['الوقت', 'a time'],
  'd.x.portion': ['الحجم', 'a portion'],
  'd.x.where': ['المكان', 'a place'],
  'd.err': ['اختار {x} أول', 'Choose {x} first'],
  'd.back': ['رجوع', 'Back'],
  'd.again': ['جرّب من الأول', 'Start over'],
  'd.accept': ['قبول', 'Accept'],
  'd.accepted': ['تم القبول', 'Accepted'],
  'd.i.shirt': ['قميص قطن', 'Cotton shirt'],
  'd.i.jeans': ['بنطلون جينز', 'Jeans'],
  'd.i.jacket': ['جاكيت', 'Jacket'],
  'd.i.shoes': ['حذاء رياضي', 'Sneakers'],
  'd.i.cut': ['قص شعر', 'Haircut'],
  'd.i.color': ['صبغة', 'Coloring'],
  'd.i.style': ['تسريحة', 'Styling'],
  'd.i.makeup': ['مكياج', 'Makeup'],
  'd.i.burger': ['برغر لحم', 'Beef burger'],
  'd.i.shawarma': ['شاورما', 'Shawarma'],
  'd.i.pizza': ['بيتزا', 'Pizza'],
  'd.i.salad': ['سلطة', 'Salad'],
  'd.i.lesson': ['درس خصوصي', 'Private lesson'],
  'd.i.gym': ['حصة رياضة', 'Workout class'],
  'd.i.clean': ['تنظيف بيت', 'Home cleaning'],
  'd.i.photo': ['جلسة تصوير', 'Photo session'],
  'tr.msg.other': ['بدي موقع أو تطبيق لشغلي.', 'I want a website or app for my business.'],
  'me.title': ['حسابي', 'My account'], 'me.guest': ['ادخل عشان تشوف أفكارك وين وصلت، وتطبيقاتك الجاهزة.', 'Sign in to see where your ideas stand, and your finished apps.'],
  'me.ideas': ['أفكاري', 'My ideas'], 'me.apps': ['تطبيقاتي', 'My apps'], 'me.open': ['افتح', 'Open'], 'me.new': ['ابعت فكرة جديدة', 'Send a new idea'],
  'me.noideas': ['لسا ما بعتت فكرة', 'You have not sent an idea yet'], 'me.noapps': ['تطبيقك بيطلع هون لما يجهز', 'Your app will show up here when it is ready'],
  'me.loading': ['عم يتحمّل', 'Loading'], 'me.fail': ['ما قدرنا نجيب أفكارك.', 'We could not load your ideas.'], 'me.retry': ['جرّب كمان مرة', 'Try again'],
  'me.lang': ['اللغة', 'Language'], 'me.mode': ['المظهر', 'Appearance'], 'me.light': ['فاتح', 'Light'], 'me.dark': ['غامق', 'Dark'], 'me.step': ['المرحلة {n} من 5', 'Step {n} of 5'],
  'me.s.new': ['وصلتنا', 'Received'], 'me.s.agreed': ['اتفقنا', 'Agreed'], 'me.s.sample': ['النموذج جاهز', 'Sample ready'], 'me.s.started': ['بدأنا الشغل', 'Work started'], 'me.s.ready': ['جاهز', 'Ready'],
  'me.follow': ['ادخل بحساب Google عشان تتابع فكرتك', 'Sign in with Google to follow your idea'], 'me.linked': ['فكرتك صارت بحسابك، بتشوفها من أيقونة الحساب.', 'Your idea is in your account. Open the account icon to see it.'],
  'me.nolink': ['دخلت، بس ما قدرنا نربط الفكرة هلأ. افتح أيقونة الحساب لنجرّب كمان.', 'You are signed in, but we could not link the idea yet. Open the account icon to retry.'],
  'c.more': ['وأي خدمة تانية', 'And any other service'],
  'w.phone': ['جرّب تطبيق {x}', 'Try the {x} app'],
  'c.shop': ['محل: البضاعة والطلب', 'Shop: products and orders'], 'c.food': ['مطعم: المنيو والطلبات', 'Restaurant: menu and orders'],
  'c.table': ['اطلب من الطاولة', 'Order from the table'], 'c.burger': ['برجر', 'Burger'], 'c.pizza': ['بيتزا', 'Pizza'], 'c.juice': ['عصير', 'Juice'],
  'c.yourgym': ['ناديك', 'Your gym'], 'c.active': ['اشتراكك فعّال', 'Membership active'], 'c.weights': ['حديد', 'Weights'], 'c.fitness': ['لياقة', 'Fitness'], 'c.swim': ['سباحة', 'Swimming']
};
const I18N = { lang: 'ar', edits: { ar: {}, en: {} } };
try {
  I18N.lang = localStorage.getItem('lang') === 'en' ? 'en' : 'ar';
  Object.assign(I18N.edits, JSON.parse(localStorage.getItem('edits') || '{}'));
} catch (e) {}
const T = k => I18N.edits[I18N.lang]?.[k] || STRINGS[k]?.[I18N.lang === 'en' ? 1 : 0] || k;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// عنصر نصه قابل للترجمة والتعديل
const tx = (k, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-t="${k}">${esc(T(k))}</${tag}>`;

function applyText() {
  const root = document.documentElement;
  root.lang = I18N.lang; root.dir = I18N.lang === 'en' ? 'ltr' : 'rtl';
  document.title = T('title');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = T(e.dataset.t));
  document.querySelectorAll('[data-tp]').forEach(e => e.placeholder = T(e.dataset.tp));
  document.querySelectorAll('[data-ta]').forEach(e => e.alt = T(e.dataset.ta));
  document.querySelectorAll('.lang').forEach(b => { b.textContent = I18N.lang === 'ar' ? (b.closest('.wlogo') ? 'English' : 'EN') : 'عربي'; b.lang = I18N.lang === 'ar' ? 'en' : 'ar'; });
}
function redraw() { applyText(); dispatchEvent(new Event('langchange')); }
document.addEventListener('click', e => {
  if (!e.target.closest('.lang')) return;
  I18N.lang = I18N.lang === 'ar' ? 'en' : 'ar';
  try { localStorage.setItem('lang', I18N.lang); } catch (err) {}
  redraw();
});
applyText();
