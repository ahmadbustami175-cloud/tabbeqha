// كل نصوص الموقع بالعربي والإنجليزي. التعديلات من الموقع بتنحفظ بقاعدة البيانات وبتغطّي على هاي القيم.
const STRINGS = {
  brand: ['طبّقها', 'Tabbeqha'], title: ['طبّقها | مواقع وتطبيقات ويب', 'Tabbeqha | Websites and web apps'],
  'w.title': ['شغلك يستاهل تطبيق.', 'Your business deserves an app.'], 'w.sub': ['احكيلنا فكرتك، ومنعملها موقع أو تطبيق ويب.', 'Tell us your idea and we turn it into a website or web app.'],
  'w.salon': ['صالونك', 'Your salon'], 'w.book': ['احجز موعدك', 'Book your visit'], 'w.cut': ['قص شعر', 'Haircut'], 'w.dye': ['صبغة', 'Coloring'], 'w.style': ['تسريحة', 'Styling'],
  'w.more': ['ومش بس صالونات.', 'Not just salons.'], 'w.ours': ['من تصميمنا.', 'Our design.'], 'w.aq': ['عقارب: تطبيق بينظّم مجموعة الساعات ومواعيد صيانتها.', 'Aqareb: an app that organizes a watch collection and its service dates.'],
  'w.how': ['من الفكرة للتسليم.', 'From idea to delivery.'], 'w.turn': ['دورك الآن.', 'Your turn now.'], 'w.send': ['ابعتلنا فكرتك، ولو بسطرين.', 'Send us your idea, even two lines.'],
  signin: ['ادخل بحساب Google', 'Sign in with Google'], skip: ['شوف كيف بيطلع تطبيقك', 'See how your app could look'], signout: ['تسجيل خروج', 'Sign out'],
  'mode.light': ['وضع فاتح', 'Light'], 'mode.dark': ['وضع داكن', 'Dark'],
  'tab.idea': ['جرّب', 'Try it'], 'tab.work': ['شغلنا', 'Our work'], 'tab.how': ['كيف منشتغل', 'Process'], 'tab.send': ['ابعت فكرتك', 'Send idea'],
  'idea.title': ['شو شغلك؟', 'What do you do?'], 'idea.sub': ['اختار، وشوف كيف ممكن تطلع شاشتك.', 'Pick one and see how your screen could look.'],
  'k.shop': ['محل', 'Shop'], 'k.salon': ['صالون', 'Salon'], 'k.food': ['مطعم', 'Restaurant'], 'k.other': ['شيء آخر', 'Other'],
  'other.q': ['شو هو؟', 'What is it?'], 'other.ph': ['مثلاً: عيادة، نادي، مكتب عقاري', 'e.g. clinic, gym, real estate office'], 'other.msg': ['بدي موقع أو تطبيق لـ ', 'I want a website or app for '],
  'aq.title': ['عقارب', 'Aqareb'], 'aq.desc': ['تطبيق من تصميمنا بينظّم مجموعة الساعات ومواعيد صيانتها، وبيشتغل من المتصفح.', 'An app we designed that organizes a watch collection and its service dates, right in the browser.'],
  'aq.try': ['جرّب عقارب', 'Try Aqareb'], 'aq.alt1': ['الشاشة الرئيسية في عقارب', 'Aqareb home screen'], 'aq.alt2': ['صفحة قيمة مجموعتي في عقارب', 'Collection value in Aqareb'], 'p.try': ['جرّب', 'Try'],
  'install': ['تثبيت', 'Install'], 'install.title': ['ثبّت طبّقها على موبايلك', 'Install Tabbeqha on your phone'],
  'install.s1': ['اكبس زر المشاركة بالمتصفح.', 'Tap the Share button in your browser.'], 'install.s2': ['اختار "إضافة إلى الشاشة الرئيسية".', 'Choose "Add to Home Screen".'],
  'install.s3': ['اكبس "إضافة".', 'Tap "Add".'], 'install.ok': ['تمام', 'Got it'],
  'ft.title': ['جاهز تبدأ؟', 'Ready to begin?'], 'ft.made': ['معمول بحب ❤', 'Made with love ❤'], 'ft.up': ['ارجع لفوق', 'Back to top'],
  'how.title': ['كيف منشتغل', 'How we work'], 'how.price': ['الأسعار بتبدأ من 50$ حسب المشروع.', 'Prices start at $50, depending on the project.'],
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
  'sl.c1.t': ['الخدمة والوقت', 'Service and time'], 'sl.c1.d': ['زبونك بيختار الخدمة والساعة اللي بتناسبه.', 'Your customer picks a service and a time.'],
  'sl.c2.t': ['تم الحجز', 'Booked'], 'sl.c2.d': ['تفاصيل الموعد بتطلع للزبون مباشرة.', 'The customer sees the details right away.'],
  'sl.c3.t': ['شاشتك إنت', 'Your screen'], 'sl.c3.d': ['حجوزات اليوم كلها قدامك، والفاضي مبيّن.', 'Today\u2019s bookings in front of you, free times included.'],
  'tr.end': ['عجبك؟ خلينا نعمله لشغلك.', 'Like it? Let\u2019s build it for your business.'],
  'sl.hair': ['شعر', 'Hair'], 'sl.nails': ['أظافر', 'Nails'], 'sl.skin': ['بشرة', 'Skin'], 'sl.min': ['دقيقة', 'min'],
  'sl.done': ['تم الحجز', 'You\u2019re booked'], 'sl.see': ['منستناك بالصالون', 'See you at the salon'], 'sl.svc': ['الخدمة', 'Service'], 'sl.day': ['اليوم', 'Day'], 'sl.time': ['الساعة', 'Time'], 'sl.price': ['السعر', 'Price'], 'sl.date': ['الأربعاء 14', 'Wednesday 14'],
  'sl.pay': ['الدفع بالصالون', 'Pay at the salon'], 'sl.cal': ['أضفه للتقويم', 'Add to calendar'], 'sl.edit': ['تعديل الموعد', 'Change booking'],
  'sl.today': ['حجوزات اليوم', 'Today\u2019s bookings'], 'sl.booked': ['حجوزات', 'Booked'], 'sl.new': ['جديد', 'New'], 'sl.free': ['فاضي', 'Free'], 'sl.ok': ['مؤكد', 'Confirmed'],
  'sl.n1': ['ليلى', 'Layla'], 'sl.n2': ['سارة', 'Sara'], 'sl.n3': ['رنا', 'Rana'], 'sl.n4': ['نور', 'Noor'],
  'sl.tab1': ['اليوم', 'Today'], 'sl.tab2': ['الزباين', 'Clients'], 'sl.tab3': ['الخدمات', 'Services'],
  'tr.msg.shop': ['بدي موقع أو تطبيق لمحلي.', 'I want a website or app for my shop.'],
  'tr.msg.salon': ['بدي موقع أو تطبيق لصالوني.', 'I want a website or app for my salon.'],
  'tr.msg.food': ['بدي موقع أو تطبيق لمطعمي.', 'I want a website or app for my restaurant.'],
  'sh.c1.t': ['البضاعة', 'Products'],
  'sh.c1.d': ['زبونك بيتفرّج على كل بضاعتك بمكان واحد.', 'Your customer browses everything in one place.'],
  'sh.c2.t': ['صفحة المنتج', 'Product page'],
  'sh.c2.d': ['بيختار المقاس، وبيطلب على واتساب.', 'They pick a size and order on WhatsApp.'],
  'sh.c3.t': ['شاشتك إنت', 'Your screen'],
  'sh.c3.d': ['الطلبات الجديدة بتوصلك مرتّبة.', 'New orders arrive neatly listed.'],
  'sh.search': ['دوّر على منتج', 'Search products'],
  'sh.all': ['الكل', 'All'],
  'sh.clothes': ['ملابس', 'Clothes'],
  'sh.acc': ['إكسسوار', 'Accessories'],
  'sh.dress': ['فستان', 'Dress'],
  'sh.glasses': ['نظارة', 'Glasses'],
  'sh.about': ['قطن، ومتوفر بتلات ألوان.', 'Cotton, available in three colors.'],
  'sh.color': ['اللون', 'Color'],
  'sh.size': ['المقاس', 'Size'],
  'sh.orders': ['الطلبات الجديدة', 'New orders'],
  'sh.two': ['طلبين بانتظارك', '2 orders waiting'],
  'sh.sent': ['انبعت', 'Sent'],
  'sh.ready': ['جهّز الطلبات', 'Prepare orders'],
  'fd.c1.t': ['المنيو', 'Menu'],
  'fd.c1.d': ['تصنيفات واضحة، وأسعار بتعدّلها وقت ما بدك.', 'Clear categories and prices you can change anytime.'],
  'fd.c2.t': ['الطلب من الطاولة', 'Order from the table'],
  'fd.c2.d': ['الزبون بيحدّد رقم طاولته وبيبعت الطلب.', 'The guest sets the table number and sends the order.'],
  'fd.c3.t': ['شاشة المطبخ', 'Kitchen screen'],
  'fd.c3.d': ['الطلبات بتوصل بالدور، وحدة ورا التانية.', 'Orders arrive in turn, one after another.'],
  'fd.sand': ['سندويش', 'Sandwiches'],
  'fd.drinks': ['مشروبات', 'Drinks'],
  'fd.sweets': ['حلو', 'Sweets'],
  'fd.kebab': ['كباب', 'Kebab'],
  'fd.kebab.d': ['مع خبز وسلطة', 'With bread and salad'],
  'fd.shish': ['شيش طاووق', 'Shish tawook'],
  'fd.shish.d': ['مع ثوم ومخلل', 'With garlic and pickles'],
  'fd.burger.d': ['لحمة وجبنة', 'Beef and cheese'],
  'fd.sweet.d': ['من صنع المطبخ', 'Made in house'],
  'fd.cart': ['طلبك: صنفين', 'Your order: 2 items'],
  'fd.order': ['طلبك', 'Your order'],
  'fd.table': ['طاولة', 'Table'],
  'fd.note': ['ملاحظة: بدون بصل', 'Note: no onions'],
  'fd.cashier': ['الدفع على الكاشير', 'Pay at the counter'],
  'fd.kitchen': ['المطبخ', 'Kitchen'],
  'fd.queue': ['3 طلبات بالدور', '3 orders in line'],
  'fd.cooking': ['عم يتحضّر', 'Cooking'],
  'fd.waiting': ['بالانتظار', 'Waiting'],
  'fd.ready': ['الطلب 1 جاهز', 'Order 1 is ready'],
  'ot.c1.t': ['الرئيسية', 'Home'],
  'ot.c1.d': ['باسم شغلك وخدماتك.', 'Your business name and services up front.'],
  'ot.c2.t': ['موعد أو تواصل', 'Book or contact'],
  'ot.c2.d': ['زبونك بيبعت طلبه بثواني.', 'Your customer sends a request in seconds.'],
  'ot.c3.t': ['شاشتك إنت', 'Your screen'],
  'ot.c3.d': ['كل الرسايل بمكان واحد.', 'Every message in one place.'],
  'ot.welcome': ['أهلاً فيك، كيف منقدر نساعدك؟', 'Welcome, how can we help?'],
  'ot.book': ['احجز موعد', 'Book'],
  'ot.prices': ['الأسعار', 'Prices'],
  'ot.where': ['موقعنا', 'Location'],
  'ot.work': ['أعمالنا', 'Our work'],
  'ot.hours': ['مفتوح اليوم من 9 لـ 6', 'Open today 9 to 6'],
  'ot.form': ['تواصل معنا', 'Contact us'],
  'ot.appt': ['موعد', 'Appointment'],
  'ot.ask': ['استفسار', 'Question'],
  'ot.phone': ['رقم التلفون', 'Phone'],
  'ot.msg': ['رسالتك', 'Message'],
  'ot.msg.v': ['بدي موعد يوم الأربعاء.', 'I would like Wednesday.'],
  'ot.inbox': ['الرسايل', 'Messages'],
  'ot.unread': ['رسالتين جداد', '2 new messages'],
  'ot.m1': ['بدي موعد يوم الأربعاء', 'I would like Wednesday'],
  'ot.m2': ['كم سعر الخدمة؟', 'How much is it?'],
  'ot.m3': ['شكراً، وصلتني التفاصيل', 'Thanks, got the details'],
  'ot.m4': ['وين موقعكم بالزبط؟', 'Where are you exactly?'],
  'ot.n1': ['الرسايل', 'Inbox'],
  'ot.n2': ['المواعيد', 'Bookings'],
  'ot.n3': ['الإعدادات', 'Settings'],
  'c.shop': ['محل: البضاعة والطلب', 'Shop: products and orders'], 'c.food': ['مطعم: المنيو والطلبات', 'Restaurant: menu and orders'], 'c.gym': ['نادي: الاشتراكات والمواعيد', 'Gym: memberships and times'],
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
