import sharp from 'sharp';
import { validationError } from '../schema.js';

const MAX_SIDE = 1568; // is se bari image LLM ke liye faida nahi deti, sirf cost barhati hai

// Screenshot ko resize karke base64 JPEG banata hai
export async function toBase64Image(file) {
  let meta;
  try {
    meta = await sharp(file.buffer).metadata();
  } catch {
    throw validationError(`"${file.originalname}" is not a valid image.`);
  }
  if (!['png', 'jpeg'].includes(meta.format)) {
    throw validationError('Only PNG or JPG images are allowed.');
  }

  const buffer = await sharp(file.buffer)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toBuffer();

  return { mediaType: 'image/jpeg', data: buffer.toString('base64') };
}
