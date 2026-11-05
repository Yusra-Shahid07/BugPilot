import * as csvAdapter from './csvAdapter.js';
import * as sheetsAdapter from './sheetsAdapter.js';
import { AppError } from '../schema.js';

// .env mein STORAGE=csv (default) ya STORAGE=sheets
const STORAGE = (process.env.STORAGE || 'csv').toLowerCase();
const adapter = STORAGE === 'sheets' ? sheetsAdapter : csvAdapter;

// Storage ka ek hi darwaza — baad mein Jira/ClickUp adapter yahan add hoga
export async function saveBug(bug) {
  try {
    return await adapter.appendBugRow(bug);
  } catch (err) {
    console.error(`[storage:${STORAGE}] save failed:`, err.message);
    throw new AppError('Could not save to Google Sheets', 'SAVE_FAILED', 502);
  }
}

export const STORAGE_INFO = STORAGE === 'sheets' ? 'Google Sheets' : `CSV file (${csvAdapter.CSV_FILE_PATH})`;
