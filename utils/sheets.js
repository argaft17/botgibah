require('dotenv').config();
const { google } = require('googleapis');

let sheetsClient = null;

async function getSheetsClient() {
  if (sheetsClient) return sheetsClient;

  // Cek apakah env tersedia
  if (!process.env.GOOGLE_SERVICE_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    console.warn('[Sheets] Google Sheets credentials tidak ditemukan. Logging ke Sheets dinonaktifkan.');
    return null;
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    sheetsClient = google.sheets({ version: 'v4', auth });
    return sheetsClient;
  } catch (err) {
    console.error('[Sheets] Gagal menginisialisasi Google Sheets:', err.message);
    return null;
  }
}

/**
 * Menyimpan log pesan ke Google Sheets
 */
async function logToSheets({ timestamp, senderId, senderName, targetId, targetName, category, message, messageId, status }) {
  const sheets = await getSheetsClient();
  if (!sheets) return;

  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) return;

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Log!A:I',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          timestamp,
          senderId,
          senderName,
          targetId,
          targetName,
          category,
          message,
          messageId,
          status,
        ]],
      },
    });
    console.log(`[Sheets] Log berhasil disimpan: ${messageId}`);
  } catch (err) {
    console.error('[Sheets] Gagal menyimpan log:', err.message);
  }
}

/**
 * Inisialisasi header Google Sheets jika belum ada
 */
async function initSheetsHeader() {
  const sheets = await getSheetsClient();
  if (!sheets) return;

  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) return;

  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Log!A1:I1',
    });

    if (!res.data.values || res.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: 'Log!A1:I1',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [[
            'Timestamp', 'Sender ID', 'Sender Name',
            'Target ID', 'Target Name', 'Category',
            'Message', 'Message ID', 'Status'
          ]],
        },
      });
      console.log('[Sheets] Header berhasil dibuat.');
    }
  } catch (err) {
    console.error('[Sheets] Gagal inisialisasi header:', err.message);
  }
}

module.exports = { logToSheets, initSheetsHeader };
