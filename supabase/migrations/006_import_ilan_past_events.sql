-- Migration 006: Import Ilan's Past Events Archive (120 events from WordPress)
-- Members ONLY see future events (ends_at >= now()); Ilan & Etty see all of these under:
-- Admin -> אימונים ופרסום -> אירועי עבר (לשכפול) with 1-click Duplicate!
-- Safe to run once (skips duplicates by landing_url)

insert into public.classes (
  kind, title, description, trainer_name, starts_at, ends_at, capacity, status,
  cover_image_url, meeting_point, waze_url, gpx_files, registration_mode,
  landing_url, pricing_mode, grants_shishitrail_count, featured, publish_to_app, publish_to_website
)
select v.* from (values
  ('shishitrail', 'שישטרייל מדברי - מכתש רמון', '🔥 נפתחה ההרשמה לשישיטרייל - מדברי 🔥
WETRAIL | RUN. HIKE. TRAIN.
		
					שישיטרייל מדברי – מכתש רמון
				
					יום שישי, 25/12/2026 | בוקר של ריצה, הליכה ספורטיבית והרבה שקט מדברי
				
		אנחנו יורדים אל לב מכתש רמון לאחד האזורים המרשימים והמגוונים בארץ. שילוב מדויק בין שבילים לבנים ומהירים שמאפשרים לפתוח צעד, לבין סינגלים טכניים, עליות חדות ותוואי מדברי מאתגר שמוציא מאיתנו את המיטב. 
		
    --
    ימים
    --
    שעות
    --
    דקות
    --
    שניות
					
									שריינו מקום עכשיו
					
		🔒 מספר המקומות מוגבל לכל קבוצה על מנת לשמור על יחס אישי ואיכותי
		
					מה מחכה לנו בשטח?
				
		במהלך הבוקר ננוע בין כמה מהנקודות היפות והעוצמתיות ביותר במכתש רמון
		
					⛰️ שן רמון
				
		מהתצפיות והרכסים האייקוניים במכתש, עם נוף פנורמי פתוח לכל עבר ותחושת עוצמה מדברית אמיתית.
		
					🪨 זקיף רמון
				
		תצורת סלע מרשימה וייחודית שמזדקרת מעל השטח ומספקת תפאורה עוצרת נשימה לריצה.
		
					🏜️ נחל ר', 'אילן פריש', '2026-12-25T06:15:00+02:00', '2026-12-25T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/2026-12-021-1.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ramon2027/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל אורן, הר שוקף, ימין אורד', 'שישיטרייל על מסלול קלאסי ומפנק שעובר בין נחל אורן, הר שוקף, הר ערקן וימין אורד – שילוב מדויק של סינגלים ירוקים בתוך החורש, עליות שידאגו לחמם אותנו היטב ונופים פתוחים של חורף כרמלי אמיתי.כמו תמיד – חלוקה לקבוצות לפי מרחקים וקצבים בליווי מאמן צמוד, ובסיום פריסה משותפת ומחממת.

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 1.5 ליטר)

מיקום⛰: חניון נחל אורן , לינק לנקודת מפגש בווייז: 

בסיום: 🍻🍺 פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			https://waze.com/ul/hsvbf5gqhd

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal_Oren__Fast_Trekking.gpx

        
		🏔 +16K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal_Oren__Short.gpx

        
		🏔 +19.5K/75', 'אילן פריש', '2026-12-18T06:15:00+02:00', '2026-12-18T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-12-26-10-56-02-1.jpg', '', 'https://waze.com/ul/hsvbf5gqhd', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-fast-trekking-6d34d46","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal_Oren__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-short-8b57000","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal_Oren__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-long-52ff52a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal_Oren__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/oren-shokef/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין קובי ויער ביתר', 'שישיטרייל בשלהי המערכת החורפית הנוכחית, ריצה קרירה בעין קובי, יער ביתר, נחל רפאים, שמורת הרי יהודה, שביל ישראל. כמו תמיד חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 1.5 ליטר)

מיקום⛰: חניון עין קובי, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			https://waze.com/ul/hsv8urp7wr

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi__Fast_Trekking.gpx

        
		🏔 +16K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi__Short.gpx

        
		🏔 +19.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
	', 'אילן פריש', '2026-12-11T06:15:00+02:00', '2026-12-11T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-02-07-09-58-06.jpg', '', 'https://waze.com/ul/hsv8urp7wr', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kobi-short-3988c7f","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kobi-long-2d290e4","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/ein-kobi-long-f550e0b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/beitar-kobi/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל יתלה, הר הרוח', 'נר ראשון של חנוכה 🕎 עם חורף אמיתי! מה צריך יותר מזה? נחל יתלה, הר הרוח ושלל חורבות באיזור נטף ... הפעם עם טיפוס מכובד. חלוקה לקבוצות לפי מרחקים/קצבים. שילוב של שבילים לבנים, סינגלים מאתגרים וגם קצת בוץ, בכל זאת חורף ⛈️

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אברהם🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון הר הרוח, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			https://bit.ly/449CLaQ

        
		המסלולים :
🏔 +12K/850D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Yitla__Fast_Trekking.gpx

        
		🏔 +15.5K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Yitla__Short.gpx

        
		🏔 +18.5K/900D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
	', 'אילן פריש', '2026-12-04T06:15:00+02:00', '2026-12-04T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2023-02-03-11-00-55.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/yitla-fast-trekking-27d715b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Yitla__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/yitla-fast-trekking-f294a92","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Yitla__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/yitla-fast-trekking-b556735","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Yitla__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/yitla/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הר עוזרר, מבוא חורון', 'פותחים את הסופ"ש בשבילים הירוקים והמרהיבים של מבוא חורון והר עוזרר! 🌿⛰️ שישיטרייל של נופים פתוחים לעמק איילון, סינגלים זורמים, עליות שבונות אופי והחבר''ה הכי טובים שיש. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. מוכנים לטעום קצת שטח אמיתי?

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ אתי🏃‍♀️ אברהם
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: כניסה למבוא חורון, לינק לנקודת מפגש בווייז: 

בסיום: 🍻🍺פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			http://bit.ly/3QIFiDR

        
		המסלולים :
🏔 +13.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mevo_Horon__FT.gpx

        
		🏔 +16.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mevo_Horon__Short.gpx

        
		🏔 +19K/700D, ריצה בקצב מהיר, תיא', 'אילן פריש', '2026-11-20T06:15:00+02:00', '2026-11-20T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-01-30-10-53-19.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mevo-horon-long-5309d7c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mevo_Horon__FT.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mevo-horon-long-c182618","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mevo_Horon__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mevo-horon-long-749c669","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mevo_Horon__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ozrar-horon/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בר גיורא, נס הרים, מטע', 'שישיטרייל בלב הרי יהודה (אזור בר גיורא, נס הרים ומושב מטע), עליות משמעותיות, ירידות טכניות ותוואי שטח מגוון. המסלולים עוברים בתוך חורש ירוק לאורך נחל דולב, ומשלבים פנינות טבע והיסטוריה מרהיבות כמו המבצר העתיק ונקודת התצפית של חורבת עיתאב. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ אברהם
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון לילה בר גיורא , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			https://waze.com/ul/hsv8uw25m5

        
		המסלולים :
🏔 +13.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Giora__Fast_Trekking.gpx

        
		🏔 +16K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לח', 'אילן פריש', '2026-11-13T06:15:00+02:00', '2026-11-13T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-12-19-10-13-22.jpg', '', 'https://waze.com/ul/hsv8uw25m5', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/nahal-dolev-long-f0a14dd","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Giora__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/bar-giora-fast-trekking-ee30bcf","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Giora__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/bar-giora-short-6b9118c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Giora__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/bar-giora-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין ראפה, שואבה', 'שישיטרייל חורפי? אולי הפעם זה יקרה.. עין ראפה, הר טייסים, גבעת יערים ושואבה. שבילים לבנים ו/או סינגלים מאתגרים. חלוקה לקבוצות תהיה לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד. טבילה בעין לימון לאמיצים ופריסה שלנו בסיום 🥘

מתי⏰: 05:45 התכנסות. 06:00 תזוזה לאחר תדריך. שימו ❤
מאמנים :   🏃‍♀️ אברהם🏃‍♀️ אתי🏃‍♀️ אילן
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰:מעיין עין לימון, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			https://waze.com/ul/hsv8uygs3w

        
		המסלולים :
🏔 +14K/350D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			EinRafa-Fast-Trekking.gpx

        
		🏔 +17K/400D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			EinRafa-Short.gpx

        
		🏔 +19.5K/650D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן
', 'אילן פריש', '2026-11-06T06:15:00+02:00', '2026-11-06T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-08-21-09-04-12.jpg', '', 'https://waze.com/ul/hsv8uygs3w', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinRafa-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinRafa-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinRafa-Tayasim-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/שישיטרייל-עין-ראפה-שואבה/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - חוף הכרמל, שביל ישראל', 'חוזרים להרגיש את הכרמל עם הגשמים הראשונים של החורף. יער עופר, כרם מהרל, ניר עציון וגם עין הוד. חלוקה ל3 קבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן בלבד. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון אטא-טורק, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פריסה שלנו כמיטב המסורת (ויש גם את עגלת הקפה)
		
			https://waze.com/ul/hsvbcexbu2

        
		המסלולים :
🏔 +12.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Fast_Trekking.gpx

        
		🏔 +16K/500D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Short.gpx

        
		🏔 +20.5K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Long.gpx

        
	', 'אילן פריש', '2026-10-30T06:15:00+02:00', '2026-10-30T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-06-119-09-13-16.jpg', '', 'https://waze.com/ul/hsvbcexbu2', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/ataturk-long-666f8bd","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Fast_Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/hof-carmel-fast-trekking-77638f7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/hof-carmel-short-beb02a8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-carmel-int/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - סנסן, נחל צרצר', 'נקבל את החורף (ואולי אפילו קצת גשם..) במטע, נחל צרצר, הר חנות ושמורת סנסן. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים ועד לסינגלים מאתגרים.

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אברהם 🏃‍♀️ אילן🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניית חורבת חנות, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺פריסה משותפת! אנחנו דואגים לעיקר ❣️– מוזמנים באהבה להביא תוספות/פינוקים
		
			https://waze.com/ul/hsv8umkzvh

        
		המסלולים :
🏔 +13.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hanot__Fast_Trekking.gpx

        
		🏔 +16.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hanot__Short.gpx

        
		🏔 +19K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hanot__Long', 'אילן פריש', '2026-10-16T06:15:00+02:00', '2026-10-16T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-06-26-09-52-06.jpg', '', 'https://waze.com/ul/hsv8umkzvh', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-long-7c66026","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot__Fast_Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-long-c7e8478","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot__Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/sansan-long-d9caed0","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot__Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-mata/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - מבשרת ציון', 'שישיטרייל בסובב מבשרת. עינות תלם, עין נקופה, נעבור גם בשביל תש"ח, אנדרטת הצבי ישראל והר אחירם. כמו תמיד נצא לשטח עם 3 קבוצות לאחר חלוקה לפי מרחקים/קצבים. כולל פסט טרקינג. כל קבוצה בליווי מאמן.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אברהם 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון עמק הארזים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה אלורו במוצא
		
			https://waze.com/ul/hsv9hbm5nd

        
		המסלולים :
🏔 +13.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Arazim__Fast_Trekking.gpx

        
		🏔 +16.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Arazim__Short.gpx

        
		🏔 +19K/650D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Arazim__Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיא', 'אילן פריש', '2026-10-09T06:15:00+02:00', '2026-10-09T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/new.jpg', '', 'https://waze.com/ul/hsv9hbm5nd', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/arazim-long-c42075e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Arazim__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/arazim-long-943a12a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Arazim__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mevaseret-long-1fa2515","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Arazim__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-mevaseret/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - סטף, עין כרם', 'בשישיטרייל של ערב סוכות נחזור לסינגלים של הסטף, שכונת עין כרם, הר חרת וגם טיפוס להר הרצל למהירים שביננו. שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. חג שמח 😊

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק 🏃‍♀️ אילן 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון סטף עליון , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פינוקים בקפה סטף
		
			https://waze.com/ul/hsv8uz2e1j

        
		המסלולים :
🏔 +13.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Fast Trekking.gpx

        
		🏔 +16K/640D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Short.gpx

        
		🏔 +19K/800D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Long.gpx

      ', 'אילן פריש', '2026-09-25T06:15:00+02:00', '2026-09-25T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-04-24-10-24-03.jpg', '', 'https://waze.com/ul/hsv8uz2e1j', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-fast-trekking-a78e17c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-short-0a73de6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-mt-herzl-long-7f100b7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/sataf-karem-harat/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - רמות מנשה, נחל גחר', 'קצת לפני יום כיפור. ריצה שהיא טבע נטו 🏃‍♂️🌿 מנת אדרנלין של שקט ונוף.  עליות מאתגרות בתוך חורש ים-תיכוני סבוך, ירידות טכניות וסינגלים פתלתלים לצד נחל גחר. זט קלת הפנים ברמות מנשה  . 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי צמוד שלנו.  

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר). 

מיקום⛰: חניון חרובים, נחל השופט, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 מיטלוש, עגלת קפה מומלצת בקיבוץ רמות מנשה🍸 
		
			https://waze.com/ul/hsvbcwvm8y

        
		המסלולים :
🏔 +14K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			HazoreaGahar__Fast_Trekking.gpx

        
		🏔 +17.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			HazoreaGahar__Short.gpx

        
		🏔 +20.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			', 'אילן פריש', '2026-09-18T06:15:00+02:00', '2026-09-18T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-02-27-09-32-06.jpg', '', 'https://waze.com/ul/hsvbcwvm8y', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hazorea-gahar-fast-trekking-5b1c101","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/HazoreaGahar__Fast_Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hazorea-gahar-09b4f28","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/HazoreaGahar__Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hazorea-gahar-short-4fc193e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/HazoreaGahar__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-menashe/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - מסילת ציון, אשתאול, בית מאיר', 'רגע לפני שמתיישבים לשולחן החג, אנחנו נפגשים לריצת שטח בין בית מאיר, יער אשתאול ומסילת ציון. שילוב מעולה של שבילים פתוחים וסינגלים טכניים מאתגרים, במזג אוויר של סוף הקיץ. כרגיל, מתחלקים ל-3 קבוצות קצב בהובלת המאמנים, כולל קבוצת Fast Trekking. ובסיום? מרימים כוסית לשנה החדשה! האלכוהול עלינו 🥂 – אתם מוזמנים לפנק בנשנושים 🥨🍉 מחכים לכם על השביל! ✨

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אתי 🏃‍♀️ אילן 🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: אנדרטת מח"ל , לינק לנקודת מפגש בווייז: 
בסיום: מרימים כוסית לשנה החדשה! האלכוהול עלינו 🥂 
		
			https://waze.com/ul/hsv8uuyv1s

        
		המסלולים :
🏔 +12K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mahal – Fast Trekking.gpx

        
		🏔 +15K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mahal – Short.', 'אילן פריש', '2026-09-11T06:15:00+02:00', '2026-09-11T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2024-10-25-09-36-11.jpg', '', 'https://waze.com/ul/hsv8uuyv1s', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mahal-fast-trekking-e32c51a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mahal-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mahal-short-0777d5c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mahal-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mahal-long-faa453e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mahal-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/mesilat-zion/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'ריצת סליחות בירושלים', 'להקשיב לפעימות של ירושלים | ריצת סליחות
 עונת הסליחות של אלול ותשרי קוראת לנו לעלות ירושלימה. עבורנו, זו לא עוד ריצה – זהו מסע התבוננות שנע בין הגוף לנפש, דרך הרגליים, הדופק והנשמה. את הריצה יוביל אברהם דייטש, נפתח בגבעת רם הפתוחה מול הכנסת ומוזיאון ישראל, נחמוק אל הסמטאות הציוריות ובתי הכנסת הנסתרים של נחלאות, נחצה את שוק מחנה יהודה התוסס, ונרד אל לב ליבן של שכונות ילדותו – כיכר השבת ומאה שערים. בין קולות התפילה לפסיעות הלילה והזריחה, נתבונן פנימה בדרך שונה, חיה ומחוברת. 
הצטרפו אלינו למסע שכולו חוויה, זיכרון והתחדשות. 
📌 הריצה תשולב בעצירות, סיפורי המקומות והסברים מעניינים, בהובלת אברהם דייטש. 📌 משך הריצה בין שעתיים לשלוש 📌 למעונינים בעוד "זמן רגליים" נאריך את הריצה ב6 קמ לקראת סיומה.

מתי⏰: 04:15 התכנסות. 04:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אברהם 🏃‍♀️ אתי 🏃‍♀️ אילן
מה להביא🎒🥾🧢👕: את עצמכם, בגדי ספורט, נעלי כביש (!!)  וכמות מים 🍼 מספקת לריצה.  (לפחות ליטר)

מיקום⛰: חניון מוזי', 'אילן פריש', '2026-09-04T06:15:00+02:00', '2026-09-04T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/jerusalem-city-by-sunset.jpg', '', 'https://waze.com/ul/hsv9hc064k', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/9-55-31-da55573","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Selichot_.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/9-55-31-538d1b6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Selichot__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/selichot/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - יקב פלאם, נחל כסלון', 'שישטרייל של סוף החופש הגדול. עם המסלולים הקלאסיים של יער הקדושים ונחל כסלון. כרגיל החלוקה לקבוצות תהיה לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.  בסיום הפעילות נתכנס כולנו ביקב לטעימות ופינוקים של יין קר באדיבות גולן פלאם 🍷🍾🧀 עם הנחות לרכישה למעונינים. 

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אתי 🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: יקב פלאם , לינק לנקודת מפגש בווייז: 
בסיום: פינוק אמיתי! טעימות של גבינות ויין ביקב פלאם 🍷🍾🧀
		
			https://waze.com/ul/hsv8uubckc

        
		המסלולים :
🏔 +12K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Flam__Fast_Trekking.gpx

        
		🏔 +15K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Flam__Short.gpx

        
		🏔 +18K/800D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כא', 'אילן פריש', '2026-08-28T06:15:00+02:00', '2026-08-28T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_3728-scaled.jpeg', '', 'https://waze.com/ul/hsv8uubckc', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/flam-fast-trekking-22be955","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Flam__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/flam-fast-trekking-4fad764","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Flam__Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/flam-short-0a4666e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Flam__Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/flam-winery/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - רמת רזיאל', 'שישיטרייל באיזור רמת רזיאל, גבעת יערים, עין ראפה וכמובן שמורת הר טייסים 🛩️. כמו תמיד שילוב של שבילים לבנים וסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ איילת 🏃‍♀️ אברהם 🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: כניסה לשמורת הר טייסים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה עמית במסילת ציון
		
			https://bit.ly/4mJk08z

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Fast Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Short.gpx

        
		🏔 +19K/650D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלולים יש לעקוב אחר העמו', 'אילן פריש', '2026-08-21T06:15:00+02:00', '2026-08-21T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-05-08-09-47-57.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-fast-trekking-72fe6f9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Fast-Trekking-2.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-short-5c376f6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-long-5c7a3b8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ramat-raziel/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נס הרים, בר גיורא', 'ריצה קיצית ביער ביתר, הר גיורא, נחל קטלב, דיר-א-שיח. ועוד. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:15 התכנסות. 05:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ יואב 🏃‍♀️ אברהם
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: חניון נס הרים (בר בהר לשעבר) , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת הקפה בחניון נס הרים
		
			https://waze.com/ul/hsv8uw14em

        
		המסלולים :
🏔 +13.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Bahar__Fast_Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Bahar__Short,gpx

        
		🏔 +19K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Bahar__Long.gpx

        
		שימו לב! 
על מנת לצפות בתיא', 'אילן פריש', '2026-08-14T06:15:00+02:00', '2026-08-14T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-07-04-09-23-43.jpg', '', 'https://waze.com/ul/hsv8uw14em', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/bar-bahar-short-6bd4bf5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Bahar__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/bar-bahar-short-0b1bc7c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Bahar__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/bar-bahar-short-572609b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Bahar__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/bar-giora/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הכרמל, עין קדם', 'בשישיטרייל הקרוב נפגש באחד האזורים הכי יפים ומרעננים בכרמל – עין קדם והסביבה! 🌲✨הפעם נקצר מעט מרחקים ונתאים את המסלול הקצר גם למשפחות ולילדים! הליכה/ריצה חווייתית בטבע, וכמובן – טבילה מרעננת בנקבה ובבריכות של עין קדם! 🌊🏊‍♂️

מתי⏰: 05:20 התכנסות. 05:30 תזוזה לאחר תדריך. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰:פארק מונהיים, טירת הכרמל, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פריסה וכיבוד קל. נשמח שכל משפחה/רץ יביאו משהו קטן וטעים לטובת הפריסה המשותפת (פירות, נשנושים, עוגה וכד'').
		
			https://waze.com/ul/hsvbf7gxc5

        
		המסלולים :
🏔 +4.5K/200D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kedem__Fast_Trekking.gpx

        
		🏔 +13K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kedem__Short.gpx

        
		🏔 +16.5K/700D, ר', 'אילן פריש', '2026-08-07T06:15:00+02:00', '2026-08-07T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-07-25-10-23-31.jpg', '', 'https://waze.com/ul/hsvbf7gxc5', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kedem-long-abb4353","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kedem__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kedem-long-8118654","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kedem__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/tiratcarmel-long-b60d03a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kedem__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-carmel-einkedem/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל כפירה, ריצת ליל ירח 🌜', 'הר הרוח, נטף, נחל יתלה, שיא הקיץ מזמין אותנו לשישיטרייל עם ירח מלא! ריצת חוויה לילית שתסתיים מעט לאחר הזריחה. שילוב של מסלולים טכנים עם שבילים לבנים. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. (כולל קבוצת fast trekking) התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 03:15 התכנסות. 03:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ אילן 🏃‍♀️ איילת
מה להביא (1): כמות מים 🚰  מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)
מה להביא (2): חובה להגיע עם פנס ראש 🔦

מיקום⛰: חניון הר הרוח, לינק לנקודת מפגש בווייז: 
בסיום:  🥗🥃 : נעשה פריסה. שתיה ואוכל מעשה ידינו.
		
			https://bit.ly/449CLaQ

        
		המסלולים :
🏔 +13K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kfira – Fast Trekking.gpx

        
		🏔 +16K/620D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kfira – Short.gpx

        
		🏔 +19K/800D, ריצה בקצב מהיר, תיאור מסלול:
		
		', 'אילן פריש', '2026-07-31T06:15:00+02:00', '2026-07-31T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2023-09-01-07-59-30.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kfira-fast-trekking-328e5d4","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kfira-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kfira-short-57e5cb9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kfira-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kfira-long-6fae4e7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kfira-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/kfira-moon-run-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'מוצאי ט באב - ריצה אורבנית בירושלים', 'יש ימים שבהם לרוץ בירושלים זה ספורט, ויש לילות שבהם זו חוויה כמעט מיסטית. מוצאי תשעה באב הוא בדיוק לילה כזה.
התזמון של הריצה הזו אינו מקרי. אנחנו יוצאים לדרך ברגע המדויק שבו העיר עוברת מאבלות לנחמה, מהתכנסות פנימה לתנועה קדימה. כשהרגליים פוגשות את האספלט והאבנים העתיקות, אנחנו לא רק עוברים בין תחנות היסטוריות – אנחנו רצים דרך הסיפור של ירושלים על ההיסטוריה, הדתות, הרב תרבותיות וההשראה שהיא טומנת בחובה. נטפס לתצפית מדהימה בהר הזיתים  ונעצור קצת לשאוף אויר הרים צלול כיין. נעבור בכתף הינום, הגשר התלוי, קרדו, מצפה הכותל, כנסיית גת שמנים. ועוד ועוד.... 
📌 הריצה תשולב בעצירות, סיפורי המקומות והסברים מעניינים, בהובלת אברהם דייטש. 📌 משך הריצה בין שעתיים לשלוש 📌 למעונינים בעוד "זמן רגליים" נאריך את הריצה ב6 קמ לקראת סיומה, לכיוון מערב העיר

מתי⏰: יום חמישי, 23/7/26 21:15 התכנסות. 21:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אברהם 🏃‍♀️ אילן 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: את עצמכם, בגדי ספורט, נעלי כביש (', 'אילן פריש', '2026-07-23T06:15:00+02:00', '2026-07-23T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/img656921.jpg', '', 'https://waze.com/ul/hsv9h9x30w', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/tue-21-jul-2026-17-49-4640f03","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/ירושלים_עתיקה-מגזרים.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/tue-21-jul-2026-17-50-f40b666","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/ארוך__ירושלים_עתיקהמגזרים.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/jerusalem-run/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - סטף, צובה, סינגל רפא', 'חוזרים לסטף, צובה והסינגלים של עין רפא. הפעם מזוויות קצת שונות. שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ אילן 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: חניון סטף עליון , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פינוקים בקפה סטף
		
			https://waze.com/ul/hsv8uz2e1j

        
		המסלולים :
🏔 +13.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			SatafRafa__Fast_Trekking.gpx

        
		🏔 +16.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			SatafRafa__Short.gpx

        
		🏔 +19K/600D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			SatafRafa__Long.gpx

        
		שימו לב! 
על מנת לצפות בתיאור המסלולים יש לעקו', 'אילן פריש', '2026-07-17T06:15:00+02:00', '2026-07-17T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2026-07-11-at-19.18.48.jpeg', '', 'https://waze.com/ul/hsv8uz2e1j', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/uploaded-route-267f4cc","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/SatafRafa__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/uploaded-route-d164f41","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/SatafRafa__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/uploaded-route-6285e6b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/SatafRafa__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/sataf-rafa/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - אבן ספיר, שבילי המעיינות', 'בשישיטרייל הקרוב נבקר בעין עוזי, עין איתמר, עין לבן 💦 טבילה והתרעננות חובה 😆  המסלולים כמו תמיד עם שילוב של שבילים לבנים, סינגלים מאתגרים וקצת מקטעי כביש. חלוקה לקבוצות לפי מרחקים וקצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: אבן ספיר, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺יד קנדי, בר הר
		
			http://bit.ly/3SvlS6h

        
		המסלולים :
🏔 +13K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Aminadav – Fast Trekking.gpx

        
		🏔 +16K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Aminadav – Short.gpx

        
		🏔 +19K/750D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Aminadav – Long.gpx

        
		
.
שימו לב! 
על מנת', 'אילן פריש', '2026-07-10T06:15:00+02:00', '2026-07-10T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2026-07-06-at-16.46.08.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/suuntoapp-trailrunning-2023-12-08t04-05-04z-2d2c839","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Aminadav-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/suuntoapp-trailrunning-2024-06-21t02-32-41z-3083202","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Aminadav-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/suuntoapp-trailrunning-2024-06-21t02-32-41z-a1cb608","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Aminadav-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/evensapir/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - יער הקדושים, הר כרמילה', 'הקיץ כאן כדי להשאר, הפעם עם המסלולים הקלאסיים של יער הקדושים ונחל כסלון. עם טיפוס מכובד בכל מסלול! כרגיל החלוקה לקבוצות תהיה לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים ועד לסינגלים מאתגרים.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אברהם 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניית יקב פלאם, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺קפה עמית, מסילת ציון
		
			https://waze.com/ul/hsv8uubckc

        
		המסלולים :
🏔 +115K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Flam_Fast_Trekking.gpx

        
		🏔 +14.5K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Flam__Short.gpx

        
		🏔 +17.5K/750D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Flam__Long.gpx

        
		
.
שימו לב! 
', 'אילן פריש', '2026-07-03T06:15:00+02:00', '2026-07-03T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2026-06-20-at-15.50.04.jpeg', '', 'https://waze.com/ul/hsv8uubckc', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/flam-fast-trekking-5c04925","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Flam_Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/flam-short-c2890d4","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Flam__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/flam-long-06964dc","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Flam__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/mata-661/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - מטע, נחל צרצר', 'ריצה קיצית במטע, נחל צרצר, הר חנות ושמורת סנסן. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים ועד לסינגלים מאתגרים.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אברהם 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניית חורבת חנות, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺פוד טראק של איתיאלה במושב מטע, טעים!
		
			https://waze.com/ul/hsv8umkzvh

        
		המסלולים :
🏔 +13.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hanot__Fast_Trekking.gpx

        
		🏔 +16.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hanot__Short.gpx

        
		🏔 +19K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hanot__Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלולים יש', 'אילן פריש', '2026-06-26T06:15:00+02:00', '2026-06-26T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2024-09-27-11-12-51.jpg', '', 'https://waze.com/ul/hsv8umkzvh', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-long-7c66026","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-long-c7e8478","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/sansan-long-d9caed0","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/mata/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - דרום הכרמל', 'תחילת הקיץ בדרום הכרמל, בית אורן, בקעת אלון, הר שוקף ועוד. כמו תמיד טיפוס מכובד עם שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤ לשעה
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אברהם 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: חניון רקית, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בחניון אטאטורק
		
			https://waze.com/ul/hsvbfhex8n

        
		המסלולים :
🏔 +12.5K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Fast Trekking.gpx

        
		🏔 +15.5K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Short.gpx

        
		🏔 +18.5K/750D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Long.gpx

        
		
.
שימו לב! 
על', 'אילן פריש', '2026-06-19T06:15:00+02:00', '2026-06-19T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2024-11-15-09-15-48.jpg', '', 'https://waze.com/ul/hsvbfhex8n', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-fast-trekking-b7da666","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Fast-Trekking-2.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-long-fa1839c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Short-2.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-short-cf8d8c6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Long-2.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/carmel-darom/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - יער ביתר, עין קובי', 'שישיטרייל בעין קובי, יער ביתר, נחל רפאים, שמורת הרי יהודה, שביל ישראל. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון עין קובי, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בעגלת הקפה של אתיאלה, מטע
		
			https://waze.com/ul/hsv8urp7wr

        
		המסלולים :
🏔 +12K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi – Fast Trekking.gpx

        
		🏔 +15K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi – Short.gpx

        
		🏔 +18K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלול', 'אילן פריש', '2026-06-12T06:15:00+02:00', '2026-06-12T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-10-10-09-33-58.jpg', '', 'https://waze.com/ul/hsv8urp7wr', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kobi-short-3988c7f","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/kobi-long-2d290e4","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/ein-kobi-long-f550e0b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/kobi-beitar/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נס הרים ונחל דולב', 'שישיטרייל של עונת מעבר בנס הרים, נחל דולב, מחסיה והר יעלה. שילוב של שבילים לבנים וסינגלים מאתגרים.

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אברהם 🏃‍♀️ אתי🏃‍♀️ 
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: מתחם בר בהר (לשעבר) , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 בייקרי פטיסרי במושב נס הרים...
		
			https://waze.com/ul/hsv8uw14em

        
		המסלולים :
🏔 +13K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Dolev – Fast Trekking.gpx

        
		🏔 +15.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Dolev – Short.gpx

        
		🏔 +18.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Dolev – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלולים יש לעקוב אחר העמוד שלנו באפליקציית AllTrails , כאן 👈 http', 'אילן פריש', '2026-05-29T06:15:00+02:00', '2026-05-29T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-08-15-10-02-16.jpg', '', 'https://waze.com/ul/hsv8uw14em', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-dolev-short-d6723e7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Dolev-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/dolev-long-cda7217","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Dolev-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/dolev-long-ca43108","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Dolev-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-nes-harim-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - תרום, אשתאול', 'שישיטרייל הקרוב הופך בעצם לחמישי-טרייל בגלל חג שבועות. נרוץ על סינגל תרום, יער אשתאול ויער צרעה.  הרבה מקטעים טכניים בשילוב שבילים לבנים. כמו תמיד החלוקה לקבוצות תהיה לפי מרחקים קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: תחנת סונול "הנשיא" ליד מושב תעוז , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אישלחם במושב תעוז... יאמי
		
			https://waze.com/ul/hsv8ugu5rz

        
		המסלולים :
🏔 +13.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			TaozEshtaolFast_Trekking.gpx

        
		🏔 +16.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			TaozEshtaolShort.gpx

        
		🏔 +19.5K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			TaozEsh', 'אילן פריש', '2026-05-21T06:15:00+02:00', '2026-05-21T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-02-28-10-10-28.jpg', '', 'https://waze.com/ul/hsv8ugu5rz', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/taoz-eshtaol-short-d78dcad","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/TaozEshtaolFast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/taoz-eshtaol-long-91e9f04","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/TaozEshtaolShort.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/taoz-long-1efecb8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/TaozEshtaolLong.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/tarom-eshtaol/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין ראפה והר טייסים', 'שישיטרייל של תחילת הקיץ באזור עין ראפה, הר טייסים, גבעת יערים ושואבה. שבילים לבנים ו/או סינגלים מאתגרים. חלוקה לקבוצות תהיה לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. טבילה בעין לימון לאמיצים ועגלת הקפה "ילדתי שלי" בסיום 🥘

מתי⏰: 05:45 התכנסות. 06:00 תזוזה לאחר תדריך. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ אתי🏃‍♀️ אילן
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰:מעיין עין לימון, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 "ילדתי שלי" בעין ראפה. 
		
			https://waze.com/ul/hsv8uygs3w

        
		המסלולים :
🏔 +14K/350D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			EinRafa-Fast-Trekking.gpx

        
		🏔 +17K/400D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			EinRafa-Short.gpx

        
		🏔 +19.5K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			EinRafa-Tayasi', 'אילן פריש', '2026-05-08T06:15:00+02:00', '2026-05-08T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-07-18-08-43-41.jpg', '', 'https://waze.com/ul/hsv8uygs3w', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinRafa-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinRafa-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinRafa-Tayasim-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-rafa-tayasim/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל אורן, הר ערקן', 'שישיטרייל של תחילת הקיץ באיזור בית אורן ודרום הר הכרמל . נבקר בשביל ישראל, הר ערקן, הר שוקף, כפר הנוער ימין אורד ועוד. 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים. כל קבוצה בליווי מאמן.

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ איילת🏃‍♀️ אברהם
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון נחל אורן , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת קפה של אטאטורק, ליד מרכז מירב
		
			https://waze.com/ul/hsvbf5gqhd

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Oren – Fast Trekking.gpx

        
		🏔 +16K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Oren – Short.gpx

        
		🏔 +19.5K/750D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Oren – Long.gpx

        
		
.
שי', 'אילן פריש', '2026-05-01T06:15:00+02:00', '2026-05-01T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-04-18-09-59-12.jpg', '', 'https://waze.com/ul/hsvbf5gqhd', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-fast-trekking-6d34d46","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Oren-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-short-8b57000","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Oren-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-long-52ff52a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Oren-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/carmel-south-oren/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - כרם מהרל ודרום הכרמל', 'כשהראש עמוס והחדשות לא נרגעות, אנחנו מחפשים את הפינות שמאפשרות לנו פשוט לנשום. בשישיטרייל הקרוב נצפין מעט ליער עופר ולכרם מהרל – אי של שקט יחסי, רחוק מההמולה ובמרחק נגיעה מהירוק הכי עמוק שיש. ניקח לעצמנו בוקר של ניתוק הכרחי ונטעין מצברים. כמו תמיד החלוקה לקבוצות תהיה לפי מרחקים קצבים.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ יואב🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון הזיתים, יער עופר. , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פוד טראק בחניון אטאתורק, לפי הנוהל …
		
			https://waze.com/ul/hsvbcet797

        
		המסלולים :
🏔 +12.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kerem Maharal – Fast trekking.gpx

        
		🏔 +15.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן 

        
		קובץ GPX:
		
			Kerem Maharal – Short.gpx

        
		🏔 +18.5K/650D, ר', 'אילן פריש', '2026-04-10T06:15:00+02:00', '2026-04-10T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-12-26-10-56-03-1.jpg', '', 'https://waze.com/ul/hsvbcet797', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/maharal-fast-trekking-0668e20","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kerem-Maharal-Fast-trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/maharal-short-88ef51f","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kerem-Maharal-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/maharal-long-e0b60d9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kerem-Maharal-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/south-carmel-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל מדברי - חוד עקב', 'בימים שבהם הכותרות לא מפסיקות לצעוק, המדבר נשאר אותו מדבר. הוא לא קורא פושים, הוא לא מתרגש מכותרות, והוא מחכה לנו בדיוק עם אותה עוצמה שקטה. הפעם שישיטרייל בשדה בוקר מקבל משמעות כפולה של חירות: גם בריחה מהרעש של "המצב", וגם ניצול של חלון הזדמנויות שהולך ונסגר כאשר האביב מאחר להגיע. נחליף את החרדות של השבוע בעייפות הטובה של השרירים. טיפוס לחוד עקב, טבילה בעין עקב, אסקפיזם מושלם
כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: חוה"מ פסח, שישי מוקדם בבוקר, 3/4 , 06:15 התכנסות. 06:30 תזוזה לאחר תדריך
מיקום⛰: חניון הסרפנטינות, שדה בוקר, לינק לנקודת מפגש בווייז:  
		
			https://waze.com/ul/hsv2xrqyes

        
		◀ מה להביא (1) : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 3 ליטר!
◀ מה להביא (2): מטעמים מעשה ידיכם לפריסה בסיום או סתם משהו לנשנש... 
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ17 ועד 25קמ עם קטעים טכניים, ', 'אילן פריש', '2026-04-03T06:15:00+02:00', '2026-04-03T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2022-11-11-11-30-00.jpg', '', 'https://waze.com/ul/hsv2xrqyes', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/akev-17k-415585b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Akev__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/akev-20k-23937b4","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Akev__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/akev-23k-b0ab42f","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Akev__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/akev/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - דרום הכרמל', 'סוגרים את הטלוויזיה, רוכסים את מעיל הגשם. בשישיטרייל הקרוב אנחנו מחליפים את הדיבורים על ''המצב'' בדופק גבוה ואוויר הררי קריר. המסלול: השלוחות המרהיבות של כרם מהרל, ניר עציון ועין הוד. איזורים כמעט נטולי התראות...חוויה חורפית עם תחילת האביב. 100% טבע שיטעין אתכם לכל השבוע. חלוקה לקבוצות לפי מרחקים/קצבים. שילוב של שבילים לבנים וסינגלים מאתגרים. בואו לרוץ, השאר כבר יסתדר.

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון אטא-טורק, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת קפה אטא-טורק (בשאיפה שתהיה פתוחה)
		
			https://waze.com/ul/hsvbcexbu2

        
		המסלולים :
🏔 +12.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Fast_Trekking.gpx

        
		🏔 +16K/500D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קו', 'אילן פריש', '2026-03-27T06:15:00+02:00', '2026-03-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-12-26-10-56-02.jpg', '', 'https://waze.com/ul/hsvbcexbu2', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/ataturk-long-666f8bd","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/hof-carmel-fast-trekking-77638f7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/hof-carmel-short-beb02a8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/south-carmel/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עמיקם, פארק אלונה', 'חייבים להמשיך עם השגרה  עד כמה שניתן . דווקא עכשיו, כשהחדשות לא עוצרות, אנחנו יוצאים לרגע של שקט בתוך הירוק האינסופי של פארק אלונה. בשישיטרייל הקרוב אנחנו מחליפים את רעשי הרקע בנשימות עמוקות ובצעדים על השבילים הכי יפים מסביב לעמיקם. בואו להטעין מצברים ב''טוסקנה הישראלית''. 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי צמוד שלנו.

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ איילת🏃‍♀️ אתי
מה להביא🎒: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר). 

מיקום⛰: חניון מי קדם, פארק אלונה, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה בלוט, עגלת קפה מומלצת בכניסה לעמיקם🍸 
		
			 https://waze.com/ul/hsvbchw6vj

        
		המסלולים :
🏔 +15.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Amikam__Fast_Trekking

        
		🏔 +18.5K/500D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Amikam__Short', 'אילן פריש', '2026-03-20T06:15:00+02:00', '2026-03-20T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-03-13-09-31-52.jpg', '', 'https://waze.com/ul/hsvbchw6vj', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/amikam-short-988682e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Amikam__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/amikam-long-425a720","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Amikam__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/amikam-round-20km-9953f05","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Amikam__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/amikam/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל בגלבוע', 'מועדון WeTrail מזמין את קהילת רצי השטח (וגם את אלה שמעדיפים לשלב הליכה וריצה) לחוויית ריצה אביבית בגלבוע. נבקר בהר ברקן, העמק הנעלם, שביל האירוסים המפורסם ועוד מקומות יחודיים. כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: יום שישי מוקדם בבוקר, 13/3/26 , 06:00 התכנסות. 06:15 תזוזה לאחר תדריך
מיקום⛰:  מצפור הר ברקן. לינק לנקודת מפגש בווייז:
		
			 https://waze.com/ul/hsvc0vwr6r

        
		◀ מה להביא : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 לפחות 2 ליטר! וגם להגיע עם כמות מספקת של אוכל לריצה.
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ12 ועד 21קמ עם קטעים טכניים, עליות וירידות מאתגרות (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות!
◀  המשתתפים יחולקו ל3 קבוצות שינועו בליווי מאמנים בלבד! שכמובן גם ידריכו ויתנו טיפים מועילים. החל מקבוצת Fast Trekking שבעיקר הולכת מהר וגם קצת רצה, ועד למהירים מבינכם שרצ', 'אילן פריש', '2026-03-13T06:15:00+02:00', '2026-03-13T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2024-03-15-14-44-18.jpg', '', 'https://waze.com/ul/hsvc0vwr6r', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/gilboa-fast-trekking-5d48964","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Gilboa__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/gilboa-short-7bdaa10","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Gilboa__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/gilboa-short-552bc8d","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Gilboa__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-gilboa/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - רמות מנשה, נחל גחר', '🔐התחברות

					

ריצה שהיא טבע נטו 🏃‍♂️🌿 מנת אדרנלין של שקט ונוף.  עליות מאתגרות בתוך חורש ים-תיכוני סבוך, ירידות טכניות וסינגלים פתלתלים לצד נחל גחר. רמות מנשה בשיא יופיין – שילוב מושלם של אדמה לחה, צל עצי אלון ומרחבים ירוקים. 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי צמוד של מאמנים.  

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ יואב🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר). 

מיקום⛰: חניון חרובים, נחל השופט, לינק לנקודת מפגש בווייז: 

בסיום: 🍻🍺 מיטלוש, עגלת קפה מומלצת בקיבוץ רמות מנשה🍸 

https://waze.com/ul/hsvbcwvm8y

המסלולים :

🏔 +14K/450D, פסט טרקינג, תיאור מסלול:

לחצו כאן

קובץ GPX:

HazoreaGahar__Fast_Trekking.gpx

🏔 +17.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:

לחצו כאן

קובץ GPX:

HazoreaGahar__Short.gpx

🏔 +20.5K/700D, ריצה בקצב מהיר, תיאור מסלול:

לחצו כאן

קובץ GPX:

HazoreaGah', 'אילן פריש', '2026-02-27T06:15:00+02:00', '2026-02-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2026-02-05-15-42-03.jpg', '', 'https://waze.com/ul/hsvbcwvm8y', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hazorea-gahar-fast-trekking-5b1c101","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/HazoreaGahar__Fast_Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hazorea-gahar-09b4f28","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/HazoreaGahar__Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hazorea-gahar-short-4fc193e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/HazoreaGahar__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-gahar/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בית מאיר ויער הקדושים', 'בית מאיר ויער הקדושים עם חורף אביבי למדי. שבילים וסינגלים מאתגרים, מסביב לנחל כסלון, בית מאיר, הר כרמילה והר ארנה. הפעם עם טיפוס מצטבר מכובד למדי. כמו תמיד 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי 3 מאמנים.  

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אברהם 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר). 

מיקום⛰: אנדרטת מח"ל , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה עמית במסילת ציון🍸 
		
			https://waze.com/ul/hsv8uuyv1s

        
		המסלולים :
🏔 +13K/600D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			MeirKdoshim__Fast_Trekking.gpx

        
		🏔 +16K/800D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			MeirKdoshim__Short.gpx

        
		🏔 +19K/950D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			MeirKdoshim__Long.gpx

    ', 'אילן פריש', '2026-02-13T06:15:00+02:00', '2026-02-13T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/dsfgsdfhgdsf.jpg', '', 'https://waze.com/ul/hsv8uuyv1s', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/beit-meir-short-2e39644","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/MeirKdoshim__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/beit-meir-medium-9c49fa5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/MeirKdoshim__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/beit-meir-long-6d49dee","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/MeirKdoshim__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/meir-kdoshim-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'צור הדסה, שמורת סנסן', 'שישיטרייל חורפי וירוק. הכי מרשים שהחורף יכול להציע בהרי ירושלים. מטע, בר גיורא, צור הדסה ושמורת סנסן. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. (כולל קבוצת fast trekking) התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים ועד לסינגלים מאתגרים.

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניית חורבת חנות, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺פוד טראק של איתיאלה במושב מטע הסמוך, מומלץ!
		
			https://waze.com/ul/hsv8umkzvh

        
		המסלולים :
🏔 +13K/400D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Sansan – Fast Trekking.gpx

        
		🏔 +16.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Sansan – Short.gpx

        
		🏔 +19.5K/600D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
', 'אילן פריש', '2026-02-06T06:15:00+02:00', '2026-02-06T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-01-17-11-10-27.jpg', '', 'https://waze.com/ul/hsv8umkzvh', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-sansan-fast-trekking-e92d74c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sansan-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-short-b875179","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sansan-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/hanot-long-9023eff","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sansan-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/zur-hadasa/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'נטף, הר עוזרר', 'נרוץ עם כל הירוק מסביב בשמורת נחל כפירה, נטף, הר הרוח וגם הר עוזרר. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אברהם 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון עפר, ליד נטף, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בחומוס אבו סעיד, אבו גוש 
		
			https://bit.ly/3DUpc51

        
		המסלולים :
🏔 +13.5K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nataf__Fast_Trekking.gpx

        
		🏔 +16K/750D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nataf__Short.gpx

        
		🏔 +19K/900D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nataf__Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלולים י', 'אילן פריש', '2026-01-30T06:15:00+02:00', '2026-01-30T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-01-24-10-07-21.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/kfira-nataf-fast-trekking-c7a2af5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/kfira-nataf-short-c061abe","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/kfira-nataf-long-4efa8b6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-nataf-ozrar/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל מדברי - נחל פרת', 'מועדון WeTrail מזמין את קהילת רצי השטח (וגם את אלה שמעדיפים לשלב הליכה וריצה) לחוויית ריצה מדברית באזור מצפה יריחו, נחל פרת, מנזר סנט ג''ורג'' ועוד מקומות יחודיים. כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: יום שישי מוקדם בבוקר, 23/1/26 , 06:15 התכנסות. 06:30 תזוזה לאחר תדריך
מיקום⛰:  מצפה יריחו (כ400מ לפני מרפסת ים המלח). לינק לנקודת מפגש בווייז:
		
			https://bit.ly/3NrP7bM

        
		◀ מה להביא : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 לפחות 2 ליטר! וגם הלגיע עם כמות מספקת של אוכל לריצה.
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ17 ועד 24קמ עם קטעים טכניים, עליות וירידות מאתגרות (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות!
◀  המשתתפים יחולקו ל3 קבוצות שינועו בליווי מאמנים בלבד! שכמובן גם ידריכו ויתנו טיפים מועילים. החל מקבוצת Fast Trekking שבעיקר הולכת מהר וגם קצת רצה, ועד למהירים מבינכם שר', 'אילן פריש', '2026-01-23T06:15:00+02:00', '2026-01-23T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/20200525_063310-01_resize_36.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/prat-short-6fd4349","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Prat__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/prat-long-97b5962","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Prat__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/22-03-51759de","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Prat__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/prat/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - רמת רזיאל, הר פיתולים', '🔐התחברות

					

שישיטרייל ירוק באיזור רמת רזיאל, הר פיתולים וכמובן שמורת הר טייסים 🛩️. כמו תמיד שילוב של שבילים לבנים וסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ חגי🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: כניסה לשמורת הר טייסים , לינק לנקודת מפגש בווייז: 

בסיום: 🍻🍺 קפה עמית במסילת ציון

https://bit.ly/4mJk08z

המסלולים :

🏔 +12K/600D, פסט טרקינג, תיאור מסלול:

לחצו כאן

קובץ GPX:

Tayasim__Fast_Trekking.gpx

🏔 +15.5K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:

לחצו כאן

קובץ GPX:

Tayasim__Short.gpx

🏔 +18K/800D, ריצה בקצב בינוני/מהיר, תיאור מסלול:

לחצו כאן

קובץ GPX:

Tayasim__Long.gpx

.

שימו לב! 

על מנת לצפות בתיאור המסלולים יש לעקוב אחר העמוד שלנו באפליקציית AllTrails , כאן 👈 https://bit.ly/3CWlyKs 

על מנת להוריד את קבצי הgpx יש להתחבר כמנ', 'אילן פריש', '2026-01-09T06:15:00+02:00', '2026-01-09T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2023-12-15-10-01-46.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/tayasim-fast-trekking-0fd2c16","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/tayasim-fast-trekking-722b0df","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/tayasim-fast-trekking-53efa9d","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/raziel-pitulim/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל מדברי - עין בוקק', 'עם השנה החדשה, מועדון WeTrail מזמין את קהילת רצי השטח (וגם את אלה שמעדיפים לשלב הליכה וריצה) לחוויית ריצה מדברית באזור עין בוקק,  הר יזרח, צוק תמרור. כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: יום שישי מוקדם בבוקר, 2/1/26 , 06:15 התכנסות. 06:30 תזוזה לאחר תדריך
מיקום⛰: חניון נחל בוקק, לינק לנקודת מפגש בווייז:
		
			https://waze.com/ul/hsv91kxupc

        
		◀ מה להביא (1) : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 לפחות 3 ליטר!
◀ מה להביא (2): מטעמים מעשה ידיכם לפריסה בסיום או סתם משהו לנשנש... הבירות עלינו 🍻🍺
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ15 ועד 23קמ עם קטעים טכניים, עליות וירידות מאתגרות (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות!
◀  המשתתפים יחולקו ל3 קבוצות שינועו בליווי מאמנים בלבד! שכמובן גם ידריכו ויתנו טיפים מועילים. החל מקבוצת Fast Trekking שבעיקר הולכת מהר וגם קצת רצה,', 'אילן פריש', '2026-01-02T06:15:00+02:00', '2026-01-02T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2024-12-21-14-04-31.jpg', '', 'https://waze.com/ul/hsv91kxupc', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/ein-bokek-fast-trekking-9c376d3","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein_Bokek__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/ein-bokek-short-218295a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein_Bokek__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/ein-bokek-long-38c2b8c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein_Bokek__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/bokek/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - חוף הכרמל', 'חוזרים להרגיש את הכרמל. הפעם ביער עופר, כרם מהרל, ניר עציון וגם עין הוד למהירים מביננו. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון אטא-טורק, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת קפה אטא-טורק
		
			https://waze.com/ul/hsvbcexbu2

        
		המסלולים :
🏔 +12.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Fast_Trekking.gpx

        
		🏔 +16K/500D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Short.gpx

        
		🏔 +20.5K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Hof_Carmel__Long.gpx

        
		
.
שימו לב! 
על מנת לצפות ', 'אילן פריש', '2025-12-26T06:15:00+02:00', '2025-12-26T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2024-02-09-10-29-27.jpg', '', 'https://waze.com/ul/hsvbcexbu2', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/ataturk-long-666f8bd","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/hof-carmel-fast-trekking-77638f7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/hof-carmel-short-beb02a8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hof_Carmel__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/hof-carmel/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בר בהר', 'ריצת פרידה מבר-בהר שיסגור את שעריו בסוף החודש. נרוץ ביער ביתר, נחל קטלב, דיר-א-שיח. הר יעלה. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: מתחם בר בהר, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה ומאפה אחרון בבר בהר כמובן
		
			https://waze.com/ul/hsv8uw14em

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Bahar__Fast_Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Bahar__Short,gpx

        
		🏔 +19K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Bar_Bahar__Long.gpx

        
		
.
שימו לב! 
', 'אילן פריש', '2025-12-19T06:15:00+02:00', '2025-12-19T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2023-07-14-10-13-36.jpg', '', 'https://waze.com/ul/hsv8uw14em', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/bar-bahar-short-6bd4bf5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Bahar__Fast_Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/bar-bahar-short-0b1bc7c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Bahar__Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/bar-bahar-short-572609b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Bar_Bahar__Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/bar-bahar/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - סטף, עין כרם, הר חרת', 'ריצה חורפית אמיתית. נחזור לסינגלים של הסטף, שכונת עין כרם, הר חרת וגם טיפוס להר הרצל ומהירים ביננו . שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ חגי🏃‍♀️ אילן 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון סטף עליון , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אבו גוש - חומוס אבו סעיד עם כל הפינוקים, לפי הנוהל …
		
			https://waze.com/ul/hsv8uz2e1j

        
		המסלולים :
🏔 +13.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Fast Trekking.gpx

        
		🏔 +16K/640D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Short.gpx

        
		🏔 +19K/800D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Kare', 'אילן פריש', '2025-12-12T06:15:00+02:00', '2025-12-12T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-03-07-10-11-08.jpg', '', 'https://waze.com/ul/hsv8uz2e1j', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-fast-trekking-a78e17c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-short-0a73de6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-mt-herzl-long-7f100b7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/karem-harat/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל מדברי - צאלים עליון, ברכת צפירה', 'מועדון WeTrail מזמין את קהילת רצי השטח (וגם את אלה שמעדיפים לשלב הליכה וריצה) לחוויית ריצה מדברית באזור ברכת צפירה, צאלים עליון, מעלה נעמה, מעלה גורני ועוד. נצא לאחר הזריחה ונחצה את הנחלים והערוצים, נבקר בברכת נעמה וברכת צפירה ונעצור בתצפיות עוצרות נשימה על מרחבי המדבר. 
כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: יום שישי מוקדם בבוקר, 5/12 , 06:15 התכנסות. 06:30 תזוזה לאחר תדריך
מיקום⛰: מצפור איתמר איליה, לינק לנקודת מפגש בווייז:
		
			https://waze.com/ul/hsv945p8fs

        
		◀ מה להביא (1) : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2.5 ליטר!
◀ מה להביא (2): מטעמים מעשה ידיכם לפריסה בסיום או סתם משהו לנשנש... הבירות עלינו 🍻🍺
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ11 ועד 19קמ עם קטעים טכניים, עליות וירידות מאתגרות (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות!
◀  המשתתפים יח', 'אילן פריש', '2025-12-05T06:15:00+02:00', '2025-12-05T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2022-12-10-19-03-23.jpg', '', 'https://waze.com/ul/hsv945p8fs', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/custom-route-9e13382","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Zfira-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/zfira-short-c5d3e7d","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Zfira-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/zfira-long-fc3a76f","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Zfira-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/zeelim/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - רמת הנדיב', 'עם בא החורף (סוף סוף) נצפין מעט לשמורת חוטם הכרמל. נרוץ באיזור רמת הנדיב, עם "אטרקציות מקומיות" כגון אמפי שוני, כלוב הנשרים, דוריס קצבים ועוד… מסלולים טכנים ברובם. חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי 3 מאמנים.

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ איילת🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: צומת שוני , לינק לנקודת מפגש בווייז: 
בסיום: 🧁🥯 בייקרי תל יצחק בחבצלת השרון, מוששששלם 
		
			https://waze.com/ul/hsvbc54nkk

        
		המסלולים :
🏔 +13.5K/350D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ramat Hanadiv – FT.gpx

        
		🏔 +16.5K/500D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ramat HaNadaiv – Short.gpx

        
		🏔 +20K/600D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ramat HaNadiv – L', 'אילן פריש', '2025-11-14T06:15:00+02:00', '2025-11-14T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2023-11-10-09-34-55.jpg', '', 'https://waze.com/ul/hsvbc54nkk', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/nadiv-fast-trekking-2c71eca","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ramat-Hanadiv-FT.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/nadiv-short-e827e0c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ramat-HaNadaiv-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/nadiv-long-b1357e2","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ramat-HaNadiv-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ramat-hanadiv/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל מדברי - נחל מזר, נחל צפית', 'מועדון WeTrail  מזמין את קהילת רצי השטח (גם אלה שהולכים ורצים) לריצת חוויה מדברית שתצא מהמכתש הקטן עם הזריחה. נרוץ בנחל צפית, נחל מזר וכמובן נעבור בתפית מדהימה על המכתש. רק כשהעין מכילה את כל המכתש, מקצה לקצה, ונדמה כי ענק החליט באחת לאכול בכף של גלידה את תוכנו, אפשר להבין את עוצמת התופעה הגיאולוגית ששמה מכתש
כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: יום שישי מוקדם בבוקר, 7/11 , 06:00 התכנסות. 06:15 תזוזה לאחר תדריך
מיקום⛰: חניון שער אשמדאי, לינק לנקודת מפגש בווייז:
		
			https://waze.com/ul/hsv901dexy

        
		◀ מה להביא (1) : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2.5 ליטר!
◀ מה להביא (2): מטעמים מעשה ידיכם לפריסה בסיום או סתם משהו לנשנש... הבירות עלינו 🍻🍺
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ16 ועד 24קמ עם קטעים טכניים, עליות וירידות כמו שאנחנו אוהבים (פרטי המסלולים למטה), המסלולים מתאי', 'אילן פריש', '2025-11-07T06:15:00+02:00', '2025-11-07T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_6232.jpeg', '', 'https://waze.com/ul/hsv901dexy', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/mazar-fast-trekking-a65f6ee","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mazar-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/mazar-short-38b2b7c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mazar-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/zafit-long-2e6d78e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Zafit-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/mazar-zafit/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - מבשרת ציון', 'סובב מבשרת. כולל עינות תלם, עין נקופה, בור עזיז ועוד מעיינות יבשים כהנה וכהנה 😆כמו תמיד נצא לשטח עם 3 קבוצות לאחר חלוקה לפי מרחקים/קצבים. כולל פסט טרקינג. כל קבוצה בליווי מאמן.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון עמק הארזים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה אלורו במוצא
		
			https://waze.com/ul/hsv9hbm5nd

        
		המסלולים :
🏔 +13.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mevaseret – Fast Trekking.gpx

        
		🏔 +16K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mevaseret – Short.gpx

        
		🏔 +19K/700D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Mevaseret – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המס', 'אילן פריש', '2025-10-31T06:15:00+02:00', '2025-10-31T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-2025-09-05-08-56-47.jpg', '', 'https://waze.com/ul/hsv9hbm5nd', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/custom-routes/mevaseret-long-2fc0068","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mevaseret-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/mevaseret-long-a2f432e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mevaseret-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/mevaseret-long-18a8c06","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mevaseret-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/mevaseret/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הר טייסים, רמת רזיאל', 'מיד לאחר סיום החגים נקנח עם שישיטרייל באיזור רמת רזיאל, גבעת יערים, עין ראפה וכמובן שמורת הר טייסים 🛩️. כמו תמיד שילוב של שבילים לבנים וסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים

מתי⏰: 06:15 התכנסות. 06:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ חגי🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: כניסה לשמורת הר טייסים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה עמית במסילת ציון
		
			https://bit.ly/4mJk08z

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Fast Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Short.gpx

        
		🏔 +19K/650D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המס', 'אילן פריש', '2025-10-17T06:15:00+02:00', '2025-10-17T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-09-24-at-13.50.35.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-fast-trekking-72fe6f9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Fast-Trekking-2.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-short-5c376f6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-long-5c7a3b8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/tayasim-raziel/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין קובי ויער ביתר', 'סוכות בעין קובי, יער ביתר, נחל רפאים, שמורת הרי יהודה, שביל ישראל. כמו תמיד נצא לשטח עם 3 קבוצות לאחר חלוקה לפי מרחקים/קצבים. כולל פסט טרקינג.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤️ 
מיקום⛰: עין קובי , ווייז :  https://waze.com/ul/hsv8urp7wr
מאמנים : אריק 🏃‍♀️ איילת🏃‍♀️ 
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 קפה בבר בהר
המסלולים : 
🏔  +12K/450D, פסט טרקינג, לינק למסלול : https://bit.ly/3XxKX4W , לינק לקובץ ניווט : Kobi - Fast Trekking.gpx
🏔  +15K/600D, ריצה בקצב איטי/בינוני, לינק למסלול : https://bit.ly/3xv5zQS , לינק לקובץ ניווט : Kobi - Short.gpx
🏔  +18K/700D, ריצה בקצב בינוני/מהיר, לינק למסלול : https://bit.ly/4bbCgR3 , לינק לקובץ ניווט : Kobi - Long.gpx
מתלבטים ? דברו עם הרצים שלנו ובואו להתנסות איתנו!
אילן : 0526480649
נתראה בשישי 🏃🥾
צוות WeTrail', 'אילן פריש', '2025-10-10T06:15:00+02:00', '2025-10-10T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-09-24-at-14.02.16.jpeg', '', 'https://waze.com/ul/hsv8urp7wr', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-einkobi-beitar-993/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל כסלון, יער הקדושים', 'ראש השנה בפתח וזו הזדמנות לחזור למגרש המשחקים שכל רץ שטח מכיר, נחל כסלון, יער הקדושים, שורש, רמת רזיאל ועוד. כמובן חלוקה לקבוצות לפי מרחקים/קצבים ותנועה בליווי מאמן צמוד לכל קבוצה. ובסיום - קצת אלכוהול 🍷 לשנה החדשה

מתי⏰:  05:50 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ חגי🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: מערת בני ברית, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פריסה + הרמת כוסית לראש השנה. מוזמנים להביא מטעמים/כיבוד. האלכוהול עלינו 
		
			https://waze.com/ul/hsv8uv0uee

        
		המסלולים :
🏔 +12K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kdoshim – Fast Trekking.gpx

        
		🏔 +15.5K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kdoshim – Short.gpx

        
		🏔 +18.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ', 'אילן פריש', '2025-09-19T06:15:00+02:00', '2025-09-19T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-09-16-at-10.12.17.jpeg', '', 'https://waze.com/ul/hsv8uv0uee', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/kdoshim-short-f04b7a8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kdoshim-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/kdoshim-short-6e75a26","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kdoshim-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/legacy-map/kdoshim-short-6b030f0","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kdoshim-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-kdoshim-forest/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין כרם, הר חרת', 'חוזרים לפנינות הירושלמיות. בית זית, עין כרם, הר חרת. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אתי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון קפה אלורו, לינק לנקודת מפגש בווייז: 
שימו לב! החניה במקום מוגבלת. במידת הצורך ישנם חניונים נוספים 200מ דרומית למקום המפגש
בסיום: 🍻🍺 קפה אלורו כמובן
		
			https://waze.com/ul/hsv9hb5tc7

        
		המסלולים :
🏔 +12.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Motza – Fast Trekking.gpx

        
		🏔 +15.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Motza – Short.gpx

        
		🏔 +18.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Motza – Long.gp', 'אילן פריש', '2025-09-05T06:15:00+02:00', '2025-09-05T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-31-at-17.20.55.jpeg', '', 'https://waze.com/ul/hsv9hb5tc7', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/motza-short-0f0ee33","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Motza-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/motza-long-8b2dfbe","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Motza-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/map-22eda83-15","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Motza-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-einkarem/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בית זית, עין כרם, הר חרת', 'סוף סוף חוזרים לפנינות הירושלמיות. בית זית, עין כרם, הר חרת. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אתי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון קפה אלורו, לינק לנקודת מפגש בווייז: 
שימו לב! החניה במקום מוגבלת. במידת הצורך ישנם חניונים נוספים 200מ דרומית למקום המפגש
בסיום: 🍻🍺 קפה אלורו או עגלת קפה "ארזים"
		
			https://waze.com/ul/hsv9hb5tc7

        
		המסלולים :
🏔 +12.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Motza – Fast Trekking.gpx

        
		🏔 +15.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Motza – Short.gpx

        
		🏔 +18.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:', 'אילן פריש', '2025-09-05T06:15:00+02:00', '2025-09-05T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/PHOTO-09-05-08-56-45.jpg', '', 'https://waze.com/ul/hsv9hb5tc7', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/motza-short-0f0ee33","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Motza-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/motza-long-8b2dfbe","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Motza-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/map-22eda83-15","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Motza-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/beit-zait/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - דרום הכרמל', 'קיץ בחוף הכרמל, בית אורן, בקעת אלון, הר שוקף ועוד. כמו תמיד טיפוס מכובד עם שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤ לשעה
מאמנים :   🏃‍♀️ אילן🏃‍♀️ יואב🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: חניון רקית, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בחניון אטאטורק
		
			https://waze.com/ul/hsvbfhex8n

        
		המסלולים :
🏔 +12.5K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Fast Trekking.gpx

        
		🏔 +15.5K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Short.gpx

        
		🏔 +18.5K/750D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות', 'אילן פריש', '2025-08-29T06:15:00+02:00', '2025-08-29T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-27-at-11.19.15.jpeg', '', 'https://waze.com/ul/hsvbfhex8n', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-fast-trekking-b7da666","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Fast-Trekking-2.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-long-fa1839c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Short-2.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-short-cf8d8c6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Long-2.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/carmel-rakit/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל כפירה, נטף', 'שמורת נחל כפירה, נטף, הר הרוח וגם הר עוזרר. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. 

מתי⏰: 05:30 התכנסות. 05:40 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ איילת 🏃‍♀️ חגי🏃‍♀️ אריק
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: חניון עפר, ליד נטף, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בחומוס אבו סעיד, אבו גוש 
		
			https://bit.ly/3DUpc51

        
		המסלולים :
🏔 +12.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nataf – Fast Trekking.gpx

        
		🏔 +15K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nataf – Short.gpx

        
		🏔 +18.5K/850D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nataf – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלולים יש לעקוב אחר העמוד', 'אילן פריש', '2025-08-22T06:15:00+02:00', '2025-08-22T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-18-at-13.01.40.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/kfira-nataf-fast-trekking-c7a2af5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/kfira-nataf-short-c061abe","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/kfira-nataf-long-4efa8b6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-kfira-nataf/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל דולב, נס הרים', 'חם אבל פחות..שישיטרייל קיצי בנס הרים, נחל דולב, מחסיה והר יעלה. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. שימו לב לעומס החום. מה זה אומר? יותר מים עלינו ויותר רגועים בריצות.

מתי⏰: 05:30 התכנסות. 05:40 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: מתחם בר בהר, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אייס קפה בבר בהר כמובן
		
			https://waze.com/ul/hsv8uw14em

        
		המסלולים :
🏔 +13K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Dolev – Fast Trekking.gpx

        
		🏔 +15.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Dolev – Short.gpx

        
		🏔 +18.5K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Na', 'אילן פריש', '2025-08-15T06:15:00+02:00', '2025-08-15T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-10-at-15.41.50.jpeg', '', 'https://waze.com/ul/hsv8uw14em', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-dolev-short-d6723e7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Dolev-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/dolev-long-cda7217","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Dolev-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/dolev-long-ca43108","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Dolev-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-dolev/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בית מאיר ויער הקדושים', 'בית מאיר ויער הקדושים. שבילים וסינגלים מאתגרים, מסביב לנחל כסלון, דרך נוף דרומית וצפונית. כמו תמיד 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי 3 מאמנים.  

מתי⏰: 05:20 התכנסות. 05:30 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ חגי 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר). שימו לב כי צפוי עומס חום! אנא הערכו בהתאם! במידת הצורך נקצר את המסלולים

מיקום⛰: אנדרטת מח"ל , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה עמית במסילת ציון🍸 
		
			https://waze.com/ul/hsv8uuyv1s

        
		המסלולים :
🏔 +12K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Beit Meir – Short.gpx

        
		🏔 +15.5K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			 Beit Meir – Medium.gpx

        
		🏔 +18K/850D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Beit Meir – Long.gpx', 'אילן פריש', '2025-08-08T06:15:00+02:00', '2025-08-08T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-05-at-14.39.06.jpeg', '', 'https://waze.com/ul/hsv8uuyv1s', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/beit-meir-short-bb92194","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Beit-Meir-Short.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/beit-meir-medium-298f587","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Beit-Meir-Medium.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/beit-meir-long-1763ea5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Beit-Meir-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/meir-kdoshim/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - אורה, יער עמינדב', 'פותחים את אוגוסט הלוהט באורה, עין כרם, יד קנדי וכמובן לא נוותר על טבילות במעיינות האזור. כמו תמיד שילוב של שבילים נוחים עם סינגלים טכניים, חלוקה ל3 קבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. נסיים בחומוס אבו גוש כמיטב המסורת🥘

מתי⏰: 05:20 התכנסות. 05:30 תזוזה לאחר תדריך. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ אתי🏃‍♀️ איילת
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: אבן ספיר, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 חומוס אבו גוש כמיטב המסורת🥘
		
			http://bit.ly/3SvlS6h

        
		המסלולים :
🏔 +12.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Sapir – Fast Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Sapir – Short.gpx

        
		🏔 +18K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Sapir – Lon', 'אילן פריש', '2025-08-01T06:15:00+02:00', '2025-08-01T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-07-28-at-17.33.55.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sapir-long-c6a0143","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sapir-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sapir-long-9a1335e","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sapir-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-sarig-16-5-580-2e6d9c6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sapir-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ora-aminadav/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שטח / טכניקה עם אילן', '', 'אילן פריש', '2025-07-30T06:15:00+02:00', '2025-07-30T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_4548.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/hills-technique-sydni-ali-954/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'אינטרוולים / סיבולת עם אילן', 'אימון איכות אשר בו מבצעים מקטעים וחזרות בקצבים שונים ומרחקים שונים על מנת לשפר את הסיבולת', 'אילן פריש', '2025-07-29T06:15:00+02:00', '2025-07-29T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_4170.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/אינטרוולים-סיבולת-עם-אילן/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - טירת הכרמל, עין קדם', 'שישיטרייל קייצי בכרמל, הכולל את נחל קלח, נחל גלים, נחל נדר, תצפיות על המפרץ וכמובן לא נוותר עין קדם. כמו תמיד חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. טבילה בעין קדם וכמובן פוד טראק בסיום 🥘

מתי⏰: 05:20 התכנסות. 05:30 תזוזה לאחר תדריך. שימו ❤
מאמנים :   🏃‍♀️ חגי 🏃‍♀️ אתי🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰:פארק מונהיים, טירת הכרמל, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 הברוש – עגלת בריאות (עין איילה)  ארוחת בוקר בריאה!
		
			https://waze.com/ul/hsvbf7gxc5

        
		המסלולים :
🏔 +12.5K/550D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			TiratCarmel – Fast Trekking.gpx

        
		🏔 +15K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			TiratCarmel – Short.gpx

        
		🏔 +17.5K/600D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

      ', 'אילן פריש', '2025-07-25T06:15:00+02:00', '2025-07-25T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-07-19-at-13.21.02.jpeg', '', 'https://waze.com/ul/hsvbf7gxc5', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-kedem-9379c23","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/TiratCarmel-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-kedem-dc0e194","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/TiratCarmel-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-kedem-5fcb7f9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/TiratCarmel-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-einkedem/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין ראפה ויער הקדושים', 'שישיטרייל קייצי באזור עין ראפה, גבעת יערים ושואבה. שבילים לבנים ו/או סינגלים מאתגרים. חלוקה לקבוצות תהיה לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. טבילה בעין לימון וכמובן שנקליש בסיום 🥘

מתי⏰: 05:20 התכנסות. 05:30 תזוזה לאחר תדריך. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ אתי🏃‍♀️ איילת
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰:מעיין עין לימון, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 shanklish/שנקליש בעין ראפה. ארוחת בוקר לחובבי הז''אנר!
		
			https://waze.com/ul/hsv8uygs3w

        
		המסלולים :
🏔 +13K/400D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rafa – Fast Trekking.gpx

        
		🏔 +15.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rafa – Short.gpx

        
		🏔 +18K/550D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rafa – Long.gpx

  ', 'אילן פריש', '2025-07-18T06:15:00+02:00', '2025-07-18T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-07-15-at-10.37.42.jpeg', '', 'https://waze.com/ul/hsv8uygs3w', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-rafa-short-8c7bbbb","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rafa-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-rafa-medium-43f8e83","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rafa-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/ein-rafa-long-8a7cf65","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rafa-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-rafa-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - ליל ירח 🌙בשמורת סנסן', 'מועדון WeTrail  מזמין את קהילת רצי השטח (גם אלה שהולכים ורצים) לריצת חוויה לילית שתצא מחורבת חנות ותסתיים מעט לאחר הזריחה

החום והלחות כבר לא מרפים מאיתנו. זה זמן מצוין לריצת ליל ירח. כמיטב המסורת נצא לרוץ לאור הירח ונסיים מעט לאחר הזריחה. הפעם באיזור מטע,  צור הדסה , שמורת סנסן ועוד פנינות טבע. בסיום הריצה נתפנק עם מאכלים ושתיה מעשה ידינו.
כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.

מתי⏰: יום שישי לפנות בוקר, 11/7, 03:15 התכנסות. 03:30 תזוזה לאחר תדריך
מיקום⛰: חורבת חנות, לינק לנקודת מפגש בווייז:
		
			https://waze.com/ul/hsv8umkzvh

        
		◀ מה להביא (1) : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2.5 ליטר!
◀ מה להביא (2): חובה להגיע עם פנס ראש 🔦
◀ מה להביא (3): מטעמים מעשה ידיכם (למשקיעים) או סתם משהו לנשנש... הבירות עלינו 🍻🍺
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ13 ועד 19קמ עם קטעים טכניים, עליו', 'אילן פריש', '2025-07-11T06:15:00+02:00', '2025-07-11T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-06-28-at-18.45.42.jpeg', '', 'https://waze.com/ul/hsv8umkzvh', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/hanot-sansan-fast-trekking-0f96613","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot-SanSan-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/hanot-sansan-short-87ae6fb","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot-Short_1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/hanot-sansan-short-c778a2d","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/sansan-moon-run/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין קובי ושמורת הר גיורא', 'חוזרים לעין קובי, יער ביתר, נחל רפאים, שמורת הרי יהודה, שביל ישראל. כמו תמיד נצא לשטח עם 3 קבוצות לאחר חלוקה לפי מרחקים/קצבים, בליווי מאמן לכל קבוצה. כולל פסט טרקינג.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ איילת
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: חניון לילה עין קובי, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אייס קפה בבר בהר כמובן
		
			https://waze.com/ul/hsv8urp7wr

        
		המסלולים :
🏔 +12K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi – Fast Trekking.gpx

        
		🏔 +15K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kobi – Short.gpx

        
		🏔 +18K/700D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			 Kobi – Long.gpx

        
		
.
שימו לב! 
על מנת לצפות בתיאור המסלולים יש לעקוב אחר העמוד', 'אילן פריש', '2025-07-04T06:15:00+02:00', '2025-07-04T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-06-29-at-16.04.53.jpeg', '', 'https://waze.com/ul/hsv8urp7wr', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-giora/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נס הרים, חורבת איטב', 'סוף סוף שגרה. רק שהיא מתערערת אנו מרגישים בחסרונה. חוזרים לשישיטרייל קיצי בנס הרים, חורבת איטב, נחל קטלב ושורק. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים. שימו לב אנו נכנסים לקיץ ולעומסי חום. מה זה אומר? יותר מים עלינו ויותר רגועים בריצות.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ חגי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2.5 ליטר)

מיקום⛰: מתחם בר בהר, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אייס קפה בבר בהר כמובן
		
			https://waze.com/ul/hsv8uw14em

        
		המסלולים :
🏔 +12.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nes Harim – Fast Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			 Nes Harim – Short.gpx

        
		🏔 +18.5K/700D, ריצה בקצב מהי', 'אילן פריש', '2025-06-27T06:15:00+02:00', '2025-06-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-06-25-at-08.56.20.jpeg', '', 'https://waze.com/ul/hsv8uw14em', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/bar-bahar-fast-trekking-149e967","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nes-Harim-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/bar-bahar-fast-trekking-5763abe","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nes-Harim-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nes-harim-short-86b122d","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nes-Harim-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-nesharim/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - חוטם הכרמל', 'מזמינה אתכם למסלול מרהיב לחוות את פריחת החורף בחוטם הכרמל - נצעד יחד בנתיב עתיק בין צמחיית בר פורחת, ונופים דרמטיים שנשקפים אל הים.

המסלול נהדר למתחילים ברמת מסוגלות שמתעניינים וזאת פעם ראשונה שלהם בשטח.

המסלול הקרוב ביום חמישי נצא באור ראשון.

מסלול מעגלי בחוטם הכרמל

מזג אויר אופייני לעונה - שמש
יוצאים בכל מזג אוויר ☺️

התארגנות עם ציוד מתאים חובה! 
מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!

המסלול הוא כ-11 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים. 
להרשמה ומיקום צרו קשר בפרטי.
בואו לצעוד עם עצמכן במסלול אחד בשבוע, תנועה שתחזק את הגוף ותשקיט את הנפש!
מתלבטים צרו קשר
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-06-26T06:15:00+02:00', '2025-06-26T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_2578-scaled-e1756631357955.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-חוטם-הכרמל/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הר טייסים', 'אחרי השבוע המאתגר באוסטריה "נוחתים" עם שישיטרייל קיצי באיזור רמת רזיאל, גבעת יערים, עין ראפה וכמובן שמורת הר טייסים 🛩️. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אתי🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: כניסה לשמורת הר טייסים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 קפה עמית במסילת ציון
		
			https://bit.ly/4mJk08z

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Fast Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Short.gpx

        
		🏔 +19K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Tayasim – Long.gpx

     ', 'אילן פריש', '2025-06-06T06:15:00+02:00', '2025-06-06T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-06-02-at-17.23.49.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-fast-trekking-72fe6f9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Fast-Trekking-2.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-short-5c376f6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-long-5c7a3b8","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Tayasim-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/tayasim/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - נחל יגור', 'התחילו את מסע הריצה וההליכה שלכם באירוע מיוחד בנחל יגור. צאו מהשגרה והתחברו לטבע במסלול ייחודי שתוכנן במיוחד למתחילים, ותגלו איך הליכה ספורטיבית משפרת את הבריאות הפיזית והנפשית. הפעילות מתאימה לכל קצב.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה - ⛅️🌤️ - יותר שמש
יוצאים בכל מזג אוויר ☺️
התארגנות עם ציוד מתאים ךעונה חובה!
מים 3 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-13 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
היכן הלב שקט והנפש מתאוששת? במסלול אחד בשבוע. אם אתם מתלבטים לגבי המסלול שלכם, בואו לגלות איך הליכה ספורטיבית משפיעה לטובה גם על הגוף וגם על הנפש.
מתלבטים צרו קשר.
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-06-05T06:15:00+02:00', '2025-06-05T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-16-at-17.12.10-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-נחל-יגור/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - כרם מהרל, יער עופר', 'קצת לפני שנצא לאוסטריה, נצפין מעט לדרום הכרמל. ליער עופר, עין איילה, מערת הפעמון ועוד נקודות טבע יוצאות דופן. ובין לבין נרוץ במקטעים טכניים למהדרין… כמו תמיד החלוקה לקבוצות תהיה לפי מרחקים קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. וגם נוכל להגיד שלום מרחוק לרצי מרוץ הבננה 🍌

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ יואב 🏃‍♀️ איילת🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון הזיתים, יער עופר. , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פוד טראק בחניון אטאתורק, לפי הנוהל …
		
			https://waze.com/ul/hsvbcet797

        
		המסלולים :
🏔 +12.5K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Kerem Maharal – Fast trekking.gpx

        
		🏔 +15.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן 

        
		קובץ GPX:
		
			Kerem Maharal – Short.gpx

        
		🏔 +18.5K/650D, ריצה בקצב', 'אילן פריש', '2025-05-23T06:15:00+02:00', '2025-05-23T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-05-20-at-16.55.26.jpeg', '', 'https://waze.com/ul/hsvbcet797', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/maharal-fast-trekking-0668e20","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kerem-Maharal-Fast-trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/maharal-short-88ef51f","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kerem-Maharal-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/maharal-long-e0b60d9","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kerem-Maharal-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/kerem-maharal/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - הר הטייסים', 'הצטרפו לאירוע הליכה ספורטיבית ייחודי שמשלב בריאות וכושר עם נופי טבע עוצרי נשימה! הליכה ספורטיבית לחובבים שרוצים להתחבר לטבע, לשפר את הכושר ולהכיר אנשים חדשים. בואו לחוות יום שכולו הנאה וטבע.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה - ⛅️🌤️
יוצאים בכל מזג אוויר ☺️
התארגנות עם ציוד מתאים ךעונה חובה!
מים 3 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-13 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
היכן הלב שקט והנפש מתאוששת? במסלול אחד בשבוע. אם אתם מתלבטים לגבי המסלול שלכם, בואו לגלות איך הליכה ספורטיבית משפיעה לטובה גם על הגוף וגם על הנפש.
מתלבטים צרו קשר.
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-05-22T06:15:00+02:00', '2025-05-22T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-16-at-16.28.44-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-הר-הטייסים/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - אבן ספיר, עמינדב', 'שרב? גשם עם חול? רחות? קשה לדעת מה ילד יום...בכל מקרה בשישיטרייל הקרוב נבקר בעין עוזי, עין איתמר, עין לבן עם אפשרות קצת לטבול ולהתרענן. המסלולים כמו תמיד עם שילוב של שבילים לבנים, סינגלים מאתגרים וקצת מקטעי כביש. חלוקה לקבוצות לפי מרחקים וקצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:30 התכנסות. 05:45 תזוזה. שימו ❤ לשעה
מאמנים :   🏃‍♀️ אילן🏃‍♀️ חגי🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: אבן ספיר, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בחומוס אבו גוש
		
			http://bit.ly/3SvlS6h

        
		המסלולים :
🏔 +13K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Aminadav – Fast Trekking.gpx

        
		🏔 +16K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Aminadav – Short.gpx

        
		🏔 +19K/750D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

', 'אילן פריש', '2025-05-16T06:15:00+02:00', '2025-05-16T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-05-12-at-15.11.53.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/suuntoapp-trailrunning-2023-12-08t04-05-04z-2d2c839","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Aminadav-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/suuntoapp-trailrunning-2024-06-21t02-32-41z-3083202","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Aminadav-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/suuntoapp-trailrunning-2024-06-21t02-32-41z-a1cb608","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Aminadav-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/aminadav-sapir/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - שמורת הגלבוע', 'גלה את הליכה ספורטיבית הכי יפה בגלבוע. הכרת הטבע והסביבה וחיזוק הביטחון העצמי. הצטרף אלינו למסלול שבועי! 🚶‍♀️
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה - ⛅️🌤️
יוצאים בכל מזג אוויר ☺️
התארגנות עם ציוד מתאים לעונה חובה!
מים 3 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-13 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
מתלבטים אם ההליכה הספורטיבית מתאימה לך? בוא נתחיל יחד! הצטרף למסלול השבועי שלנו - לא רק לשיפור הכושר הגופני, גם למצוא שקט נפשי ולהכיר אנשים נפלאים.

מתלבטים צרו קשר.
נתראה בחמישי🏃🥾

צוות WeTrail', 'אילן פריש', '2025-05-15T06:15:00+02:00', '2025-05-15T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-16-at-16.08.36-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-שמורת-הגלבוע/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - צוק מנרה', 'מלחמה? שרב? טילים? כל זה לא ישבור אותנו! הזדמנות פז לחזור לצוק שכולנו אוהבים. עבור חלקנו זו תהיה פעם ראשונה. אז נכון שהמקום מוזנח, במיוחד מאז תחילת המלחמה.. אבל זה חייב לקרות מתישהו 😉שימו לב! בגלל הצפי למזג אוויר שרבי נפגש לשתי פעימות. הראשונה לפנות בוקר, השניה עם אור ראשון
מתי⏰: 04:00 יציאה לפעימה ראשונה. 05:45 יציאה לפעימה שניה. שימו ❤️ אנא הקדימו להגיע כמה דקות לפני כל פעימה. אפשר להגיע רק לפעימה השניה 😉
מיקום⛰: חניון צוק מנרה תחתון , ווייז :  https://waze.com/ul/hsvckc6dqv  
מאמנים : אילן 🏃‍♀️ אתי 
מה להביא🎒🥾🧢👕: פנס ראש 🔦 לרצים בפעימה הראשונה וכמות מים 🍼 מספקת לכל פעימה (שזה אומר – 2 ליטר לפעימה)  ניתן לעשות "מלא מחדש" בין הפעימות.
בסיום: 🍪🎂🍳🍔 טבילה בחצבני ואז השלמת קלוריות
.
בתמונה - על הצוק.. לפני הרבה הרבה שנים. אם אתם מזהים את הרצים בתמונה... מה זה אומר עליכם? 😅

מתלבטים ? דברו עם הרצים שלנו ובואו להתנסות איתנו!
אילן : 0526480649
נתראה בשישי 🏃🥾
אילן פריש וצוות WeT', 'אילן פריש', '2025-05-09T06:15:00+02:00', '2025-05-09T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/468297405_10161010826689001_3857489001594908177_n.jpg', '', 'https://waze.com/ul/hsvckc6dqv', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/manara/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - קטלב', 'הצטרפו אלינו למסלול בשמורת הקטלב: שבילים מוצלים בין עצי קטלב אדומים, חורש טבעי ונחל זורם. טיול ספורטיבי מרגיע ומלא אנרגיה.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה - ⛅️🥶🥶🥶🌤️
יוצאים בכל מזג אוויר ☺️
התארגנות עם ציוד מתאים חובה!מעיל גשם/רוח חובה! 
ביגוד חם- חובה! (כפפות/חם צוואר/כובע צמר)
מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-13 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
בואו לחוות את הקסם של שמורת הקטלב – הרשמו עכשיו למסלול הקרוב!
 
מתלבטים צרו קשר.
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-05-08T06:15:00+02:00', '2025-05-08T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-16-at-15.53.18-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-קטלב/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הכרמל, נחל אלון', 'השריפה בהרי ירושלים מאלצת אותנו שוב לחזור צפונה לחוף הכרמל, בית אורן, בקעת אלון וגם תצפית על יגור למהירים מבינכם. כמו תמיד שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤ לשעה
מאמנים :   🏃‍♀️ אילן🏃‍♀️ חגי🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון רקית, לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 השלמת קלוריות בחניון אטאטורק
		
			https://waze.com/ul/hsvbfhex8n

        
		המסלולים :
🏔 +13K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Fast Trekking.gpx

        
		🏔 +16K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Short.gpx

        
		🏔 +18.5K/800D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Rakit – Long.', 'אילן פריש', '2025-05-02T06:15:00+02:00', '2025-05-02T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-05-01-at-10.23.08.jpeg', '', 'https://waze.com/ul/hsvbfhex8n', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-fast-trekking-c6e8154","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-short-d5e705c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/rakit-long-f4a331b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/carmel-alon/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל דולב ומערת התאומים', 'הפעם נבקר בשמורת טבע נחל דולב, נחל מערה ונס הרים. ובהזדמנות זו, לקראת סיום המסלול נעצור במערת התאומים שנפתחה לקהל בתחילת החודש לאחר שהעטלפים התעוררו מנמנמת החורף שלהם...כרגיל החלוקה לקבוצות תהיה לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. תביאו פנס ראש 🔦 כדי לא לפספס את הביקור במערה.

מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤ לשעה
מאמנים :   🏃‍♀️ אילן🏃‍♀️ איילת 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון מערת התאומים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת קפה של עמית, מסילת ציון
		
			https://waze.com/ul/hsv8ukxz3e

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Dolev – Fast Trekking.gpx

        
		🏔 +16K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Dolev – Short.gpx

        
		🏔 +19K/650D, ריצה בקצב בינוני/מהיר', 'אילן פריש', '2025-04-25T06:15:00+02:00', '2025-04-25T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-04-20-at-14.39.51.jpeg', '', 'https://waze.com/ul/hsv8ukxz3e', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/hateomim-fast-trekking-42cd63c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Dolev-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/hateomim-short-584b98a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Dolev-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/hateomim-long-a2d10d3","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Dolev-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/dolev/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל אורן ודרום הכרמל', 'לקראת ערב חג שני נרוץ באיזור בית אורן ודרום הר הכרמל . נבקר בשביל ישראל, הר ערקן, הר שוקף, כפר הנוער ימין אורד ועוד. 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים. כל קבוצה בליווי מאמן.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ חגי 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון נחל אורן , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת קפה של אטאטורק, ליד מרכז מירב
		
			https://waze.com/ul/hsvbf5gqhd

        
		המסלולים :
🏔 +13K/450D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Oren – Fast Trekking.gpx

        
		🏔 +16K/650D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Oren – Short.gpx

        
		🏔 +19.5K/750D, ריצה בקצב בינוני/מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Nahal Oren – Long.gpx

        
		
.
שימו לב', 'אילן פריש', '2025-04-18T06:15:00+02:00', '2025-04-18T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-04-14-at-14.37.26.jpeg', '', 'https://waze.com/ul/hsvbf5gqhd', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-fast-trekking-6d34d46","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Oren-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-short-8b57000","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Oren-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/nahal-oren-long-52ff52a","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nahal-Oren-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/carmel-south/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - משואה', 'עוד הזדמנות לנצל את שאריות הקרירות לפני עומסי החום והלחות. הפעם בפארק בריטניה, חורבת עקבה, מערת הפעמון, תל עזקה ועוד פנינות. נצא עם 3 קבוצות בליווי 3 מאמנים, חלוקה ל3 קבוצות לפי מרחקים/קצבים. הפעם לקראת החג, אנו פותחים את שישיטרייל לקהל הרחב ללא כל עלות, מוזמנים להגיע. אנא תאמו איתנו מראש

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון מצפה משואה , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אלכוהול עלינו🍸  בכל זאת יש חג...
		
			https://bit.ly/4c8gtdp

        
		המסלולים :
🏔 +12.5K/400D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Masua – Fast Trekking.gpx

        
		🏔 +16K/500D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Masua – Short.gpx

        
		🏔 +19K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			', 'אילן פריש', '2025-04-11T06:15:00+02:00', '2025-04-11T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-04-07-at-10.05.22.jpeg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/trail-planner-map-64314c1-46","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masua-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/masua-long-2b76328","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masua-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/trail-planner-map-ec7f346-46","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masua-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/masua/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בית מאיר ויער הקדושים', 'שישיטרייל ירוק ואביבי באיזור בית מאיר ויער הקדושים. שבילים וסינגלים מאתגרים, מסביב לנחל כסלון, דרך נוף דרומית וצפונית. כמו תמיד 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי 3 מאמנים.  

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ חגי 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: אנדרטת מח"ל , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 עגלת קפה בקרבת בית מאיר, פתוחים להצעות🍸 
		
			https://waze.com/ul/hsv8uuyv1s

        
		המסלולים :
🏔 +12K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Beit Meir – Short.gpx

        
		🏔 +15.5K/700D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			 Beit Meir – Medium.gpx

        
		🏔 +18K/850D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Beit Meir – Long.gpx

        
		
.
שימו לב! 
על', 'אילן פריש', '2025-04-04T06:15:00+02:00', '2025-04-04T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_3124.jpeg', '', 'https://waze.com/ul/hsv8uuyv1s', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/beit-meir-short-bb92194","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Beit-Meir-Short.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/beit-meir-medium-298f587","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Beit-Meir-Medium.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/beit-meir-long-1763ea5","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Beit-Meir-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/kdoshim-meir/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הר טייסים, גבעת יערים', 'שישיטרייל אביבי. רמת רזיאל, גבעת יערים, עין ראפה וכמובן שמורת הר טייסים 🛩️. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אילן🏃‍♀️ חגי 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: שמורת הר טייסים , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 חומוס או ארומה בצומת אשתאול…
		
			https://waze.com/ul/hsv8uy2rg8

        
		המסלולים :
🏔 +12.5K/400D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Raziel – Fast Trekking.gpx

        
		🏔 +15K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Raziel -Yearim – Short.gpx

        
		🏔 +18K/650D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Raziel-Yearim – Long.gpx

        
		
.
שימו לב! 
על', 'אילן פריש', '2025-03-21T06:15:00+02:00', '2025-03-21T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-03-12-at-20.04.40_65f5c024.jpg', '', 'https://waze.com/ul/hsv8uy2rg8', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/tayasim-short-0d1a965","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Raziel-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-fast-trekking-ada5e0b","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Raziel-Yearim-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/raziel-yearim-short-0919b5c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Raziel-Yearim-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/yearim-tayasim/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - כסלון, שורק, אנדרטת מגילת האש', 'חג פורים בפתח 🎭 מוזמנים להגיע עם פורים סטייל 👯 ויחד נשתחרר קצת מהלחצים והמתחים. הפעם ריצה אביבית באיזור יער הקדושים, נחל שורק, מעלה שמשון וגם כרמילה למהירים יותר מבינכם. כל המסלולים עם טיפוס מכובד! כמו תמיד חלוקה ל3 קבוצות לפי מרחקים/קצבים. כל קבוצה יוצאת לשטח בליווי מאמן.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ אריק🏃‍♀️ איילת🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: אנדרטת מגילת האש , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 חומוס או ארומה בצומת אשתאול…
		
			https://waze.com/ul/hsv8utrzn9

        
		המסלולים :
🏔 +11K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Scroll of Fire – Fast Trekking.gpx

        
		🏔 +14K/640D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Scroll of Fire – Short.gpx

        
		🏔 +17.5K/900D, ריצה בקצב מהיר, תיאור מסלול', 'אילן פריש', '2025-03-14T06:15:00+02:00', '2025-03-14T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-03-09-at-13.33.02_2a756d55.jpg', '', 'https://waze.com/ul/hsv8utrzn9', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/scroll-of-fire-fast-trekking-8fdd149","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Scroll-of-Fire-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/scroll-of-fire-short-56e6a93","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Scroll-of-Fire-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/scroll-of-fire-long-7634ea6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Scroll-of-Fire-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/shimshon/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - סטף, עין כרם, הר הרצל', 'החורף עדיין איתנו... סיבה טובה לחזור לסינגלים של הסטף , לשכונת עין כרם, לטיפוס להר הרצל ועוד . כמו תמיד שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ חגי🏃‍♀️ אילן 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון סטף עליון , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 אבו גוש - חומוס אבו סעיד עם כל הפינוקים, לפי הנוהל …
		
			https://waze.com/ul/hsv8uz2e1j

        
		המסלולים :
🏔 +13.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Fast Trekking.gpx

        
		🏔 +16K/640D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein Karem – Short.gpx

        
		🏔 +19K/800D, ריצה בקצב מהיר, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Ein K', 'אילן פריש', '2025-03-07T06:15:00+02:00', '2025-03-07T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-03-03-at-18.22.00_453053f8.jpg', '', 'https://waze.com/ul/hsv8uz2e1j', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-fast-trekking-a78e17c","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-short-0a73de6","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/sataf-mt-herzl-long-7f100b7","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Karem-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ein-karem/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - תרום ויער אשתאול', 'בסופ"ש הקרוב חלקינו יפזזו בהרי אילת במסגרת ''אילת מסיב קרוסינג''. אבל לא נקפח את אלה מכם שנשארים במרכז.. שישיטרייל קריר על סינגל תרום, יער אשתאול ויער צרעה.  הרבה מקטעים טכניים בשילוב שבילים לבנים. כמו תמיד החלוקה לקבוצות תהיה לפי מרחקים קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ איילת🏃‍♀️ אריק🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: תחנת סונול "הנשיא" ליד מושב תעוז , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פוד טראק Cafe La Maya, טל השחר . לפי נוהל שישי
		
			https://waze.com/ul/hsv8ugu5rz

        
		המסלולים :
🏔 +12.5K/500D, פסט טרקינג, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Taoz – Fast Trekking.gpx

        
		🏔 +15.5K/600D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			לחצו כאן

        
		קובץ GPX:
		
			Taoz – Short.gpx

        
		🏔 +18.5K/650D, ריצה בקצ', 'אילן פריש', '2025-02-28T06:15:00+02:00', '2025-02-28T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-02-25-at-09.09.16_81c29971.jpg', '', 'https://waze.com/ul/hsv8ugu5rz', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/tarom-lap-v3-short-28f7241","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Taoz-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/tarom-lap-v3-long-4ca82b2","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Taoz-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"https://www.alltrails.com/explore/map/mesilat-zion-tarom-works-20k-65ae450","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Taoz-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/tarom/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - עין קובי', 'נשאף את האוויר הצלול ירושלמי של הרי ירושלים, נרגיש את הסלעים המחוספסים ונשמע את משב הרוח בין הסלעים. נוף ירושלמי, מזג אויר ירושלמי, וירוק ירוק ירוק.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה - ⛅️🥶🥶🥶🌤️
יוצאים בכל מזג אוויר ☺️
קורל השאירה כמה עקבות🐾🐾🐾
התארגנות עם ציוד מתאים חובה!מעיל גשם/רוח חובה! 
ביגוד חם- חובה! (כפפות/חם צוואר/כובע צמר)
מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-13 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
מתלבטים אם ההליכה הספורטיבית מתאימה לך? בוא נתחיל יחד! הצטרפו לאחד מהמסלולים השבועיים שלנו - ותפרו את הכושר הגופני, גם תמצאו שקט נפשי ותכירו אנשים טובים.
 
מתלבטים צרו קשר.
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-02-27T06:15:00+02:00', '2025-02-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-15-at-16.25.09-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-עין-קובי/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - חורשן', 'במרכז הארץ בין חיפה לתל אביב, שמורת חורשן הירוקה. מזמינה אותנו לנשום את השקט והסובב הקרוב כל כך. שילוב מאתגר של שבילי אש וסינגלים, למביני עניין.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה - ⛅️🥶🥶🥶🌤️
יוצאים בכל מזג אוויר ☺️
קורל השאירה כמה עקבות🐾🐾🐾
התארגנות עם ציוד מתאים חובה!מעיל גשם/רוח חובה! 
ביגוד חם- חובה! (כפפות/חם צוואר/כובע צמר)
מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-13 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
מתלבטים אם ההליכה הספורטיבית מתאימה לך? בוא נתחיל יחד! הצטרפו לאחד מהמסלולים השבועיים שלנו - ותפרו את הכושר הגופני, גם תמצאו שקט נפשי ותכירו אנשים טובים.
 
מתלבטים צרו קשר.
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-02-27T06:15:00+02:00', '2025-02-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_1483-scaled-e1755348088919.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-חורשן/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - כרם מהרל ודרום הכרמל', 'סערה אמיתית בדרך אלינו (קוראים לה "קרול" מסתבר) . אולי היא תצליח לקלקל לנו את התוכניות ואולי לא, בכל מקרה נצהיר כוונות 😁 הפעם נצפין מעט לדרום הכרמל. ליער עופר, עין איילה, מערת הפעמון ועוד נקודות טבע יוצאות דופן. ובין לבין נרוץ במקטעים טכניים למהדרין… כמו תמיד החלוקה לקבוצות תהיה לפי מרחקים קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.

מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מאמנים :   🏃‍♀️ חגי🏃‍♀️ אילן 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)

מיקום⛰: חניון הזיתים, יער עופר. , לינק לנקודת מפגש בווייז: 
בסיום: 🍻🍺 פוד טראק בחניון אטאתורק, לפי הנוהל …
		
			https://waze.com/ul/hsvbcet797

        
		המסלולים :
🏔 +12K/400D, פסט טרקינג, תיאור מסלול:
		
			https://bit.ly/3NVFPS3

        
		קובץ GPX:
		
			Maharal – Fast trekking.gpx

        
		🏔 +15.5K/550D, ריצה בקצב איטי/בינוני, תיאור מסלול:
		
			https://bit.ly/433tgte

        
		קובץ', 'אילן פריש', '2025-02-21T06:15:00+02:00', '2025-02-21T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-02-18-at-11.59.02_1409fee3.jpg', '', 'https://waze.com/ul/hsvbcet797', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Maharal-Fast-trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Maharal-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Maharal-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/carmel-maharal/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - פארק קנדה ומבוא חורון', 'עוד שישיטרייל חורפי וקר באיזור פארק קנדה ומבוא חורון. נבקר בתל עקד, תל קוקה, מעיין התמרים ולאורך כל מגרש המשחקים של פארק קנדה. 
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤️ 
מיקום⛰: חניית הכניסה בפארק קנדה, ווייז : https://waze.com/ul/hsv8vhk9e3 
מאמנים :   🏃‍♀️ אילן🏃‍♀️ אריק 
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות פעילות (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 קפה בלטרון
המסלולים : 
🏔 +13.5K/400D י fast trekking, לינק למסלול : https://bit.ly/3WXtB0d , לינק לקובץ ניווט :  Canada - Fast Trekking.gpx
🏔 +16.5K/500D, ריצה בקצב איטי-בינוני, לינק למסלול : https://bit.ly/4b3G0FR , לינק לקובץ ניווט : Canada-Horon - Short.gpx
🏔 +19.5K/600D, ריצה בקצב בינוני-מהיר, לינק למסלול : https://bit.ly/4b3G7kL , לינק לקובץ ניווט : Canada-Horon - Long.gpx
.

מתלבטים ? רוצים להכנס לעולם השטח ? מוזמנים להתנסות איתנו!
אילן : 0526480649
נתראה בשישי 🏃🥾
אילן פריש וצוות WeTrail', 'אילן פריש', '2025-02-14T06:15:00+02:00', '2025-02-14T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-02-12-at-09.54.21_06d6a299.jpg', '', 'https://waze.com/ul/hsv8vhk9e3', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Canada-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Canada-Horon-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Canada-Horon-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-p-canada-horon/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - יער עופר', 'החורף הפתיע והגיע במלוא הדרו - השבילים לחים, העצים רטובים והפרחים פורחים. תפאורה מושלמת לצאת לטבע ולחוות נופים ירוקים, ואוויר צלול שממלא את הריאות ברעננות. זה הזמן המושלם לצעוד בין טיפות הגשם, להתרגש מפריחה חורפית וליהנות מהקסם השקט של העונה.
המסלול נהדר למתחילים פלוס ברמת מסוגלות שמתעניינים וזאת פעם ראשונה שלהם בשטח.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מסלול מעגלי באיזור יער עופר
מזג אויר קר וחורפי - 🌦️🌦️🌦️
יוצאים בכל מזג אוויר ☺️
התארגנות עם ציוד מתאים חובה! 
מעיל גשם -חובה! ביגוד חם- חובה! 
מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-12.5 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
 
חוו חוויה טבעית מרעננת – הצטרפו למסלול השבועי שלנו והרגישו את האנרגיה הירוקה בגוף ובנפש!
מתלבטים צרו קשר.
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-02-13T06:15:00+02:00', '2025-02-13T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/דרום-הכרמל-ושביל-ישראל.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-דרום-הכרמל-שביל-ישראל-311/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין קובי ויער ביתר', 'עם שובו של החורף (או סוג של...) נחזור לעין קובי, יער ביתר, הר שלמון, יד קנדי ועוד. כמו תמיד נצא לשטח עם 3 קבוצות לאחר חלוקה לפי מרחקים/קצבים בליווי מאמן לכל קבוצה. הפעם עם קצת אקסטרה טיפוס... כולל פסט טרקינג.
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤️ 
מיקום⛰: פארק בגין , ווייז :  https://bit.ly/412nb2n  , אנא השתמשו בלינק זה בלבד!
מאמנים : אילן🏃‍♀️ חגי 🏃‍♀️ אתי 
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 קפה בבר בהר
המסלולים : 
🏔  +13K/500D, פסט טרקינג, לינק למסלול : https://bit.ly/3CMRTTM , לינק לקובץ ניווט : EinKobi - Fast Trekking.gpx
🏔  +16K/650D, ריצה בקצב איטי/בינוני, לינק למסלול : https://bit.ly/3Q0SJiU , לינק לקובץ ניווט : EinKobi - Short.gpx
🏔  +19K/800D, ריצה בקצב בינוני/מהיר, לינק למסלול : https://bit.ly/40ZJKEY , לינק לקובץ ניווט : EinKobi - Long.gpx
.

מתלבטים ? דברו עם הרצים שלנו ובואו להתנסות איתנו!
אילן : 0526480649
נתראה', 'אילן פריש', '2025-02-07T06:15:00+02:00', '2025-02-07T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-02-03-at-16.56.57_ee3f487b.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinKobi-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinKobi-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/EinKobi-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-einkobi-aminadav/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'Masada Adventure Run', 'ממשיכים עם המסורת, אחת למספר שבועות נהפוך את שישיטרייל לחגיגה אחת גדולה. עם מסלולים יותר אקזוטיים, יותר מאתגרים, הכל הרבה יותר...מועדון WeTrail מזמין את קהילת אוהבי השטח והטבע להצטרף לריצת הרים מדברית ביום שישי 31/1 באזור ים המלח ומצדה. מעלה אלעזר, מעלה ענבה, נחל צאלים ועוד. שילוב של שבילים לבנים. הרבה סינגלים והרבה טיפוס, כמו שכולנו אוהבים.
 
◀ מתי בדיוק ⏰ : יום שישי בבוקר, 31/1, 06:15 התכנסות. 06:30 תזוזה לאחר תדריך וחלוקה לקבוצות. שימו 🧡
◀  מיקום 📌  : חניון הדקלים במצדה , ווייז : https://waze.com/ul/hsv94hu238
◀ מה להביא : חובה להגיע עם אוכל וכמות מים המתאימה לאורך המסלולים 🚰 שזה אומר לפחות 2 ליטר!
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ15 ועד 24קמ עם קטעים טכניים וטיפוס מצטבר מכובד!, עליות וירידות כמו שאנחנו אוהבים (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות. 
◀  המשתתפים יחולקו ל3 קבוצות שינועו בליווי מאמנים בלבד! שכמובן גם ידריכו ויתנו טיפים מועילים. הח', 'אילן פריש', '2025-01-31T06:15:00+02:00', '2025-01-31T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/masada_event.jpeg', '', 'https://waze.com/ul/hsv94hu238', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masada-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masada-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masada-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/masada-adventure-run/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נחל כפירה', 'עוד שישיטרייל חורפי בשמורת נחל כפירה, נטף הר עוזרר ועוד.. שילוב של מסלולים טכנים עם שבילים לבנים, הפעם עם קצת יותר טיפוס מהרגיל 😈. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. (כולל קבוצת fast trekking) התנועה בליווי מאמן צמוד לכל קבוצה.
◀ מתי בדיוק ⏰ 06:00 התכנסות. 06:15 תזוזה. שימו 🧡
◀  מיקום 📌 : חניון עפר, ליד נטף , ווייז :  https://bit.ly/3DUpc51  . שימו לב להשתמש בלינק הזה בלבד!
◀ מה להביא : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2 ליטר! 
◀ מאמנים :   🏃‍♀️ אילן 🏃‍♀️ חגי 🏃‍♀️ אתי
◀ מה עושים אחרי: 🥘 השלמת קלוריות כמובן. חומוס אבו סעיד, אבו גוש 
 
המסלולים : 
🏔 +12.5k/500D, פסט טרקינג, לינק למסלול : https://bit.ly/4jxgo8i , לינק לקובץ ניווט : Nataf - Fast Trekking.gpx
🏔 +15k/650D, ריצה בקצב איטי/בינוני, לינק למסלול : https://bit.ly/40neXAp , לינק לקובץ ניווט : Nataf - Short.gpx
🏔 +18.5k/850D, ריצה בקצב בינוני/מהיר, לינק למסלול : https://bit.ly/40Hv7F9 , ל', 'אילן פריש', '2025-01-24T06:15:00+02:00', '2025-01-24T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-01-18-at-09.31.45_f4ab59d9.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nataf-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-kfira/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - שמורת סנסן', 'שישיטרייל חורפי וירוק למהדרין. חוזרים להכי יפה שהחורף יכול להציע בהרי ירושלים. חורבת חנות, מטע, בר גיורא ושמורת סנסן. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. (כולל קבוצת fast trekking) התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים ועד לסינגלים מאתגרים.
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤️ 
מיקום⛰: חניית חורבת חנות, ווייז : https://waze.com/ul/hsv8umkzvh
מאמנים :   🏃‍♀️ אילן  🏃‍♀️  אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות(שזה אומר – לפחות 2 ליטר)
בסיום: 🥃🍷 נקפוץ לפוד טראק של איתיאלה במושב מטע, מומלץ!
.

המסלולים : 
🏔 13 קמ, Fast Trekking, לינק למסלול : https://bit.ly/4jahhU3 , לינק לקובץ ניווט : Sansan - Fast Trekking.gpx
🏔 16.5 קמ, לינק למסלול : https://bit.ly/4jgwFOS  , לינק לקובץ ניווט : Sansan - Short.gpx
🏔 19.5 קמ, לינק למסלול : https://bit.ly/40bTo5W , לינק לקובץ ניווט : Sansan - Long.gpx
.

מתלבטים ? רוצים להכנס לעולם השטח ? בואו לאימו', 'אילן פריש', '2025-01-17T06:15:00+02:00', '2025-01-17T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-01-13-at-11.48.35_bb53e2ca.jpg', '', 'https://waze.com/ul/hsv8umkzvh', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sansan-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sansan-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sansan-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-sansan/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - חוטם הכרמל', 'מזמינה אתכם למסלול מרהיב לחוות את פריחת החורף בחוטם הכרמל - נצעד יחד בנתיב עתיק בין צמחיית בר פורחת, ונופים דרמטיים שנשקפים אל הים.
המסלול נהדר למתחילים ברמת מסוגלות שמתעניינים וזאת פעם ראשונה שלהם בשטח.
המסלול הקרוב ביום חמישי נצא באור ראשון.
מסלול מעגלי בחוטם הכרמל
מזג אויר אופייני לעונה - 🌦️🌦️🌦️
יוצאים בכל מזג אוויר ☺️
התארגנות עם ציוד מתאים חובה! 
מעיל גשם -חובה! ביגוד חם- חובה! 
מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!
המסלול הוא כ-11 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים. 
להרשמה ומיקום צרו קשר בפרטי.
בואו לצעוד עם עצמכן במסלול אחד בשבוע, תנועה שתחזק את הגוף ותשקיט את הנפש!
מתלבטים צרו קשר
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-01-16T06:15:00+02:00', '2025-01-16T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-15-at-15.09.39-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/weekly-hike-trail-neve-shalom-467/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'Galilee Adventure Run', 'חוזרים לצפון! מועדון WeTrail  שמח לעדכן על מהדורה חורפית של WeTrail Adventure Run שתתקיים בהרי הגליל
אחת למספר שבועות, נתרחק קצת יותר מהמרכז ונהפוך את שישיטרייל לחגיגה אחת גדולה. עם מסלולים יותר אקזוטיים, יותר מאתגרים, הכל הרבה יותר... הפעם סוף סוף חוזרים לצפון. מועדון WeTrail מזמין את קהילת אוהבי השטח והטבע להצטרף לריצת שטח חוויתית שתתחיל עם טיפוס להר אדיר לאחר הזריחה 🌅 נרוץ באיזור סאסא, הר אדיר, חורפיש, הר מירון ועוד..
◀ מתי בדיוק ⏰ : יום שישי בבוקר, 10/1/25, שימו 🧡 06:00 התכנסות. 06:15 תזוזה לאחר תדריך וחלוקה לקבוצות
◀  מיקום 📌 : חורבת חממה , ווייז : https://waze.com/ul/hsvc5v3her
◀ מה להביא : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2.5 ליטר!
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ16 ועד 25קמ עם קטעים טכניים, עליות וירידות כמו שאנחנו אוהבים (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות. וכן גם לאלה מכם שהולכים ולא רצים!
◀  המשתתפים יחול', 'אילן פריש', '2025-01-10T06:15:00+02:00', '2025-01-10T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_2551-1.jpeg', '', 'https://waze.com/ul/hsvc5v3her', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hamama-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hamama-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hamama-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/galilee-adventure-run/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - נווה שלום', '#מסלול_אחד_בשבוע 👣➕
החורף מזמין אותנו לצאת לטבע ולחוות נופים ירוקים, נחלים זורמים ואוויר צלול שממלא את הריאות ברעננות. זה הזמן המושלם לצעוד בין טיפות הגשם, להתרגש מפריחה חורפית וליהנות מהקסם השקט של העונה.המסלול נהדר למתחילים פלוס ברמת מסוגלות שמתעניינים וזאת פעם ראשונה שלהם בשטח.  מסלול שיש בו הכל מהכל במינון הנכון. קצת עליות, ירוק, שבילים לבנים, סניגלים. המסלול בליווי מאמן צמוד. מזג אויר אופייני לעונה - 🌦️🌦️🌦️יוצאים בכל מזג אוויר ☺️התארגנות עם ציוד מתאים חובה!
מעיל גשם -חובה! ביגוד חם- חובה!מים 2.5 ליטר (חובה!!) + נשנוש למהלך המסלול, נעלי שטח לא עם סוליה חלקה-חשוב מאד!!המסלול הוא כ-14.5 ק״מ, משוער 3.5-5 שעות.
מסיימים לפני הצהריים.
להרשמה ומיקום צרו קשר בפרטיתנו לעצמכם מתנה קטנה של איזון עם מסלול אחד בשבוע - לגוף ולנפש!
מתלבטים צרו קשר
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2025-01-09T06:15:00+02:00', '2025-01-09T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-09-24-at-11.17.29_07b45bd4.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/weekly-hike-trail-neve-shalom/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - הר הכרמל, יגור', 'שישיטרייל צפוני וחורפי. הר הכרמל במלוא תפארתו. נבקר באיזור בית אורן, שביל הדרוזים, יגור, הר אלון ועוד. 3 מסלולים עם חלוקה ל3 קבוצות לפי מרחקים/קצבים בליווי מאמנים. 
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤️ 
מיקום⛰: חניון הר אלון, ווייז : https://waze.com/ul/hsvbfjr59d
מאמנים :   🏃‍♀️ אתי 🏃‍♀️ חגי 🏃‍♀️ אילן
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 חומוס אבו עלי בפורדיס, כמיטב המסורת.
המסלולים : 
🏔 11 קמ, Fast Trekking, לינק למסלול : https://bit.ly/3FMsh8x , לינק לקובץ ניווט : Har Alon - Fast Trekking.gpx
🏔 14.5 קמ, ריצה בקצב איטי/בינוני, לינק למסלול : , לינק לקובץ ניווט : Har Alon - Short.gpx
🏔 17.5 קמ, ריצה בקצב בינוני/מהיר, לינק למסלול :  , לינק לקובץ ניווט : Har Alon - Long.gpx
עושה לכם חשק ? רוצים להכיר ? פשוט תכתבו לנו ונפגש בשטח.
אילן : 0526480649
נתראה בשישי 🏃🥾
אילן פריש וצוות WeTrail', 'אילן פריש', '2024-12-27T06:15:00+02:00', '2024-12-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-12-22-at-15.13.30_62e80f5c.jpg', '', 'https://waze.com/ul/hsvbfjr59d', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Har-Alon-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Har-Alon-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Har-Alon-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-carmel-yagur/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - נחל אורן', 'מסלול אחד בשבוע - בית אורן . מסלול יפהפה ומאתגר  המשלב יער, נחל ונגיעות של אחו. המסלול בליווי מאמן מוסמך  צמוד. מסלול מעגלי מאתגר ומיוחד שלא ישאיר אתכם אדישים, אורך המסלול כ-12 ק"צ, משוער 3-5 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
WINTER IS COMING!
מזג אויר אופייני לעונה החורפית / קצת גשם/ קצת רטוב/ קצת עננים   יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 2.5  ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
מסלול אחד בשבוע - תנו לעצמכם מתנה קטנה של איזון עם מסלול אחד בשבוע  - לגוף ולנפש! 
מתלבטים צרו קשר.

נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2024-12-26T06:15:00+02:00', '2024-12-26T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-15-at-11.52.56-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-נחל-אורן/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נווה שלום', 'סופ"ש הקרוב אנחנו יוצאים לדזרט קרוסינג 🏃‍♀️🏃‍♀️ אבל לאלה מכם שלא יחגגו איתנו במדבר מוזמנים להצטרף לשישיטרייל אינטימי באזור נווה שלום, תעוז, תרום וכפר אוריה. על השבילים המהירים של דרך בורמה בשילוב סינגלים מעניינים...
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤️ 
מיקום⛰: כניסה לנווה שלום , ווייז : https://waze.com/ul/hsv8v5bhb8
מאמנים : אריק🏃‍♀️ איילת
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשעתיים וחצי עד שלוש (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 קפה מהיר בלטרון
המסלולים : 
🏔 14.5 קמ, ריצה בקצב איטי/בינוני , לינק למסלול : https://bit.ly/3vivC9i , לינק לקובץ ניווט : NeveShalom - Short.gpx
🏔 18 קמ, ריצה בקצב בינוני/מהיר, לינק למסלול : https://bit.ly/3jtG5vT , לינק לקובץ ניווט : NeveShalom - Long.gpx
מתלבטים ? דברו עם הרצים שלנו ובואו להתנסות איתנו!
אילן : 0526480649

סופ"ש נעים 🏃🥾
אילן פריש וצוות WeTrail', 'אילן פריש', '2024-12-20T06:15:00+02:00', '2024-12-20T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-12-17-at-16.26.50_fa52ed72.jpg', '', 'https://waze.com/ul/hsv8v5bhb8', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/NeveShalom-Short.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/NeveShalom-Long.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/NeveShalom-Short.gpx\\"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-neve-shalom-2/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - אבן ספיר', 'ה"אין גשם" מייבש אותנו אבל בעין עוזי, עין איתמר, עין לבן נוכל להתרטב קצת... למי שיטבול בלפחות שניים מהם מובטח צ''ופר נחמד ✍️ המסלולים כמו תמיד עם שילוב של שבילים לבנים, סינגלים מאתגרים וקצת מקטעי כביש . חלוקה לקבוצות לפי מרחקים וקצבים. התנועה בליווי מאמן צמוד לכל קבוצה.
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מיקום⛰: אבן ספיר (חניית כורכר לפני הכניסה לישוב), ווייז : http://bit.ly/3SvlS6h
מאמנים :   🏃‍♀️ יואב🏃‍♀️ חגי 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר – לפחות 1.5 ליטר)
בסיום: 🍪🎂🍳🍔 לפי הנוהל, חומוס אבו סעיד באבו גוש 
המסלולים : 
🏔 13 קמ, Fast Trekking, לינק למסלול : https://bit.ly/3R5TRSs , לינק לקובץ ניווט : Even Sapir - Fast Trekking.gpx
🏔 16 קמ, ריצה בקצב איטי/בינוני, לינק למסלול : https://bit.ly/3Rf5K8W , לינק לקובץ ניווט : Even Sapir - Short.gpx
🏔 19 קמ, ריצה בקצב בינוני/מהיר, לינק למסלול : https://bit.ly/3RqL0fo , לינק לקובץ ניווט : Even Sapir', 'אילן פריש', '2024-12-13T06:15:00+02:00', '2024-12-13T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-12-09-at-17.54.45_b3a02b16.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Even-Sapir-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Even-Sapir-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Even-Sapir-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-evensapir/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - בר בהר', 'ממסלול אחד בשבוע - בר בהר. מסלול מאתגר המשלב מגוון של עליות וירידות מקביל לנחל קטלב. המסלול בליווי מאמן צמוד. מסלול מעגלי מאתגר ומגוון בתאווי שטח, אורך המסלול כ-12 ק"מ, משוער 3-4 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני קצת סתווי לעונה  יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 2.5 ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
מסלול אחד בשבוע - הדרך המושלמת לשמור על כושר ולמצוא רגע של שלווה לנפש!
מתלבטים צרו קשר
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2024-12-12T06:15:00+02:00', '2024-12-12T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_6605-scaled.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/weekly-hike-trail-bar-bahar/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'Ein Gedi Adventure Run', 'ממשיכים עם המסורת, אחת למספר שבועות נהפוך את שישיטרייל לחגיגה אחת גדולה. עם מסלולים יותר אקזוטיים, יותר מאתגרים, הכל הרבה יותר...מועדון WeTrail מזמין את קהילת אוהבי השטח והטבע להצטרף לריצת שטח חוויתית ביום שישי 29/11. הפעם באזור ים המלח ועין גדי. שמורת נחל ערוגות, נחל דוד ועוד. שילוב של שבילים לבנים. הרבה סינגלים והרבה טיפוס, כמו שאנחנו אוהבים.
◀ מתי בדיוק ⏰ : יום שישי בבוקר, 29/11, 05:45 התכנסות. 06:00 תזוזה לאחר תדריך וחלוקה לקבוצות. שימו 🧡
◀  מיקום 📌  : חניית הכניסה לבית ספר שדה עין גדי , ווייז : https://waze.com/ul/hsv95j2y4z
◀ מה להביא : חובה להגיע עם אוכל וכמות מים המתאימה לאורך המסלולים 🚰 שזה אומר לפחות 3 ליטר!
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ11 ועד 21קמ עם קטעים טכניים וטיפוס מצטבר מכובד!, עליות וירידות כמו שאנחנו אוהבים (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות. 
◀  המשתתפים יחולקו ל3 קבוצות שינועו בליווי מאמנים בלבד! שכמובן גם ידריכו ויתנו ', 'אילן פריש', '2024-11-29T06:15:00+02:00', '2024-11-29T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-11-12-at-15.59.11_f82638a2.jpg', '', 'https://waze.com/ul/hsv95j2y4z', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Gedi-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Gedi-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Ein-Gedi-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ein-gedi-adventure-run/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - בית אורן', 'מסלול אחד בשבוע - בית אורן . מסלול יפהפה ומאתגר  המשלב יער, נחל ונגיעות של אחו. המסלול בליווי מאמן מוסמך  צמוד. מסלול מעגלי מאתגר ומיוחד שלא ישאיר אתכם אדישים, אורך המסלול כ-12 ק"צ, משוער 3-5 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
WINTER IS COMING!
מזג אויר אופייני לעונה החורפית / קצת גשם/ קצת רטוב/ קצת עננים   יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 2.5  ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
מסלול אחד בשבוע - תנו לעצמכם מתנה קטנה של איזון עם מסלול אחד בשבוע  - לגוף ולנפש! 
מתלבטים צרו קשר.

נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2024-11-28T06:15:00+02:00', '2024-11-28T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-15-at-13.38.44-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-בית-אורן/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בר בהר, נס הרים', 'שישיטרייל ירושלמי לאחר כמה ימי גשם.. נס הרים, חורבת איטב, נחל קטלב ושורק. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❣️
מיקום⛰: מתחם בר בהר ליד נס הרים , ווייז : https://waze.com/ul/hsv8uw14em
מאמנים :   🏃‍♀️ אילן 🏃‍♀️  איילת 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשעתיים וחצי עד שלוש (שזה אומר – לפחות 2 ליטר)
בסיום: 🍹🍷סיידר חם בבר בהר
המסלולים : 
🏔 12.5 קמ, fast trekking, לינק למסלול : https://bit.ly/4fOXTth , לינק לקובץ ניווט : Nes Harim - Fast Trekking.gpx
🏔 15.5 קמ, ריצה בקצב איטי-בינוני, לינק למסלול : https://bit.ly/4ezWtS8 , לינק לקובץ ניווט : Nes Harim - Short.gpx
🏔 18.5 קמ, ריצה בקצב בינוני-מהיר, לינק למסלול : https://bit.ly/48WLLUD , לינק לקובץ ניווט : Nes Harim - Long.gpx
מתלבטים ? רוצים להכנס לעולם השטח ? דברו איתנו!
אילן : 0526480649
נתראה בשישי 🏃🥾
אילן ', 'אילן פריש', '2024-11-22T06:15:00+02:00', '2024-11-22T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-11-17-at-15.53.47_03becb7e.jpg', '', 'https://waze.com/ul/hsv8uw14em', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nes-Harim-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nes-Harim-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Nes-Harim-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-nes-harim-bar-bahar/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בית אורן וחוף הכרמל', 'שישיטרייל צפוני באיזור חוף הכרמל, בית אורן, בקעת אלון וגם תצפית על יגור למהירים מבינכם. כמו תמיד שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤️ 
מיקום⛰: חניון רקית, ווייז : https://waze.com/ul/hsvbfhex8n
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אתי 🏃‍♀️ חגי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 חומוס אבו עלי בפורדיס, מסורת זו מסורת...
המסלולים : 
🏔 11.5 קמ, fast trekking, לינק למסלול : http://bit.ly/3X4ijWC , לינק לקובץ ניווט : Rakit - Fast Trekking.gpx
🏔 14.5 קמ, איצה בקצב איטי/בינוני, לינק למסלול : http://bit.ly/3AmPkUi  , לינק לקובץ ניווט :  Rakit - Short.gpx
🏔 18.5 קמ, ריצה בקצב בינוני/מהיר, לינק למסלול : http://bit.ly/3hOiuFq , לינק לקובץ ניווט : Rakit - Long.gpx
מתלבטים ? רוצים להכנס לעולם השטח ? בואו להתנסות איתנו!
אילן : 0526480649
נת', 'אילן פריש', '2024-11-15T06:15:00+02:00', '2024-11-15T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-11-11-at-12.34.54_89ba6955.jpg', '', 'https://waze.com/ul/hsvbfhex8n', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Rakit-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-beit-oren-carmel/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'East Ramon Adventure Run', 'גם בתקופה המאתגרת, שומרים על המסורת, אחת למספר שבועות נהפוך את שישיטרייל לחגיגה אחת גדולה. עם מסלולים יותר אקזוטיים, יותר מאתגרים, הכל הרבה יותר... והפעם נפתח את עונת המדבר במזרח מכתש רמון. שמורת מצוק הצינים, הר ארדון, נחל קמאי, נחל סהרונים ועוד. שילוב של שבילים לבנים, סינגלים וגם קצת כביש. נעבור באין ספור חורבות ואתרים מעניינים.
מועדון WeTrail מזמין את קהילת אוהבי השטח והטבע להצטרף לריצת שטח חוויתית ביום שישי 1/11. פתיחת עונת החורף והמדבר
◀ מתי בדיוק ⏰ : יום שישי מוקדם בבוקר, 1/11, 05:15 התכנסות. 05:30 תזוזה לאחר תדריך וחלוקה לקבוצות. שימו 🧡
◀  מיקום 📌  : חניון יום סהרונים , ווייז : https://waze.com/ul/hsv2y5jf74
◀ מה להביא : חובה להגיע עם אוכל וכמות מים המתאימה לאורך המסלולים 🚰 שזה אומר לפחות 3 ליטר!
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ15 ועד 26קמ עם קטעים טכניים, עליות וירידות כמו שאנחנו אוהבים (פרטי המסלולים למטה), המסלולים מתאימים לכל רמות הריצה/מרחקים/מהירות. 
◀  המשתתפים י', 'אילן פריש', '2024-11-01T06:15:00+02:00', '2024-11-01T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_5048.jpeg', '', 'https://waze.com/ul/hsv2y5jf74', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/East-Ramon-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/East-Ramon-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/East-Ramon-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/ramon-adventure-run/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - בית מאיר, אשתאול, מסילת ציון', 'ישר בסיום החג וממש לפני שעון החורף, שישיטרייל סתווי באיזור בית מאיר, יער אשתאול ומסילת ציון. כמו תמיד, 3 קבוצות בליווי 3 מאמנים. גם קבוצת fast trekking. שילוב של שבילים וסינגלים מאתגרים. 
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מיקום⛰: אנדרטת מח"ל, ווייז : https://waze.com/ul/hsv8uuyv1s 
מאמנים :   איילת🏃‍♀️  חגי 🏃‍♀️ אילן
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר 2 ליטר לפחות)
בסיום 🥐🥗🥙🥤 : סי קפה, לטרון
המסלולים : 
🏔 12.5 קמ, Fast Trekking, לינק למסלול : https://bit.ly/45U4S0h  , לינק לקובץ ניווט : Mahal-Eshtaol - Fast Trekking.gpx
🏔 15 קמ, ריצה בקצב איטי עד בינוני, לינק למסלול : https://bit.ly/3zDhMUs , לינק לקובץ ניווט : Mahal-Eshtaol - Short.gpx
🏔 18 קמ, ריצה בקצב בינוני עד מהיר, לינק מסלול : https://bit.ly/4czjHI1 , לינק לקובץ ניווט : Mahal-Eshtaol - Long.gpx
מתלבטים ? רוצים להכנס לעולם השטח ? בואו לאימון נסיון!
אילן : 0526480649
נתראה בשישי 🏃🥾
אילן פריש ו', 'אילן פריש', '2024-10-25T06:15:00+02:00', '2024-10-25T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-10-21-at-09.27.48_dac86381.jpg', '', 'https://waze.com/ul/hsv8uuyv1s', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mahal-Eshtaol-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mahal-Eshtaol-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Mahal-Eshtaol-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-meir-zion/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - רמת רזיאל, גבעת יערים', 'שישיטרייל של חוה"מ סוכות. רמת רזיאל, גבעת יערים, עין ראפה וכמובן שמורת הר טייסים 🛩️. כרגיל חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים וסינגלים מאתגרים.
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤️ לשעת הכינוס
מיקום⛰: חניון שמורת הר טייסים, ווייז :  https://waze.com/ul/hsv8uy2rg8
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ איילת 🏃‍♀️ יואב
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשעתיים וחצי עד שלוש (שזה אומר – לפחות 2 ליטר)
בסיום: 🍪🎂🍳🍔 חומוס או ארומה בצומת אשתאול
המסלולים : 
🏔 12 קמ, Fast Trekking, לינק למסלול : https://bit.ly/3U7mHEa , לינק לקובץ ניווט : Raziel - Fast Trekking.gpx
🏔 15.5 קמ, ריצה בקצב איטי/בינוני, לינק למסלול : https://bit.ly/3YmARnJ , לינק לקובץ ניווט : Raziel -Yearim - Short.gpx
🏔 18 קמ, ריצה בקצב בינוני/מהיר, לינק מסלול : https://bit.ly/4h0JOdA , לינק לקובץ ניווט : Raziel-Yearim - Long.gpx
מתלבטים ? דברו איתנו ובואו לאימון נסיון!
אילן  ', 'אילן פריש', '2024-10-18T06:15:00+02:00', '2024-10-18T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-10-12-at-17.10.40_176a3006.jpg', '', 'https://waze.com/ul/hsv8uy2rg8', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Raziel-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Raziel-Yearim-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Raziel-Yearim-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-raziel/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - כרם מהרל ויער עופר', 'קצת לפני הארוחה המפסקת הפעם נצפין מעט לדרום הכרמל. ליער עופר, עין איילה, מערת הפעמון ועוד נקודות טבע יוצאות דופן. ובין לבין נרוץ במקטעים טכניים למהדרין... כמו תמיד החלוקה לקבוצות תהיה לפי מרחקים קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מיקום⛰: חניון הזיתים, יער עופר.  ווייז :  https://waze.com/ul/hsvbcet797
מאמנים :   🏃‍♀️ יואב 🏃‍♀️ אילן 🏃‍♀️ איילת
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשעתיים וחצי עד שלוש (שזה אומר – לפחות 2 ליטר)
בסיום: 🍻🍺 פוד טראק בחניון אטאתורק, לפי הנוהל ...
המסלולים : 
🏔 12 קמ, פסט טרקינג, לינק למסלול : https://bit.ly/4dyxq1x , לינק לקובץ ניווט : K.Maharal - Fast Trekking.gpx
🏔 15 קמ, ריצה בקצב איטי-בינוני, לינק למסלול : https://bit.ly/3NgcGkg , לינק לקובץ ניווט : K.Maharal - Short.gpx
🏔 18 קמ, ריצה בקצב בינוני-מהיר, לינק מסלול : https://bit.ly/3YfmVMk , לינק לקובץ ניווט : K.Maharal - Long.gpx
מתלבטים ? רוצים להכנס לע', 'אילן פריש', '2024-10-11T06:15:00+02:00', '2024-10-11T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-10-05-at-16.08.49_75ac278a.jpg', '', 'https://waze.com/ul/hsvbcet797', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/K.Maharal-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/K.Maharal-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/K.Maharal-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-hof-hakarmel-372/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - סטף, עין כרם', 'שישיטרייל של חג. נטעם מהסינגלים של הסטף , נבקר בשכונת עין כרם, נטפס להר הרצל ועוד . כמו תמיד שילוב של שבילים לבנים ועד לסינגלים מאתגרים. חלוקה לקבוצות לפי מרחקים/קצבים. התנועה בליווי מאמן צמוד לכל קבוצה.
מתי⏰: 06:00 התכנסות. 06:15 תזוזה. שימו ❤
מיקום⛰: הר איתן (בית קפה סטף) , ווייז : https://waze.com/ul/hsv8uz2e1j 
מאמנים :   🏃‍♀️ אילן 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות בממוצע (שזה אומר – לפחות 2.5 ליטר)
בסיום: 🍪🎂🍳🍔 מסורת זו מסורת! חומוס אבו סעיד כמובן, אבו גוש 
המסלולים : 
🏔 13קמ, פסט טרקינג, לינק למסלול : https://bit.ly/3Y6rzMz , לינק לקובץ ניווט : Sataf - Fast Trekking.gpx
🏔 16 קמ, ריצה בקצב איטי/בינוני, לינק מסלול : https://bit.ly/3ZHXQux , לינק לקובץ ניווט : Sataf - Short.gpx
🏔 19קמ, ריצה בקצב בינוני/מהיר, לינק מסלול : https://bit.ly/3zGDyXw , לינק לקובץ ניווט : Sataf-Mt Herzl - Long.gpx
מתלבטים ? רוצים להכנס לעולם השטח ? בואו לאימון נסיון!
�', 'אילן פריש', '2024-10-04T06:15:00+02:00', '2024-10-04T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-09-30-at-16.55.46_c9220880.jpg', '', 'https://waze.com/ul/hsv8uz2e1j', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sataf-Fast-Trekking-2.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sataf-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Sataf-Mt-Herzl-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-sataf-einkarem/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - חורבת חנות ושמורת סנסן', 'בעקבות דחיית מרוץ "רצים על פתוח" נקיים שישיטרייל כמנהגנו, נחזור לחורבת חנות, מטע, בר גיורא ושמורת סנסן. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. (כולל קבוצת fast trekking) התנועה בליווי מאמן צמוד לכל קבוצה. שילוב של שבילים לבנים ועד לסינגלים מאתגרים.
למרות הכל אנחנו כאן! ולכן בסיום נשתה קצת אלכוהול לקראת השנה החדשה 🥃🍷
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤️ 
מיקום⛰: חניית חורבת חנות, ווייז : https://waze.com/ul/hsv8umkzvh
מאמנים :   🏃‍♀️ אילן  🏃‍♀️  איילת🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות(שזה אומר – לפחות 2 ליטר)
בסיום: 🥃🍷 נארגן פריסה במקום. אלכוהול עלינו 
המסלולים : 
🏔 13 קמ, Fast Trekking, לינק למסלול : https://bit.ly/3MVnvZS , לינק לקובץ ניווט : Hanot-SanSan – Fast Trekking.gpx 
🏔 16 קמ, לינק למסלול : https://bit.ly/3w7JtCV  , לינק לקובץ ניווט : Hanot-Short.gpx
🏔 19 קמ, לינק למסלול : https://bit.ly/49fqvJq , לינק לקובץ ניווט : Hanot-Long.gpx
מתלבטים ', 'אילן פריש', '2024-09-27T06:15:00+02:00', '2024-09-27T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-09-24-at-11.17.29_07b45bd4.jpg', '', 'https://waze.com/ul/hsv8umkzvh', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot-SanSan-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot-Short_1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Hanot-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-sansan-hanot/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - עין קובי ויער ביתר', 'עם תחילת הסתיו נחזור לעין קובי, יער ביתר, נחל רפאים, שמורת הרי יהודה, שביל ישראל. כמו תמיד נצא לשטח עם 3 קבוצות לאחר חלוקה לפי מרחקים/קצבים, בליווי מאמן לכל קבוצה. כולל פסט טרקינג.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤️ 
מיקום⛰: עין קובי , ווייז :  https://waze.com/ul/hsv8urp7wr
מאמנים : אריק 🏃‍♀️ יואב🏃‍♀️ אתי 
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשלוש שעות (שזה אומר – לפחות 2.5 ליטר)
בסיום: 🍪🎂🍳🍔 קפה בבר בהר
המסלולים : 
🏔  +12K/450D, פסט טרקינג, לינק למסלול : https://bit.ly/3XxKX4W , לינק לקובץ ניווט : Kobi - Fast Trekking.gpx
🏔  +15K/600D, ריצה בקצב איטי/בינוני, לינק למסלול : https://bit.ly/3xv5zQS , לינק לקובץ ניווט : Kobi - Short.gpx
🏔  +18K/700D, ריצה בקצב בינוני/מהיר, לינק למסלול : https://bit.ly/4bbCgR3 , לינק לקובץ ניווט : Kobi - Long.gpx
מתלבטים ? דברו עם הרצים שלנו ובואו להתנסות איתנו!
אילן : 0526480649
נתראה בשישי 🏃🥾
צוות WeTrail', 'אילן פריש', '2024-09-20T06:15:00+02:00', '2024-09-20T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-09-14-at-18.00.43_e25b5c47.jpg', '', 'https://waze.com/ul/hsv8urp7wr', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kobi-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-einkobi-beitar/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - בר בהר', 'מסלול אחד בשבוע - בר בהר. מסלול מאתגר המשלב מגוון של עליות וירידות מקביל לנחל קטלב. המסלול בליווי מאמן צמוד. מסלול מעגלי מאתגר ומגוון בתאווי שטח, אורך המסלול כ-12 ק"צ, משוער 3-4 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני קצת סתווי לעונה  יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 2.5 ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
מסלול אחד בשבוע - תתחילו את הסופשבוע עם מסלול אחד שיעשה טוב גם לנשמה!

נתראה בחמישי🏃🥾

צוות WeTrail', 'אילן פריש', '2024-09-19T06:15:00+02:00', '2024-09-19T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_6605-scaled.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-בר-בהר/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - פארק קנדה', 'מסלול אחד בשבוע - פארק קנדה. מסלול רגוע המשלב טעימה של עליות וירידותו נושק למבוא חורון. המסלול בליווי מאמן צמוד. מסלול מעגלי נהדר למתחילים, אורך המסלול כ-12 ק"צ, משוער 3-4 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי
מזג אויר אופייני לעונה  יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 2.5 ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
מסלול אחד בשבוע - פעילות לגוף והזדמנות לרפא את הנפש!
מתלבטים צרו קשר
נתראה בחמישי🏃🥾
צוות WeTrail', 'אילן פריש', '2024-09-12T06:15:00+02:00', '2024-09-12T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/image_123650291-1.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-דרום-הכרמל-שביל-ישראל-115/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - נטף, נחל כפירה', 'חוזרים להר הרוח, נחל כפירה ונטף. שילוב של מסלולים טכנים עם שבילים לבנים (לא יותר מידי...), הפעם עם קצת יותר טיפוס מהרגיל 😈. כרגיל 3 קבוצות עם חלוקה לפי מרחקים וקצבים. (כולל קבוצת fast trekking) התנועה בליווי מאמן צמוד לכל קבוצה.
◀ מתי בדיוק ⏰ 05:45 התכנסות. 06:00 תזוזה. שימו 🧡
◀  מיקום 📌 : חניון עפר, ליד נטף , ווייז :  https://bit.ly/3DUpc51  . שימו לב להשתמש בלינק הזה בלבד!
◀ מה להביא : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2.5 ליטר! 
◀ מאמנים :   🏃‍♀️ איילת🏃‍♀️ אריק 🏃‍♀️ אתי
◀ מה עושים אחרי: 🥘 השלמת קלוריות כמובן. חומוס אבו סעיד, אבו גוש 
 
המסלולים : 
🏔 +11k/450D, פסט טרקינג, לינק למסלול :  , לינק לקובץ ניווט : Kfira - Fast Trekking.gpx
🏔 +14k/600D, ריצה בקצב איטי/בינוני, לינק למסלול :  , לינק לקובץ ניווט : Kfira - Short.gpx
🏔 +17k/800D, ריצה בקצב בינוני/מהיר, לינק למסלול : , לינק לקובץ ניווט : Kfira - Long.gpx
נתראה על השבילים!
אילן פריש וצוות WeTrai', 'אילן פריש', '2024-09-06T06:15:00+02:00', '2024-09-06T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-08-22-at-16.42.26_1d3106a2.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kfira-Fast-Trekking-1.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kfira-Short-1.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Kfira-Long-1.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/friday-trail-nataf-yitle/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - דרום הכרמל ושביל ישראל', 'מסלול אחד בשבוע - דרום הר הכרמל ושביל ישראל. מסלול יפהפה המגיע למערה ומקיף את כפר האומנים עין הוד וניר עציון. המסלול בליווי מאמן צמוד. מסלול מעגלי נהדר למתחילים ושאר החברים, אורך המסלול כ-12 ק"צ, משוער 3-4 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי

מזג אויר אופייני לעונה  יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 3 ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
תנו לעצמכם מתנה קטנה של איזון עם מסלול אחד בשבוע = לגוף ולנפש!

מתלבטים צרו קשר.
נתראה בחמישי🏃🥾

צוות WeTrail', 'אילן פריש', '2024-09-05T06:15:00+02:00', '2024-09-05T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/דרום-הכרמל-ושביל-ישראל.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-דרום-הכרמל-שביל-ישראל/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - פארק קנדה ומבוא חורון', 'סוגרים את החופש הגדול עם שישיטרייל באיזור פארק קנדה ומבוא חורון. כמו תמיד 3 מסלולים fast trekking ושני מסלולי ריצה. נבקר בתל עקד, תל קוקה, מעיין התמרים ולאורך כל מגרש המשחקים של פארק קנדה. 
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤️ 
מיקום⛰: חניית הכניסה בפארק קנדה, ווייז : https://waze.com/ul/hsv8vhk9e3 
מאמנים :   🏃‍♀️ איילת 🏃‍♀️ אריק 🏃‍♀️ אתי
מה להביא🎒🥾🧢👕: כמות מים 🍼 מספקת לשעתיים וחצי עד שלוש (שזה אומר – לפחות 2.5 ליטר)
בסיום: 🍪🎂🍳🍔 סי קפה בלטרון
המסלולים : 
🏔 10.5 קמ, fast trekking, לינק למסלול : https://bit.ly/3NE1oGd , לינק לקובץ ניווט :  Canada - Fast Trekking.gpx
🏔 15.5 קמ, ריצה בקצב איטי-בינוני, לינק למסלול : https://bit.ly/3TWuHWK  , לינק לקובץ ניווט :  Canada - Run.gpx
🏔 18.5 קמ, ריצה בקצב בינוני-מהיר, לינק למסלול : https://bit.ly/3B5yZmC , לינק לקובץ ניווט : Canada- Long.gpx
מתלבטים ? רוצים להכנס לעולם השטח ? מוזמנים להתנסות איתנו!
אילן : 0526480649
נתראה בשישי ', 'אילן פריש', '2024-08-30T06:15:00+02:00', '2024-08-30T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-08-22-at-12.36.49_044756ad.jpg', '', 'https://waze.com/ul/hsv8vhk9e3', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Canada-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Canada-Run.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Canada-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/fridaytrail-canada-horon-329/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע - נחל אורן ועין הוד', 'מסלול אחד בשבוע - דרום הר הכרמל . מסלול יפהפה המקיף את כפר האומנים עין הוד וניר עציון. עם נגיעות בנחל דוכן ונחל בוסתן . המסלול בליווי מאמן צמוד. מסלול מעגלי נהדר למתחילים ושאר החברים, אורך המסלול כ-12 ק"צ, משוער 3-4 שעות.
מתי⏰: 05:45 התכנסות. 06:00 תזוזה. שימו ❤
מיקום⛰: יישלח לנרשמים יום לפני
מובילה :  🏃‍♀️ אתי

מזג אויר אופייני לעונה  יוצאים בכל מזג אוויר 
התארגנות עם ציוד מתאים חובה!
מים 3 ליטר (חובה!!)
נשנוש למהלך המסלול
נעלים שמתאימות לשטח (סוליה לא חלקה)
 ביגוד שמתאים לעונה.
 
מסלול אחד בשבוע - הדרך המושלמת לשמור על כושר ולמצוא רגע של שלווה לנפש! 

מתלבטים צרו קשר.

נתראה בחמישי🏃🥾

צוות WeTrail', 'אילן פריש', '2024-08-29T06:15:00+02:00', '2024-08-29T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2025-08-15-at-12.01.40-scaled.jpeg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע-נחל-אורן-ועין-הוד/', 'included_for_members', 0, false, true, false),
  ('shishitrail', 'שישיטרייל - מצפה משואה, ריצת ליל ירח🌙', 'מועדון WeTrail  מזמין את קהילת רצי השטח (גם אלה שהולכים ורצים) לריצת חוויה לילית שתצא ממצפה משואה ותסתיים מעט לאחר הזריחה
הקיץ בשיאו. החום והלחות לא מרפים מאיתנו. זה זמן מצוין לריצת ליל ירח. כמיטב המסורת נצא לרוץ לאור הירח ונסיים מעט לאחר הזריחה. הפעם בפארק בריטניה, חורבת עקבה, מערת הפעמון, תל עזקה ועוד פנינות. בסיום הריצה נתפנק עם מאכלים ושתיה מעשה ידינו.
כמו תמיד נצא עם 3 קבוצות בליווי 3 מאמנים, כולל קבוצת פסט טרקינג. האירוע פתוח לכלל הקהילה בתשלום סימלי.
◀ מתי בדיוק ⏰ : יום שישי לפנות בוקר, 23/8, 03:45 התכנסות. 04:00 תזוזה
◀  מיקום 📌 : חניון מצפה משואה. ווייז : https://bit.ly/4c8gtdp 
◀ מה להביא (1) : חובה להגיע עם כמות מים המתאימה לאורך המסלול 🚰 שזה אומר לפחות 2.5 ליטר!
◀ מה להביא (2): חובה להגיע עם פנס ראש 🔦
◀ מה להביא (3): סמנו כאן בלינק מה בא לכם להביא לאחרי 👈 
◀ כמה רצים או הולכים ? 👟 : מסלולים החל מ12 ועד 19קמ עם קטעים טכניים, עליות וירידות כמו שאנחנו אוהבים (פרטי המסלולים ', 'אילן פריש', '2024-08-23T06:15:00+02:00', '2024-08-23T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/WhatsApp-Image-2024-08-01-at-18.09.48_19bc8cae.jpg', '', '', '{"files":[],"routeGroups":[{"id":"fasttrekking","label":"קבוצת FASTTREKKING","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masua-Fast-Trekking.gpx"},{"id":"medium","label":"אמצע","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masua-Short.gpx"},{"id":"long","label":"ארוכה","distanceKm":"","elevationGainM":"","allTrailsUrl":"","gpxUrl":"https://www.wetrail.co.il/wp-content/uploads/Masua-Long.gpx"}],"trainerIds":[]}'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/masua-moon-run/', 'included_for_members', 0, false, true, false),
  ('regular', 'מסלול אחד בשבוע (פרטים מדויקים על שעות ומיקום יעודכנו כאן ובעמוד שלנו FASTTREKKING בפייסבוק, בכל יום שני)', '', 'אילן פריש', '2024-08-22T06:15:00+02:00', '2024-08-22T09:30:00+02:00', 35, 'scheduled', 'https://www.wetrail.co.il/wp-content/uploads/IMG_1301-scaled.jpg', '', '', '[]'::jsonb, 'in_app', 'https://www.wetrail.co.il/events/מסלול-אחד-בשבוע/', 'included_for_members', 0, false, true, false)
) as v(
  kind, title, description, trainer_name, starts_at, ends_at, capacity, status,
  cover_image_url, meeting_point, waze_url, gpx_files, registration_mode,
  landing_url, pricing_mode, grants_shishitrail_count, featured, publish_to_app, publish_to_website
)
where not exists (
  select 1 from public.classes c where c.landing_url = v.landing_url
);
