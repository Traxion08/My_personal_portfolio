// Google Apps Script for Portfolio Contact Form -> Google Sheets
// 1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1_BBEt9OVUPnhwS8lFfemRqtRU4oeNiw7AkocCL6Yo0I/edit
// 2. Go to Extensions -> Apps Script
// 3. Paste this entire code into Code.gs and save
// 4. Click Deploy -> New deployment -> Type: Web app
//    - Execute as: Me (hari44144@gmail.com)
//    - Who has access: Anyone
// 5. Copy the Web App URL and paste it into GOOGLE_SCRIPT_URL in app.js

const SHEET_NAME = 'Sheet1';
const NOTIFICATION_EMAIL = 'hari44144@gmail.com';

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

    // Send instant email notification
    if (NOTIFICATION_EMAIL) {
      const emailSubject = `New Portfolio Enquiry: ${subject || 'No Subject'} (from ${name || 'Visitor'})`;
      const emailBody = [
        'You received a new enquiry from your portfolio contact form:',
        '',
        `Time: ${timestamp}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        message,
        '',
        `View Google Sheet: ${ss.getUrl()}`
      ].join('\n');

      MailApp.sendEmail({
        to: NOTIFICATION_EMAIL,
        replyTo: email || NOTIFICATION_EMAIL,
        subject: emailSubject,
        body: emailBody
      });
    }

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
