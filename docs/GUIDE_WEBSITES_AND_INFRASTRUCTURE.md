# מדריך אתרים, דפי נחיתה, Webhooks ותשתיות · WeTrail

> **סטטוס מסמך:** גרסה 1.0 (מסמך חי ומתעדכן · דצמבר 2026)  
> **עיקרון מרכזי:** עבודה נקייה ומודרנית **ללא WordPress וללא Elementor** — שפה משותפת מבוססת API ו-Webhooks בין האפליקציה (`WeTrailApp`) לכל אתר או דף נחיתה חדש שתבנו.

---

## 1. תרשים תשתיות מלא (איך כל המערכות מדברות ביניהן)

```mermaid
flowchart LR
    subgraph Users["משתמשים ודפי נחיתה"]
        AppUI["אפליקציית WeTrailApp (iPhone / Android / Web)"]
        NewSite["האתר החדש ודפי הנחיתה (HTML / React / Vercel)"]
    end

    subgraph CodeHost["קוד ואירוח (חינם / Cloud)"]
        GitHub["GitHub (Fasttrekking/WeTrailApp)"]
        Vercel["Vercel (אירוח PWA + שרתי API)"]
    end

    subgraph DataAuth["מסד נתונים, CMS ואבטחה"]
        Supabase["Supabase (PostgreSQL + Auth + Storage + RLS)"]
    end

    subgraph Integrations["אינטגרציות, מיילים וסליקה"]
        Brevo["Brevo (מיילי קוד כניסה + מיילי Push)"]
        GSheets["Google Sheets (לשונית חדשה לכל אירוע)"]
        UPay["UPay (דפי תשלום + Webhook עתידי)"]
        Gmail["Gmail (wetrail.club@gmail.com עם מסנן Primary)"]
    end

    GitHub -->|"פריסה אוטומטית (20 שניות)"| Vercel
    AppUI <-->|"קריאה וכתיבה מאובטחת (RLS)"| Supabase
    AppUI -->|"רישום אירוע / הצהרת בריאות"| Vercel
    NewSite -->|"GET /api/public-events"| Vercel
    NewSite -->|"POST /api/sync-landing-page"| Vercel
    NewSite -->|"POST /api/event-registration"| Vercel

    Vercel <-->|"קריאה / עדכון נתונים"| Supabase
    Supabase -->|"SMTP (קודי התחברות)"| Brevo
    Vercel -->|"API Key (מיילי Push)"| Brevo
    Brevo -->|"מייל ישיר ל-Inbox הראשי"| Gmail
    Vercel -->|"Webhook (Apps Script)"| GSheets
    UPay -.->|"Webhook (שלב הבא)"| Supabase
```

---

## 2. השפה המשותפת בין האתר החדש לבין WeTrailApp

החיבור בין האפליקציה לאתר החדש בנוי על **3 כתובות API פתוחות וגמישות** שיושבות על שרת Vercel שלך (`https://we-trail-app.vercel.app`) — כך שהן עובדות עם **כל** פלטפורמה שתבחרו לבנות עליה את האתר החדש (קוד נקי, React/Next.js, Webflow, Wix, Framer, Lovable וכו׳):

### א. משיכת אירועים מהאפליקציה לאתר (`GET /api/public-events`)
- **כתובת:** `https://we-trail-app.vercel.app/api/public-events`
- **מה זה מחזיר:** רשימת JSON של כל האירועים העתידיים שסומן עליהם באפליקציה V ב-**`שפה משותפת · הצג גם באתר WeTrail`** (אירועים לא בשגרה, פרימיום ושישיטרייל).
- **אבטחה מובנית:** לעולם **לא מחזיר** נקודת מפגש, Waze, AllTrails או קובצי GPX — המידע הזה נשאר נעול בתוך האפליקציה למנויים ולזכאים בלבד.
- **גמישות:** בכל פעם שאילן או אתי מעדכנים תאריך, תמונה או תיאור באפליקציה — האתר מתעדכן אוטומטית תוך דקה בלי לערוך פעמיים.

### ב. שידור דף נחיתה מהאתר החדש לתוך האפליקציה (`POST /api/sync-landing-page`)
- **כתובת:** `https://we-trail-app.vercel.app/api/sync-landing-page`
- **מתי משתמשים:** כשיוצרים דף נחיתה חדש לאירוע מיוחד באתר החדש ורוצים לסמן לו **`show_in_app: true`** כדי שיופיע אוטומטית גם באפליקציית `WeTrailApp` (ואפילו מודגש במידע כללי אם `featured: true`).
- **מבנה נתונים (JSON):**
  ```json
  {
    "show_in_app": true,
    "kind": "premium_event",
    "title": "מסע מדבר 2027",
    "description": "תיאור קצר של האירוע...",
    "cover_image_url": "https://...",
    "landing_url": "https://wetrail.co.il/desert-2027",
    "starts_at": "2027-03-15T06:30:00Z",
    "price_regular": 450,
    "price_member": 350,
    "grants_shishitrail_count": 5,
    "featured": true
  }
  ```
- **זיהוי כפילויות חכם:** המערכת מזהה את הדף לפי `landing_url` — אם מעדכנים את דף הנחיתה באתר, האירוע באפליקציה מתעדכן במקום ליצור כפילות; אם משנים `show_in_app: false`, הוא יורד מהאפליקציה.

### ג. Webhook אחיד לכל טופס רישום (מהאפליקציה ומכל דף נחיתה!)
- **כתובת בסיס:** `https://we-trail-app.vercel.app/api/event-registration`
- **כתובת ייעודית לפי שם אירוע:** `https://we-trail-app.vercel.app/api/event-registration?event=שם_האירוע`
- **איך מקבלים את הכתובת בלי לטעות:**
  1. בתוך **ניהול ← הגדרות** יש **מחולל כתובת Webhook לפי שם אירוע** (מקלידים את שם האירוע ← העתקה).
  2. גם בתוך עריכת כל אירוע באפליקציה מופיעה אוטומטית הכתובת המוכנה של אותו אירוע.
- **תבנית טופס מוכנה לאתרים החדשים:** קובץ `integrations/landing-page-form-snippet.html` (HTML + JS נקי לחלוטין) שבו משנים רק את השורה `const EVENT_NAME = '...';` והטופס מחובר מיד!

---

## 3. איך עובדת הגמישות ב-Google Sheets ובמייל Push?

ברגע שמגיע רישום מ**כל מקום** (מתאמן שנרשם באפליקציה OR גולש שמילא טופס בדף נחיתה באתר החדש):
1. **פתיחת גיליון חדש אוטומטית לפי שם האירוע:**
   - הסקריפט (`integrations/google-sheets-webhook.gs`) בודק את שם האירוע (`eventName` או הפרמטר `?event=`).
   - אם **אין** עדיין לשונית (Tab) בשם הזה ← הוא **פותח אוטומטית לשונית חדשה** עם שם האירוע, כותרות מימין לשמאל (RTL) בצבעי WeTrail (`#110840`) ושורה עליונה קפואה.
   - אם **יש** כבר לשונית בשם הזה ← מוסיף את הנרשם כשורה חדשה מתחת לנרשמים הקיימים.
2. **גמישות מלאה בשדות טופס שונים:**
   - עמודות הבסיס קבועות ומסודרות: `תאריך ושעה | מקור רישום | שם האירוע | תאריך האירוע | שם פרטי | שם משפחה | טלפון | אימייל | תעודת זהות | כתובת | עיר | מגדר | תאריך לידה | מידת חולצה | סוג כניסה / תשלום | הערות`.
   - **קסם השדות הדינמיים:** אם בטופס של דף נחיתה מסוים הוספת שאלה ייחודית (למשל `"מקצה ריצה"`, `"הגעה בהסעה"` או `"רגישות למזון"`) — הסקריפט **מוסיף אוטומטית עמודה חדשה בכותרת** של אותה לשונית ורושם בה את התשובה! אין צורך לתכנת כלום מחדש.
3. **מייל Push מידי אל `wetrail.club@gmail.com`:**
   - נשלח דרך Brevo (`xkeysib-...`) תוך 2–3 שניות עם טבלה מסודרת של כל פרטי הנרשם + ציון האם נשמר ב-Google Sheets.
   - בזכות המסנן שהגדרת ב-Gmail (`Subject: WeTrail → Primary + Important + Never Spam`), המייל נוחת ישר ב-Inbox הראשי ומקפיץ התראה באייפון.

---

## 4. מפת תשתיות וחשבונות — מה יש לנו ואיפה כל דבר יושב

| תשתית / שירות | תפקיד במערכת | כתובת ניהול / זיהוי | עלות נוכחית | מה צריך לוודא שיש לך גישה אליו |
| :--- | :--- | :--- | :---: | :--- |
| **GitHub** | מאגר הקוד הראשי של האפליקציה והמדריכים | `github.com/Fasttrekking/WeTrailApp` | חינם | שם משתמש + סיסמה של `Fasttrekking` |
| **Vercel** | אירוח האפליקציה (`PWA`) + שרתי ה-API/Webhooks (`notify-admin`, `event-registration`, `public-events`, `sync-landing-page`) | `vercel.com` · פרויקט `WeTrailApp` (`we-trail-app.vercel.app`) | חינם | התחברות עם GitHub + גישה ל-`Settings → Environment Variables` |
| **Supabase** | מסד הנתונים המרכזי (PostgreSQL), אימות משתמשים (Auth), אחסון תמונות/GPX (Storage), אבטחת RLS וה-CMS של הטקסטים | `supabase.com` · פרויקט `zpcjqhjoohxfvoodgpjw` (אזור Europe) | חינם | התחברות עם GitHub + גישה ל-`SQL Editor`, `Table Editor`, `Authentication` |
| **Brevo** | שליחת מיילי קוד כניסה (SMTP) + מיילי התראות Push (API) | `app.brevo.com` · שולח `wetrail.club@gmail.com` | חינם (עד 300 מיילים/יום) | גישה ל-`SMTP & API` + `Security → Authorised IPs` |
| **Google Sheets + Apps Script** | קליטת כל הנרשמים אוטומטית ללשוניות לפי שם אירוע | קובץ הגיליון שלך ב-Google Drive + `Extensions → Apps Script` | חינם | גישה לחשבון Google שבו נמצא הגיליון |
| **Gmail** | תיבת המועדון לקבלת התראות Push | `wetrail.club@gmail.com` | חינם | סיסמה + מסנן `Subject: WeTrail → Primary` |
| **UPay** | סליקת מנויים ואירועים + Webhook עתידי לסגירת מעגל | מערכת הניהול של UPay | לפי הסכם קיים | גישה להפקת קישורי דפי תשלום והגדרת IPN/Webhook |
| **CMS פנימי** | עריכת טקסטים, שאלות הצהרת בריאות, מנויים ומחירים בלי קוד | בתוך האפליקציה: `ניהול → הגדרות` ו-`ניהול → UPay` | מובנה בחינם | התחברות כמשתמשת `admin` באפליקציה |

---

## 5. צ׳קליסט בדיקת גישות וחיבורים (לסימון V על ידי אתי)

### א. משתני סביבה ב-Vercel (`Settings → Environment Variables`)
- [ ] `VITE_API_MODE` = `supabase`
- [ ] `VITE_SUPABASE_URL` = `https://zpcjqhjoohxfvoodgpjw.supabase.co` (ללא `/rest/v1/`)
- [ ] `VITE_SUPABASE_ANON_KEY` = מפתח ה-`anon / public` מ-Supabase
- [ ] `BREVO_API_KEY` = מפתח שמתחיל ב-**`xkeysib-...`** (מלשונית **API Keys** ב-Brevo — *לא* `xsmtpsib`)
- [ ] *(לא חובה כרגע, נדרש רק לסנכרון אוטומטי מהאתר החדש לאפליקציה)* `SUPABASE_SERVICE_ROLE_KEY` + `WETRAIL_SYNC_SECRET`

### ב. הגדרות ב-Supabase
- [ ] הורץ `001_init.sql` (טבלאות הבסיס, RLS ו-Storage)
- [ ] הורץ `003_health_alerts.sql` (עמודות CMS/טקסטים + טריגר התראת הצהרת בריאות)
- [ ] הורץ `004_member_profile_fields.sql` (10 שדות רישום מתאמן חדש)
- [ ] הורץ `005_member_lookup_and_phone.sql` (בדיקת קיום מתאמן אוטומטית + ניקוי סיומת טלפון)
- [ ] Custom SMTP פעיל מול Brevo (`smtp-relay.brevo.com`, פורט `587`, שולח `wetrail.club@gmail.com`)

### ג. הגדרות ב-Brevo ו-Gmail
- [ ] ב-Brevo (`Security → Authorised IPs`): גם **SMTP keys** וגם **API keys** במצב `Deactivated`
- [ ] ב-Gmail (`wetrail.club@gmail.com`): קיים מסנן `Subject: WeTrail` → `Never send to Spam` + `Always mark as important` + `Categorize as: Primary`
- [ ] כפתור **📧 שליחת מייל בדיקה עכשיו** באפליקציה שולח מייל שנוחת ישר ב-Inbox הראשי

### ד. חיבור Google Sheets
- [ ] סקריפט `google-sheets-webhook.gs` פרוס כ-**Web App** עם הרשאת `Who has access: Anyone`
- [ ] כתובת ה-Web App שמורה באפליקציה תחת **ניהול ← הגדרות ← כתובת Google Sheets Webhook**
- [ ] כפתור **📊 שליחת רישום בדיקה לגיליון + מייל** פותח לשונית חדשה ב-Google Sheet + שולח מייל

---

## 6. תחזוקת האתרים החדשים ודפי הנחיתה (שגרה קלה)
1. **פתיחת דף נחיתה חדש לאירוע:**
   - קובעים שם אירוע ברור (למשל `שישיטרייל כרמל מרץ`).
   - יוצרים את האירוע באפליקציה (או מעתיקים את כתובת ה-Webhook מ**ניהול ← הגדרות** לפי אותו שם אירוע).
   - מחברים את טופס דף הנחיתה לכתובת `https://we-trail-app.vercel.app/api/event-registration?event=...`.
   - עושים שליחת ניסיון אחת ומוודאים שתוך 3 שניות נפתחה לשונית חדשה ב-Google Sheets ונחת מייל ב-Inbox.
2. **איך לא שוברים חיבורים בטעות:**
   - **לא למחוק** את שורה 1 (שורת הכותרות) ב-Google Sheets — הסקריפט מתאים את העמודות לפי הכותרות.
   - **אם משנים קוד ב-Google Apps Script:** תמיד לבחור `Deploy → Manage deployments → Edit → New version` (או לעדכן את ה-URL החדש באפליקציה).
   - **אם משנים משתנה סביבה ב-Vercel:** תמיד ללחוץ `Deployments → ... → Redeploy` כדי שהשינוי ייכנס לתוקף.

---

## 7. יומן גרסאות המדריך (לעדכונים עתידיים)
- **v1.0 (21.12.2026):** גרסה ראשונה — מפת תשתיות מלאה, 3 ממשקי API לאתר החדש ללא WordPress/Elementor, חיבור Google Sheets אוטומטי לפי שם אירוע, Brevo Push וצ׳קליסט גישות.
- **מתוכנן לגרסה v1.1:** חיבור הדומיין `wetrail.co.il` ל-Vercel ול-Brevo (SPF/DKIM למיילים מהדומיין עצמו), וחיבור IPN Webhook מלא של UPay.
