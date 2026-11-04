import { ArrowUpIcon, ArrowDownIcon, TrashIcon, PlusIcon } from './Icons.jsx';

let stepCounter = 0;
export const newStep = (text = '') => ({ id: `step-${++stepCounter}`, text });

export default function StepsEditor({ steps, onChange, disabled = false }) {
  function updateStep(id, text) {
    onChange(steps.map((s) => (s.id === id ? { ...s, text } : s)));
  }

  function removeStep(id) {
    onChange(steps.filter((s) => s.id !== id));
  }

  function moveStep(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function addStep() {
    onChange([...steps, newStep('')]);
  }

  return (
    <div className="steps-editor">
      {steps.length > 0 && (
        <ol className="steps-list">
          {steps.map((step, index) => (
            <li className="step-row" key={step.id}>
              <span className="step-number">{index + 1}.</span>
              <input
                type="text"
                className="step-input"
                value={step.text}
                onChange={(e) => updateStep(step.id, e.target.value)}
                placeholder="Describe this step"
                aria-label={`Step ${index + 1}`}
                disabled={disabled}
              />
              <div className="step-actions">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => moveStep(index, -1)}
                  disabled={disabled || index === 0}
                  aria-label={`Move step ${index + 1} up`}
                >
                  <ArrowUpIcon />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => moveStep(index, 1)}
                  disabled={disabled || index === steps.length - 1}
                  aria-label={`Move step ${index + 1} down`}
                >
                  <ArrowDownIcon />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  onClick={() => removeStep(step.id)}
                  disabled={disabled}
                  aria-label={`Remove step ${index + 1}`}
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <button type="button" className="btn btn-add-step" onClick={addStep} disabled={disabled}>
        <PlusIcon />
        Add step
      </button>
    </div>
  );
}
