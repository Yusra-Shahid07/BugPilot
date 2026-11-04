import { useRef, useState } from 'react';
import { BugIcon, UploadCloudIcon, SparkleIcon, CloseIcon, Spinner } from './Icons.jsx';

const MAX_IMAGES = 3;
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg'];
const MIN_DESCRIPTION_LENGTH = 10;

let imageCounter = 0;

export default function SubmitForm({ input, setInput, onGenerate, generating, generateError }) {
  const fileInputRef = useRef(null);
  const [descriptionError, setDescriptionError] = useState('');
  const [imageError, setImageError] = useState('');
  const [dragging, setDragging] = useState(false);

  function validateDescription(value) {
    const text = value.trim();
    if (!text) return 'Please describe the bug.';
    if (text.length < MIN_DESCRIPTION_LENGTH) {
      return `Description is too short (at least ${MIN_DESCRIPTION_LENGTH} characters).`;
    }
    return '';
  }

  function handleDescriptionChange(e) {
    const value = e.target.value;
    setInput((prev) => ({ ...prev, description: value }));
    if (descriptionError) setDescriptionError(validateDescription(value));
  }

  function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const accepted = [];
    let error = '';
    let slots = MAX_IMAGES - input.images.length;

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        error = 'Only PNG or JPG images are allowed.';
        continue;
      }
      if (file.size > MAX_SIZE_BYTES) {
        error = `Each image must be ${MAX_SIZE_MB}MB or smaller.`;
        continue;
      }
      if (slots <= 0) {
        error = `You can add up to ${MAX_IMAGES} screenshots.`;
        continue;
      }
      accepted.push({ id: `img-${++imageCounter}`, file, url: URL.createObjectURL(file) });
      slots -= 1;
    }

    setImageError(error);
    if (accepted.length) {
      setInput((prev) => ({ ...prev, images: [...prev.images, ...accepted] }));
    }
  }

  function removeImage(id) {
    const img = input.images.find((i) => i.id === id);
    if (img) URL.revokeObjectURL(img.url);
    setInput((prev) => ({ ...prev, images: prev.images.filter((i) => i.id !== id) }));
    setImageError('');
  }

  function handleFileInput(e) {
    addFiles(e.target.files);
    e.target.value = ''; // same file dobara select ho sake
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (!generating) addFiles(e.dataTransfer.files);
  }

  function openFilePicker() {
    if (!generating) fileInputRef.current?.click();
  }

  function handleSubmit(e) {
    e.preventDefault();
    const error = validateDescription(input.description);
    setDescriptionError(error);
    if (error || generating) return;
    onGenerate();
  }

  return (
    <form className="screen" onSubmit={handleSubmit} noValidate>
      <div className="screen-hero">
        <BugIcon size={76} />
        <h1 className="screen-title">Log a Bug</h1>
        <p className="screen-subtitle">Describe the issue and add screenshots (if any).</p>
      </div>

      <div className="field">
        <label htmlFor="description" className="field-label">
          Describe the bug <span className="required">*</span>
        </label>
        <textarea
          id="description"
          className={`textarea textarea-description ${descriptionError ? 'has-error' : ''}`}
          placeholder="Paste your rough bug description here..."
          value={input.description}
          onChange={handleDescriptionChange}
          disabled={generating}
          aria-invalid={Boolean(descriptionError)}
        />
        {descriptionError && <p className="field-error">{descriptionError}</p>}
      </div>

      <div className="field">
        <div
          className={`dropzone ${dragging ? 'is-dragging' : ''} ${generating ? 'is-disabled' : ''}`}
          role="button"
          tabIndex={generating ? -1 : 0}
          onClick={openFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!generating) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <UploadCloudIcon size={80} />
          <div className="dropzone-text">
            <span className="dropzone-title">Drop screenshots here or click to upload</span>
            <span className="dropzone-hint">
              (PNG/JPG, max {MAX_IMAGES}, {MAX_SIZE_MB}MB each)
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg"
            multiple
            hidden
            onChange={handleFileInput}
          />
        </div>
        {imageError && <p className="field-error">{imageError}</p>}

        {input.images.length > 0 && (
          <div className="thumbnails">
            {input.images.map((img) => (
              <div className="thumbnail" key={img.id}>
                <img src={img.url} alt={img.file.name} />
                <button
                  type="button"
                  className="thumbnail-remove"
                  onClick={() => removeImage(img.id)}
                  disabled={generating}
                  aria-label={`Remove ${img.file.name}`}
                >
                  <CloseIcon />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary btn-generate" disabled={generating}>
        {generating ? <Spinner /> : <SparkleIcon />}
        {generating ? 'Generating...' : 'Generate Bug'}
      </button>

      {generateError && !generating && (
        <div className="inline-error" role="alert">
          <span>{generateError}</span>
          <button type="button" className="btn btn-outline btn-small" onClick={onGenerate}>
            Retry
          </button>
        </div>
      )}
    </form>
  );
}
