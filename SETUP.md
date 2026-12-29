# إعداد قاعدة البيانات والمتغيرات

بـ Cloudflare: مشروع tabbeqha ← Settings ← Variables and Secrets (Production). اختار النوع Secret:

| الاسم | القيمة |
|---|---|
| `ADMIN_EMAIL` | إيميل Google تبعك |
| `DATABASE_URL` | رابط Neon مع pooling |
| `DIRECT_URL` | رابط Neon بدون pooling |

بعدها ارفع الموقع من جديد (Create deployment)، وافتح `/api/ping` للتأكد.

## تخزين الملفات (زر "ضيف" بالرئيسية)

الزر مخفي لحد ما ينربط التخزين. Workers KV: خطة مجانية، بدون بطاقة، 1GB و1000 كتابة باليوم. إذا خلصت الحدود بيوقف الرفع بس، وما في فاتورة.

1. Cloudflare ← Storage & Databases ← Workers KV ← Create namespace، الاسم `tabbeqha-files`.
2. مشروع tabbeqha ← Settings ← اختار البيئة (Preview أو Production) ← Bindings ← Add ← KV namespace. الاسم `FILES` بالزبط، واختار `tabbeqha-files`.
3. ارفع الموقع من جديد. `/api/ping` لازم يقول `"FILES":true`، والزر بيطلع لحاله.

الملفات ما إلها رابط عام: بيفتحها صاحب الموقع من `/admin` وصاحب الفكرة بس (`/api/files/:id`).

`_worker.js` مولّد من `server/`. إذا عدّلت السيرفر: `npm install` وبعدها `npm run build`.
