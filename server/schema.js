import { z } from 'zod';

const text = z.string().trim();

// AI ka banaya hua bug (/api/generate ka response)
export const GeneratedBugSchema = z.object({
  title: text.min(1),
  steps_to_reproduce: z.array(text.min(1)).min(1),
  expected_result: text.min(1),
  actual_result: text.min(1),
  needs_clarification: z.array(text.min(1)).default([]),
});

// QA ka approve kiya hua bug (/api/approve ka body)
export const ApprovedBugSchema = z.object({
  title: text.min(1, 'Title is required.'),
  steps_to_reproduce: z
    .array(text)
    .transform((steps) => steps.filter(Boolean))
    .pipe(z.array(z.string()).min(1, 'Add at least one step.')),
  expected_result: text.min(1, 'Expected result is required.'),
  actual_result: text.min(1, 'Actual result is required.'),
});

// Regenerate ke waqt: clarification sawalon ke jawab + QA ka edit kiya hua bug
export const ClarificationsSchema = z
  .array(z.object({ question: text.min(1), answer: text.min(1) }))
  .max(10);

export const CurrentBugSchema = z.object({
  title: text,
  steps_to_reproduce: z.array(text),
  expected_result: text,
  actual_result: text,
});

export const MIN_DESCRIPTION_LENGTH = 10;

// Saare API errors isi format mein: { error, code }
export class AppError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code; // 'LLM_FAILED' | 'SAVE_FAILED' | 'VALIDATION'
    this.status = status;
  }
}

export const validationError = (message) => new AppError(message, 'VALIDATION', 400);

export function firstIssue(zodError) {
  return zodError.issues[0]?.message || 'Invalid request.';
}
