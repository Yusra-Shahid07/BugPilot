import { useState } from 'react';
import StepsEditor from './StepsEditor.jsx';
import { BugIcon, WarningIcon, RefreshIcon, CheckIcon, Spinner } from './Icons.jsx';

function validateBug(bug) {
  const errors = {};
  if (!bug.title.trim()) errors.title = 'Title is required.';
  if (!bug.steps.some((s) => s.text.trim())) errors.steps = 'Add at least one step.';
  if (!bug.expected_result.trim()) errors.expected_result = 'Expected result is required.';
  if (!bug.actual_result.trim()) errors.actual_result = 'Actual result is required.';
  return errors;
}

export default function ReviewScreen({
  bug,
  setBug,
  onRegenerate,
  regenerating,
  onApprove,
  saveStatus,
}) {
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState({}); // clarification sawalon ke jawab (index ke hisaab se)

  const saving = saveStatus === 'saving';
  const saved = saveStatus === 'saved';
  const locked = saving || saved || regenerating;

  function updateField(field, value) {
    const next = { ...bug, [field]: value };
    setBug(next);
    if (submitted) setErrors(validateBug(next));
  }

  function handleApprove() {
    setSubmitted(true);
    const found = validateBug(bug);
    setErrors(found);
    if (Object.keys(found).length) return;
    onApprove();
  }

  const questions = bug.needs_clarification.filter((q) => String(q).trim());

  // Jawab diye hon to AI usi bug ko jawabon ke saath update karta hai, warna naya bug banata hai
  function handleRegenerate() {
    setErrors({});
    setSubmitted(false);
    const clarifications = questions
      .map((question, i) => ({ question, answer: (answers[i] || '').trim() }))
      .filter((c) => c.answer);
    if (!clarifications.length) return onRegenerate();
    onRegenerate({
      clarifications,
      currentBug: {
        title: bug.title.trim(),
        steps_to_reproduce: bug.steps.map((s) => s.text.trim()).filter(Boolean),
        expected_result: bug.expected_result.trim(),
        actual_result: bug.actual_result.trim(),
      },
    });
  }

  return (
    <div className="screen">
      <div className="screen-hero screen-hero-review">
        <BugIcon size={68} />
        <h1 className="screen-title">Review Bug</h1>
        <p className="screen-subtitle">Review the details and make any necessary changes.</p>
      </div>

      <div className="panel">
        <div className="field">
          <label htmlFor="title" className="field-label">
            Title <span className="required">*</span>
          </label>
          <input
            id="title"
            type="text"
            className={`input ${errors.title ? 'has-error' : ''}`}
            value={bug.title}
            onChange={(e) => updateField('title', e.target.value)}
            disabled={locked}
          />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>

        <div className="field">
          <span className="field-label">
            Steps to Reproduce <span className="required">*</span>
          </span>
          <StepsEditor
            steps={bug.steps}
            onChange={(steps) => updateField('steps', steps)}
            disabled={locked}
          />
          {errors.steps && <p className="field-error">{errors.steps}</p>}
        </div>

        <div className="results-grid">
          <div className="field">
            <label htmlFor="expected" className="field-label">
              Expected Result <span className="required">*</span>
            </label>
            <textarea
              id="expected"
              className={`textarea textarea-result ${errors.expected_result ? 'has-error' : ''}`}
              value={bug.expected_result}
              onChange={(e) => updateField('expected_result', e.target.value)}
              disabled={locked}
            />
            {errors.expected_result && <p className="field-error">{errors.expected_result}</p>}
          </div>

          <div className="field">
            <label htmlFor="actual" className="field-label">
              Actual Result <span className="required">*</span>
            </label>
            <textarea
              id="actual"
              className={`textarea textarea-result ${errors.actual_result ? 'has-error' : ''}`}
              value={bug.actual_result}
              onChange={(e) => updateField('actual_result', e.target.value)}
              disabled={locked}
            />
            {errors.actual_result && <p className="field-error">{errors.actual_result}</p>}
          </div>
        </div>

        {/* Sirf AI ke sawal — array khali ho to box hide */}
        {questions.length > 0 && (
          <div className="clarification">
            <WarningIcon />
            <div className="clarification-body">
              <h2 className="clarification-title">Needs clarification</h2>
              <p className="clarification-hint">Answer below and click Regenerate to update the bug.</p>
              <ul className="clarification-list">
                {questions.map((q, i) => (
                  <li key={i}>
                    <label htmlFor={`answer-${i}`}>{q}</label>
                    <input
                      id={`answer-${i}`}
                      type="text"
                      className="clarification-input"
                      placeholder="Your answer (optional)"
                      value={answers[i] || ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [i]: e.target.value }))}
                      disabled={locked}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="review-actions">
        <button
          type="button"
          className="btn btn-outline btn-action"
          onClick={handleRegenerate}
          disabled={locked}
        >
          {regenerating ? <Spinner /> : <RefreshIcon />}
          {regenerating ? 'Regenerating...' : 'Regenerate'}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-action"
          onClick={handleApprove}
          disabled={locked}
        >
          {saving ? <Spinner /> : <CheckIcon />}
          {saving ? 'Saving...' : 'Approve'}
        </button>
      </div>
    </div>
  );
}
