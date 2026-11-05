import { Router } from 'express';
import multer from 'multer';
import { generateBugFromDescription } from '../services/llm.js';
import { toBase64Image } from '../services/image.js';
import {
  ClarificationsSchema,
  CurrentBugSchema,
  MIN_DESCRIPTION_LENGTH,
  validationError,
} from '../schema.js';

const MAX_IMAGES = 3;
const MAX_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/png', 'image/jpeg'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!['images', 'images[]'].includes(file.fieldname)) {
      return cb(validationError(`Unexpected file field "${file.fieldname}".`));
    }
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(validationError('Only PNG or JPG images are allowed.'));
    }
    cb(null, true);
  },
});

const router = Router();

// FormData mein JSON string aata hai; na ho to null
function parseJsonField(value, schema, label) {
  if (value === undefined || value === '') return null;
  let data;
  try {
    data = JSON.parse(value);
  } catch {
    throw validationError(`Invalid ${label}.`);
  }
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw validationError(`Invalid ${label}.`);
  return parsed.data;
}

// POST /api/generate  (FormData: description + images, optional: clarifications + current_bug)
router.post('/', upload.any(), async (req, res) => {
  const description = String(req.body?.description || '').trim();
  if (!description) throw validationError('Please describe the bug.');
  if (description.length < MIN_DESCRIPTION_LENGTH) {
    throw validationError(`Description is too short (at least ${MIN_DESCRIPTION_LENGTH} characters).`);
  }

  const clarifications = parseJsonField(req.body?.clarifications, ClarificationsSchema, 'clarification answers');
  const currentBug = parseJsonField(req.body?.current_bug, CurrentBugSchema, 'current bug');

  const images = await Promise.all((req.files || []).map(toBase64Image));
  const bug = await generateBugFromDescription(description, images, {
    clarifications: clarifications?.length ? clarifications : null,
    currentBug,
  });
  res.json(bug);
});

export default router;
