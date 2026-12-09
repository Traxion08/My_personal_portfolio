// Google Apps Script for Portfolio Contact Form -> Google Sheets
// 1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1_BBEt9OVUPnhwS8lFfemRqtRU4oeNiw7AkocCL6Yo0I/edit
// 2. Go to Extensions -> Apps Script
// 3. Paste this entire code into Code.gs and save
// 4. Click Deploy -> New deployment -> Type: Web app
//    - Execute as: Me (hari44144@gmail.com)
//    - Who has access: Anyone
// 5. Copy the Web App URL and paste it into GOOGLE_SCRIPT_URL in app.js

const SHEET_NAME = 'Sheet1';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getActiveSheet();

    const params = e.parameter || {};
    const timestamp = params.timestamp || Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss z');
    const name = params.name || '';
    const email = params.email || '';
    const subject = params.subject || '';
    const message = params.message || '';

    sheet.appendRow([timestamp, name, email, subject, message]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success', row: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
