/**
 * WeTrail · Google Sheets Automatic Event Registration Webhook (Google Apps Script)
 *
 * הוראות התקנה (חד-פעמי, 60 שניות):
 * 1. פתחי Google Sheet חדש בשם "רישומי אירועים – WeTrail".
 * 2. בתפריט למעלה לחצי: Extensions (הרחבות) -> Apps Script.
 * 3. מחקי את הקוד הקיים והדביקי את כל הקוד הזה -> שמרי (Ctrl+S).
 * 4. לחצי למעלה: Deploy (פריסה) -> New deployment (פריסה חדשה).
 * 5. בסוג בחרי: Web app (אפליקציית אינטרנט).
 *    - Execute as: Me (המשתמש שלי)
 *    - Who has access: Anyone (כל אחד)
 * 6. לחצי Deploy, אשרי הרשאות, והעתיקי את ה-Web App URL.
 * 7. הדביקי את ה-URL באפליקציית WeTrail תחת: ניהול -> הגדרות -> כתובת Google Sheets Webhook.
 *
 * מה הסקריפט עושה אוטומטית בכל רישום (מהאפליקציה או מדף נחיתה באתר):
 * - פותח לשונית (Sheet) חדשה בשם האירוע אם עדיין לא קיימת.
 * - יוצר כותרות מסודרות מימין לשמאל (RTL) בעיצוב WeTrail.
 * - מוסיף אוטומטית עמודות חדשות לכל שדה נוסף שמגיע מטופס בדף נחיתה.
 */

var BASE_HEADERS = [
  'תאריך ושעה',
  'מקור רישום',
  'שם האירוע',
  'תאריך האירוע',
  'שם פרטי',
  'שם משפחה',
  'טלפון',
  'אימייל',
  'תעודת זהות',
  'כתובת',
  'עיר',
  'מגדר',
  'תאריך לידה',
  'מידת חולצה',
  'סוג כניסה / תשלום',
  'הערות'
];

function sanitizeSheetName(name) {
  var clean = String(name || 'רישום כללי')
    .replace(/[:\\/?*\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) clean = 'רישום כללי';
  return clean.substring(0, 95);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = sanitizeSheetName(data.eventName || 'רישום כללי');
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.setRightToLeft(true);
      sheet.appendRow(BASE_HEADERS);
      var headerRange = sheet.getRange(1, 1, 1, BASE_HEADERS.length);
      headerRange.setBackground('#110840');
      headerRange.setFontColor('#FFFFFF');
      headerRange.setFontWeight('bold');
      headerRange.setHorizontalAlignment('right');
      sheet.setFrozenRows(1);
    }

    // Read current headers so we can dynamically add any custom fields from a landing page form
    var lastCol = Math.max(sheet.getLastColumn(), BASE_HEADERS.length);
    var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

    var extraFields = data.extraFields && typeof data.extraFields === 'object' ? data.extraFields : {};
    var extraKeys = Object.keys(extraFields);

    for (var i = 0; i < extraKeys.length; i++) {
      var k = String(extraKeys[i]).trim();
      if (!k) continue;
      if (headers.indexOf(k) === -1) {
        headers.push(k);
        var newColIdx = headers.length;
        var cell = sheet.getRange(1, newColIdx);
        cell.setValue(k);
        cell.setBackground('#110840');
        cell.setFontColor('#FFFFFF');
        cell.setFontWeight('bold');
        cell.setHorizontalAlignment('right');
      }
    }

    var baseValues = {
      'תאריך ושעה': data.registeredAt || Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm'),
      'מקור רישום': data.source || 'WeTrailApp',
      'שם האירוע': data.eventName || '',
      'תאריך האירוע': data.eventDate || '',
      'שם פרטי': data.firstName || '',
      'שם משפחה': data.lastName || '',
      'טלפון': data.phone ? "'" + String(data.phone) : '',
      'אימייל': data.email || '',
      'תעודת זהות': data.nationalId ? "'" + String(data.nationalId) : '',
      'כתובת': data.address || '',
      'עיר': data.city || '',
      'מגדר': data.genderLabel || data.gender || '',
      'תאריך לידה': data.birthDate || '',
      'מידת חולצה': data.shirtSize || '',
      'סוג כניסה / תשלום': data.entryType || '',
      'הערות': data.notes || ''
    };

    var row = [];
    for (var c = 0; c < headers.length; c++) {
      var h = headers[c];
      if (Object.prototype.hasOwnProperty.call(baseValues, h)) {
        row.push(baseValues[h]);
      } else if (Object.prototype.hasOwnProperty.call(extraFields, h)) {
        row.push(extraFields[h]);
      } else {
        row.push('');
      }
    }

    sheet.appendRow(row);
    var newRowNum = sheet.getLastRow();
    sheet.getRange(newRowNum, 1, 1, headers.length).setHorizontalAlignment('right');

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, sheetName: sheetName, rowNumber: newRowNum })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'WeTrail Google Sheets Webhook Active' })
  ).setMimeType(ContentService.MimeType.JSON);
}
