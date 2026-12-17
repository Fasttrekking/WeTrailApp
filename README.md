# WeTrailApp – אפליקציית מועדון הריצה WeTrail (PWA)

אפליקציית Web בגישת **PWA** (מותאמת לנייד ולמחשב, עברית RTL) לניהול מועדון הריצה **WeTrail**:
- **זיהוי קשיח בכל כניסה:** כניסה באמצעות **מייל (קוד OTP 6 ספרות מובנה ב-Supabase – 0 ₪) + מספר טלפון**, עם בדיקת זכאות חיה מול השרת בכל פתיחה.
- **נעילת מיקום, Waze וקובצי GPX עד אישור תשלום מ-UPay:** מי שאין לו מנוי פעיל / כרטיסייה / מתנות שישיטרייל מאושרות ב-UPay רואה רק שמות ותאריכים — ללא מיקום, ללא Waze, ללא GPX וללא הרשמה.
- **אירועי פרימיום ← מתנות שישיטרייל גמישות:** לכל אירוע פרימיום ניתן להגדיר כמות מתנות שישיטרייל (למשל `5`) הנזקפות אוטומטית לרוכש עם אישור UPay.
- **פרסום בנגיעה אחת (אילן ועטי):** שכפול אירוע קודם ← עדכון מלל, תאריך, תמונה, קישור Waze וקובצי GPX ← פרסום במקביל לאפליקציה, ללוח האירועים באתר **WordPress** (בלי לחשוף Waze/GPX) ולהפקת הודעה מוכנה לוואטסאפ.
- **נוכחות, Walk-ins והרשאות מאמן מול מנהלת:** הוספת מתאמן שהגיע ללא הרשמה במקום, סימון אימון ניסיון/חד-פעמי, כאשר **רק המנהלת רואה שמדובר ב"ניסיון · מתנה"** (והמאמן לא נחשף להצהרות בריאות, תשלומים או תווית מתנה).
- **דוחות ונוכחים:** סינון לפי טווח תאריכים ו**סוג אימון** (`אימון רגיל` / `שישיטרייל` / `אירוע פרימיום` / `אימון ניסיון`) + הורדת CSV תואם אקסל בעברית.

---

## הרצה מקומית במצב דמו (בלי להגדיר שרת עדיין)

```bash
npm install
npm run dev
```

פתחי בדפדפן את הכתובת שתופיע (לרוב `http://localhost:5173`).
בסרגל העליון של מצב הדמו אפשר לעבור בלחיצה בין:
- **מסך הכניסה (Email OTP + טלפון)** – קוד דמו: `482710`
- **נועה לוי** – מנוי הכול כלול מאומת UPay
- **דניאל כהן** – רכש אירוע פרימיום וקיבל **5 מתנות שישיטרייל** (4/5 נותרו)
- **אורן שמש** – מנוי פג תוקף (לבדיקת **נעילת המיקום, Waze וה-GPX** וסימולציית תשלום UPay שפותחת אותם!)
- **תמר גולן** – רשומה באימון ניסיון במתנה
- **יעל בר (מאמנת)** – לבדיקת הסתרת תווית "מתנה" והצהרות בריאות מהמאמן
- **עטי / אילן (מנהלים)** – שליטה מלאה, שכפול אירוע, העלאת GPX, דוחות והגדרות.

---

## מבנה הפרויקט

- `src/` – אפליקציית React + TypeScript + Vite PWA
- `supabase/migrations/001_init.sql` – סכמת מסד הנתונים ב-PostgreSQL + מדיניות אבטחה קשיחה (**RLS**) ופונקציות נעילה
- `supabase/functions/upay-webhook/index.ts` – קליטת **IPN/Webhook** מ-UPay ואימות אוטומטי 100%
- `supabase/functions/public-events/index.ts` – פיד ציבורי מאובטח ללוח האירועים באתר WordPress (ללא מיקום/Waze/GPX)
- `wordpress/wetrail-events-embed.html` – קטע HTML מוכן להדבקה ב-WordPress לסנכרון אוטומטי של לוח האירועים

---

## מעבר לעלייה לאוויר (Supabase + Vercel + UPay)

### 1. הקמת Supabase (מסד הנתונים, OTP ו-Webhooks)
1. פותחים פרויקט חינמי ב-[supabase.com](https://supabase.com) (מומלץ לבחור אזור אירופה קרוב לישראל, למשל Frankfurt).
2. ב-**SQL Editor** מריצים את הקובץ `supabase/migrations/001_init.sql`.
3. ב-**Authentication → Providers → Email** מוודאים ש-Email OTP פעיל (כלול בחינם).
4. פורסים את שתי ה-Edge Functions:
   ```bash
   supabase functions deploy upay-webhook --no-verify-jwt
   supabase functions deploy public-events --no-verify-jwt
   ```
5. מגדירים סוד ל-UPay ב-Supabase Secrets:
   ```bash
   supabase secrets set UPAY_WEBHOOK_SECRET=YOUR_STRONG_SECRET
   ```

### 2. חיבור UPay (סגירת מעגל אוטומטית)
1. בדפי התשלום שלך ב-**UPay**, מגדירים:
   - שדות **מייל** ו**טלפון נייד** כשדות חובה.
   - **IPN / Webhook URL:**
     `https://<YOUR_PROJECT_ID>.supabase.co/functions/v1/upay-webhook?secret=YOUR_STRONG_SECRET`
   - **דף חזרה (Thank You / Success URL):** כתובת האפליקציה שלך (למשל `https://app.wetrail.co.il`).
2. במסך **UPay ותשלומים** בממשק הניהול של WeTrailApp מזינים את קוד המוצר וקישור הדף של כל מסלול ואירוע פרימיום.

### 3. העלאה לאוויר ב-Vercel
1. נכנסים ל-[vercel.com](https://vercel.com), לוחצים **Add New Project** ובוחרים את ה-repo `Fasttrekking/WeTrailApp` מ-GitHub.
2. מגדירים במשתני הסביבה (Environment Variables) לפי `.env.example`:
   - `VITE_API_MODE=supabase`
   - `VITE_SUPABASE_URL=...`
   - `VITE_SUPABASE_ANON_KEY=...`
3. מחברים תת-דומיין (למשל `app.wetrail.co.il`). כל עדכון ב-GitHub עולה אוטומטית לאוויר!

### 4. חיבור לוח האירועים באתר WordPress
מעתיקים את התוכן של `wordpress/wetrail-events-embed.html` לתוך בלוק **Custom HTML** בעמוד לוח האירועים ב-WordPress ומחליפים את `YOUR_PROJECT_ID` במזהה פרויקט ה-Supabase שלך.
