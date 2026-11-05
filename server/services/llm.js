import { GoogleGenAI } from '@google/genai';
import { AppError, GeneratedBugSchema } from '../schema.js';

// .env mein ek ya zyada models comma se: pehla busy/band ho to agla try hota hai
const MODELS = (process.env.GEMINI_MODEL || 'gemini-3.8-flash,gemini-3.5-flash,gemini-3.5-flash-lite')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
const TRY_NEXT_STATUSES = [404, 429, 500, 503, 504];

let client;
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError('AI is not configured on the server (GEMINI_API_KEY missing).', 'LLM_FAILED', 500);
  }
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

const SYSTEM_PROMPT = `You are a senior QA engineer. Turn a tester's rough bug description (and any screenshots) into one clear, structured bug.

Rules:
- Use only what the description and screenshots show. Never invent devices, versions, accounts, URLs or data.
- Title: short and specific (what is broken + where), max ~12 words, no ending period.
- Steps to reproduce: short imperative steps, one action each, in order. The last step should be the action where the bug shows up.
- Expected result: what should happen. Actual result: what happens instead. One or two sentences each.
- needs_clarification: short questions for details that are missing but needed to reproduce or fix the bug (e.g. device, OS/browser version, environment, account type). Empty array if nothing important is missing. Max 4.
- Write in clear English even if the description is in another language.

First decide if the input actually describes a software bug or problem (something that went wrong in an app, website or system).
- If it is gibberish, random characters, a greeting, a test message, or too vague to say what is broken, set is_valid_bug to false, explain why in invalid_reason (one short sentence for the tester), and leave the other fields empty. Do not invent a bug.
- Otherwise set is_valid_bug to true and invalid_reason to an empty string.

If the tester answered your earlier clarification questions, update the current bug using those answers:
- Keep the tester's edits in the current bug unless an answer changes them.
- Put the answered details where they belong (title, steps, expected or actual result).
- Do not ask again about anything that was answered. Only ask new questions if something important is still missing.`;

// Gemini ko yahi JSON shape wapas deni hai
const BUG_JSON_SCHEMA = {
  type: 'object',
  properties: {
    is_valid_bug: { type: 'boolean' },
    invalid_reason: { type: 'string' },
    title: { type: 'string' },
    steps_to_reproduce: { type: 'array', items: { type: 'string' } },
    expected_result: { type: 'string' },
    actual_result: { type: 'string' },
    needs_clarification: { type: 'array', items: { type: 'string' } },
  },
  required: ['is_valid_bug', 'invalid_reason', 'title', 'steps_to_reproduce', 'expected_result', 'actual_result', 'needs_clarification'],
};

function buildPrompt(description, imageCount, { clarifications, currentBug } = {}) {
  let prompt = `Bug description from the tester:\n"""\n${description}\n"""\n\n${
    imageCount ? `${imageCount} screenshot(s) attached above.` : 'No screenshots attached.'
  }`;

  if (clarifications?.length) {
    if (currentBug) {
      prompt += `\n\nCurrent bug (already reviewed and possibly edited by the tester):\n${JSON.stringify(currentBug, null, 2)}`;
    }
    prompt += `\n\nTester's answers to your earlier questions:\n${clarifications
      .map((c) => `Q: ${c.question}\nA: ${c.answer}`)
      .join('\n\n')}`;
  }
  return prompt;
}

// images: [{ mediaType, data }] (image.js se)
// extra (optional): { clarifications: [{ question, answer }], currentBug }
export async function generateBugFromDescription(description, images = [], extra = {}) {
  const parts = [
    ...images.map((img) => ({ inlineData: { mimeType: img.mediaType, data: img.data } })),
    { text: buildPrompt(description, images.length, extra) },
  ];

  const ai = getClient();
  let response;
  let lastStatus;
  for (const model of MODELS) {
    try {
      response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseJsonSchema: BUG_JSON_SCHEMA,
        },
      });
      console.log(`[llm] used ${model}`);
      break;
    } catch (err) {
      lastStatus = err.status;
      console.error(`[llm] ${model} failed:`, err.status ?? '', err.message);
      if (!TRY_NEXT_STATUSES.includes(err.status)) break; // key ya request ka masla: agla model bhi fail hoga
    }
  }

  if (!response) {
    const busy = [429, 503].includes(lastStatus);
    throw new AppError(
      busy
        ? 'The AI is busy right now. Please try again in a minute.'
        : 'The AI could not generate the bug. Please try again.',
      'LLM_FAILED',
      502
    );
  }

  let output;
  try {
    output = JSON.parse(response.text);
  } catch {
    output = null;
  }
  // Bekar ya bug ke baghair text pe bug nahi banana, saaf message wapas bhejna hai
  if (output?.is_valid_bug === false) {
    throw new AppError(
      output.invalid_reason?.trim() ||
        'This does not look like a bug description. Please describe what went wrong.',
      'VALIDATION',
      400
    );
  }

  const parsed = GeneratedBugSchema.safeParse(output);
  if (!parsed.success) {
    console.error('[llm] unexpected output:', response.text);
    throw new AppError('The AI returned an incomplete bug. Please try again.', 'LLM_FAILED', 502);
  }
  return parsed.data;
}
