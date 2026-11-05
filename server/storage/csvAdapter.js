import { appendFile, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const HEADER = ['Bug ID', 'Created At', 'Title', 'Steps to Reproduce', 'Expected Result', 'Actual Result'];
const FILE = path.resolve(process.env.CSV_FILE || './data/bugs.csv');

// Excel ke liye: har value quotes mein, andar ke " double, Windows line endings
const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const csvRow = (cells) => cells.map(csvCell).join(',') + '\r\n';
const formatSteps = (steps) => steps.map((step, i) => `${i + 1}. ${step}`).join('\n');

// Ek waqt mein ek hi save, taake do bugs ko same ID na mile
let queue = Promise.resolve();

async function nextId() {
  let content = '';
  try {
    content = await readFile(FILE, 'utf8');
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  if (!content) {
    await mkdir(path.dirname(FILE), { recursive: true });
    await appendFile(FILE, '﻿' + csvRow(HEADER), 'utf8'); // BOM: Excel Urdu/emoji sahi dikhaye
  }
  const ids = [...content.matchAll(/^﻿?"BUG-(\d+)"/gm)].map((m) => Number(m[1]));
  const next = (ids.length ? Math.max(...ids) : 0) + 1;
  return `BUG-${String(next).padStart(4, '0')}`;
}

export function appendBugRow(bug) {
  const job = queue.then(async () => {
    const id = await nextId();
    await appendFile(
      FILE,
      csvRow([
        id,
        new Date().toISOString(),
        bug.title,
        formatSteps(bug.steps_to_reproduce),
        bug.expected_result,
        bug.actual_result,
      ]),
      'utf8'
    );
    return id;
  });
  queue = job.catch(() => {}); // ek fail ho to agle save na rukein
  return job;
}

export const CSV_FILE_PATH = FILE;
