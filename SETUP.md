# إعداد قاعدة البيانات والمتغيرات

بـ Cloudflare: مشروع tabbeqha ← Settings ← Variables and Secrets (Production). اختار النوع Secret:

| الاسم | القيمة |
|---|---|
| `ADMIN_EMAIL` | إيميل Google تبعك |
| `DATABASE_URL` | رابط Neon مع pooling |
| `DIRECT_URL` | رابط Neon بدون pooling |

بعدها ارفع الموقع من جديد (Create deployment)، وافتح `/api/ping` للتأكد.

`_worker.js` مولّد من `server/`. إذا عدّلت السيرفر: `npm install` وبعدها `npm run build`.
