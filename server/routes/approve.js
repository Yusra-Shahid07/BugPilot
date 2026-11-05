import { Router } from 'express';
import { ApprovedBugSchema, firstIssue, validationError } from '../schema.js';
import { saveBug } from '../storage/index.js';

const router = Router();

// POST /api/approve  (JSON: title, steps_to_reproduce, expected_result, actual_result)
router.post('/', async (req, res) => {
  const parsed = ApprovedBugSchema.safeParse(req.body);
  if (!parsed.success) throw validationError(firstIssue(parsed.error));

  const id = await saveBug(parsed.data);
  res.json({ success: true, id });
});

export default router;
