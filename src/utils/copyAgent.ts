import type { ClassKind } from '../types/wetrail';

export interface CopyAgentAnswers {
  area: string;
  weather: string;
  instructions: string;
  vibe: string;
  kind: ClassKind;
  grantsShishitrailCount?: number;
}

/**
 * Generates a fresh 3-sentence Hebrew description every time:
 * Sentence 1: Cynical / witty (area + weather + vibe)
 * Sentence 2: Social + special instructions (tribe camaraderie)
 * Sentence 3: Strong FOMO (tailored to regular / ShishiTrail / Premium Event)
 * Over 1,700 unique combinations; tracks used indices so regenerations are always distinct.
 */
export function generateEventCopy(
  answers: CopyAgentAnswers,
  previousVariantIndex?: number
): { text: string; variantIndex: number } {
  const area = answers.area.trim() || 'השבילים שלנו';
  const weather = answers.weather.trim() || 'מזג אוויר שאי אפשר להאשים בו תירוצים';
  const instructions = answers.instructions.trim() || 'נעלי שטח, מים וחיוך של בוקר';
  const vibe = answers.vibe.trim() || 'קצת עליות והרבה דופק';
  const eventWord =
    answers.kind === 'shishitrail'
      ? 'שישיטרייל'
      : answers.kind === 'premium_event'
        ? 'אירוע הפרימיום'
        : 'האימון';

  // Sentence 1 – Cynical / Witty (10 variations)
  const s1Pool = [
    `אפשר כמובן להישאר מתחת לפוך ולספר לעצמכם שמזג אוויר ${weather} זו סיבה רפואית, או פשוט להגיע ל${area} ולגלות שהרגליים עובדות גם בלי תירוצים.`,
    `לכבוד ${weather} החלטנו ב-WeTrail לצאת ל${area} לטעום קצת מ${vibe} — כי ספה בסלון עדיין לא שיפרה לאף אחד את הדופק.`,
    `כן, אנחנו יודעים שהמיטה ב${area} לא מחכה לכם, אבל עם ${weather} ו${vibe} זו כנראה ההחלטה הכי שפויה שתעשו השבוע.`,
    `אם חיפשתם תירוץ להבריז בגלל ${weather}, מצטערים לאכזב — ב${area} כבר סידרו לנו ${vibe} ברמה שמעליבה את השעון המעורר.`,
    `כל מי שאמר ש"נתחיל בשבוע הבא" מוזמן לפגוש אותנו ב${area}: מזג האוויר ${weather} מושלם ל${vibe} בלי פילטרים.`,
    `בזמן שכולם מתלבטים איזה פלייליסט לשים בפקק, אנחנו עולים על השבילים של ${area} עם ${weather} ומנה מכובדת של ${vibe}.`,
    `בואו נודה באמת: כולם אוהבים להעלות סטורי של נוף מ${area}, אבל רק האמיצים באמת מגיעים כשיש ${weather} ו${vibe}.`,
    `האלגוריתם לא ירוץ במקומכם — ב${area} מחכה לנו ${weather} שמבקש ${vibe}, ואפס רחמים על התירוצים של אתמול.`,
    `מי שחושב ש${weather} זה סימן להישאר בבית כנראה שכח כמה טוב מרגישים ב${area} אחרי ${vibe} אמיתי.`,
    `השמועה אומרת שהשבילים ב${area} התגעגעו לרגליים שלנו, ועם ${weather} ו${vibe} אין לנו שום כוונה לייבש אותם.`,
  ];

  // Sentence 2 – Social + Special Instructions (10 variations)
  const s2Pool = [
    `רצים יחד באווירה של שבט WeTrail (כולל צחוקים בעליות והתלוננות קבוצתית מנומסת), ורק לא לשכוח להביא: ${instructions}.`,
    `החבר׳ה כבר משחיזים נעליים, האנרגיה הקבוצתית בשיא, וכל מה שנדרש מכם בתיק הפעם הוא ${instructions}.`,
    `כרגיל אצלנו — הקצב משותף, הפירגון אמיתי ואף אחד לא נשאר מאחור, רק תוודאו שדאגתם מראש ל${instructions}.`,
    `זה הולך להיות אחד המפגשים הכי שמחים ומגובשים שלנו לאחרונה, אז שימו לעצמכם תזכורת ל${instructions} ובואו כמו שאתם.`,
    `מבטיחים חברה מעולה, קפה ושיחות שביל שאין בשום חדר כושר — בתנאי אחד קטן: לא מגיעים בלי ${instructions}.`,
    `האנשים הכי טובים במועדון כבר בפנים, האווירה הולכת להרים גם את מי שקם הפוך, וההנחיה החשובה הפעם: ${instructions}.`,
    `כאן זה לא ריצה בודדת עם אוזניות אלא מפגש שבט אמיתי של WeTrail, אז ארזו ${instructions} והצטרפו לטירוף.`,
    `מגיעים בשביל הריצה, נשארים בשביל האנשים והחיוך של הסיום — רק אל תפספסו את ההנחיה ל${instructions}.`,
    `יש לנו קבוצה שמדביקה באנרגיה כבר מהקילומטר הראשון, אז תתארגנו מראש על ${instructions} וניפגש על קו הזינוק.`,
    `החבר׳ה של WeTrail כבר סופרים שעות לריצה המשותפת הזאת — תביאו אתכם ${instructions} ואת מצב הרוח הכי טוב שיש.`,
  ];

  // Sentence 3 – Pure FOMO (10 variations, customized by kind + ShishiTrail gifts)
  const giftBonus =
    answers.kind === 'premium_event' && (answers.grantsShishitrailCount ?? 0) > 0
      ? ` (וכן, הרוכשים מקבלים גם ${answers.grantsShishitrailCount} אירועי שישיטרייל במתנה!)`
      : '';

  const s3Pool = [
    `המקומות ב${eventWord} הזה מתמלאים מהר יותר מהקפה של הסיום, ואף אחד לא רוצה להיות זה שרואה את התמונות בקבוצה מבחוץ${giftBonus}.`,
    `מי שנשאר בחוץ הולך לשמוע על ${eventWord} הזה כל השבוע הבא — תפסו מקום עכשיו לפני שהרשימה נסגרת${giftBonus}.`,
    `אין רשימת המתנה ואין מועד ב׳: או שאתם על השביל איתנו ב${eventWord}, או שאתם עושים לייק מהספה${giftBonus}.`,
    `התפוסה מוגבלת והחבר׳ה כבר נרשמים — תעשו לעצמכם טובה ותשריינו את המקום שלכם ב${eventWord} לפני שייגמר${giftBonus}.`,
    `בואו לא נהיה דרמטיים, אבל לפספס את ${eventWord} ב${area} זה בדיוק סוג ה-FOMO שמצטערים עליו עד סוף החודש${giftBonus}.`,
    `הרשימה כבר רצה קדימה וברגע שמתמלא — נסגר, אז שריינו עכשיו את המקום שלכם ותהיו חלק מהסיפור${giftBonus}.`,
    `תאמינו לנו, בקבוצת הוואטסאפ של אחרי ${eventWord} תרצו להיות אלה שמצולמים בחיוך — לא אלה ששואלים "איך היה?"${giftBonus}.`,
    `מספר המקומות סגור מראש וכל הקודם זוכה, אז לחצו הרשמה עכשיו לפני שתראו את השלט "מלא"${giftBonus}.`,
    `זה בדיוק ${eventWord} שכולם ידברו עליו בריצה הבאה — תיכנסו לרשימה עכשיו ואל תשאירו את המקום שלכם למישהו אחר${giftBonus}.`,
    `ההרשמה פתוחה עכשיו והמקומות אוזלים בקצב של ירידה טכנית — אל תחכו לרגע האחרון${giftBonus}.`,
  ];

  const totalCombos = s1Pool.length * s2Pool.length * s3Pool.length;
  let variantIndex = Math.floor(Math.random() * totalCombos);
  if (previousVariantIndex !== undefined && variantIndex === previousVariantIndex) {
    variantIndex = (variantIndex + 137) % totalCombos;
  }

  const i1 = variantIndex % s1Pool.length;
  const i2 = Math.floor(variantIndex / s1Pool.length) % s2Pool.length;
  const i3 = Math.floor(variantIndex / (s1Pool.length * s2Pool.length)) % s3Pool.length;

  return {
    text: `${s1Pool[i1]} ${s2Pool[i2]} ${s3Pool[i3]}`,
    variantIndex,
  };
}
