import { readFileSync } from 'node:fs';
import { google } from 'googleapis';

const HEADER = ['Bug ID', 'Created At', 'Title', 'Steps to Reproduce', 'Expected Result', 'Actual Result'];
const LAST_COL = 'F';

let sheetsApi;
let sheetReady = false;

function config() {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const keyFile = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_FILE;
  const tab = process.env.GOOGLE_SHEET_TAB || 'Bugs';
  if (!sheetId || !keyFile) {
    throw new Error('GOOGLE_SHEET_ID or GOOGLE_SERVICE_ACCOUNT_KEY_FILE is missing in .env');
  }
  return { sheetId, keyFile, tab };
}

function getSheets(keyFile) {
  if (!sheetsApi) {
    let credentials;
    try {
      credentials = JSON.parse(readFileSync(keyFile, 'utf8'));
    } catch (err) {
      throw new Error(`Could not read service account key file "${keyFile}": ${err.message}`);
    }
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    sheetsApi = google.sheets({ version: 'v4', auth });
  }
  return sheetsApi;
}

// Pehli dafa: tab na ho to banao, header row na ho to likho
async function ensureSheet(sheets, sheetId, tab) {
  if (sheetReady) return;

  const meta = await sheets.spreadsheets.get({ spreadsheetId: sheetId, fields: 'sheets.properties.title' });
  const exists = meta.data.sheets?.some((s) => s.properties?.title === tab);
  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: { requests: [{ addSheet: { properties: { title: tab } } }] },
    });
  }

  const first = await sheets.spreadsheets.values.get({ spreadsheetId: sheetId, range: `'${tab}'!A1:${LAST_COL}1` });
  if (!first.data.values?.length) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `'${tab}'!A1:${LAST_COL}1`,
      valueInputOption: 'RAW',
      requestBody: { values: [HEADER] },
    });
  }
  sheetReady = true;
}

const formatSteps = (steps) => steps.map((step, i) => `${i + 1}. ${step}`).join('\n');

// Bug ki nayi row add karta hai aur us ki ID return karta hai (BUG-0001, BUG-0002, ...)
export async function appendBugRow(bug) {
  const { sheetId, keyFile, tab } = config();
  const sheets = getSheets(keyFile);
  await ensureSheet(sheets, sheetId, tab);

  const appended = await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `'${tab}'!A:${LAST_COL}`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[
        '',
        new Date().toISOString(),
        bug.title,
        formatSteps(bug.steps_to_reproduce),
        bug.expected_result,
        bug.actual_result,
      ]],
    },
  });

  // Row number se ID banti hai, is liye do log ek saath save karein to bhi ID same nahi hogi
  const range = appended.data.updates?.updatedRange || '';
  const row = Number(range.match(/![A-Z]+(\d+)/)?.[1]);
  if (!row) throw new Error(`Could not read the new row number from "${range}"`);

  const id = `BUG-${String(row - 1).padStart(4, '0')}`;
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `'${tab}'!A${row}`,
    valueInputOption: 'RAW',
    requestBody: { values: [[id]] },
  });

  return id;
}
