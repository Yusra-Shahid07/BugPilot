const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// Backend error format: { error: "message", code: "LLM_FAILED" | "SAVE_FAILED" | "VALIDATION" }
export class ApiError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new ApiError('Could not reach the server. Please check your connection.', 'NETWORK');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, data?.code);
  }
  return data;
}

/* ---------- Mock mode ----------
   VITE_USE_MOCK=true ho to fake data 1 second baad aata hai.
   Error test karne ke liye URL mein lagao:
     ?mockError=llm   -> Generate / Regenerate fail
     ?mockError=save  -> Approve / Save again fail
*/
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mockError = () => new URLSearchParams(window.location.search).get('mockError');

const MOCK_BUG = {
  title: 'Login button unresponsive on mobile Safari',
  steps_to_reproduce: ['Open the app on iPhone', 'Tap the login button', 'Observe no response'],
  expected_result: 'Login button should open the login page.',
  actual_result: 'Nothing happens when I tap the button.',
  needs_clarification: ['Which iOS version?'],
};

/* ---------- API functions ---------- */

// extra (optional): { clarifications: [{ question, answer }], currentBug } — Regenerate with answers
export async function generateBug(description, images = [], extra = null) {
  if (USE_MOCK) {
    await delay(1000);
    if (mockError() === 'llm') {
      throw new ApiError('The AI could not generate the bug. Please try again.', 'LLM_FAILED');
    }
    if (extra?.clarifications?.length) {
      return { ...extra.currentBug, needs_clarification: [] };
    }
    return structuredClone(MOCK_BUG);
  }

  const formData = new FormData();
  formData.append('description', description);
  images.forEach((file) => formData.append('images', file));
  if (extra?.clarifications?.length) {
    formData.append('clarifications', JSON.stringify(extra.clarifications));
    formData.append('current_bug', JSON.stringify(extra.currentBug));
  }

  return request('/api/generate', { method: 'POST', body: formData });
}

export async function approveBug(bug) {
  if (USE_MOCK) {
    await delay(1000);
    if (mockError() === 'save') {
      throw new ApiError('Could not save to Google Sheets', 'SAVE_FAILED');
    }
    return { success: true, id: 'BUG-1234' };
  }

  const data = await request('/api/approve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bug),
  });

  if (!data?.success) {
    throw new ApiError(data?.error || 'Could not save to Google Sheets', 'SAVE_FAILED');
  }
  return data;
}

export async function health() {
  if (USE_MOCK) {
    await delay(300);
    return { status: 'ok', mock: true };
  }
  return request('/api/health');
}
