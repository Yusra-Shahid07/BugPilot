import { useRef, useState } from 'react';
import SubmitForm from './components/SubmitForm.jsx';
import ReviewScreen from './components/ReviewScreen.jsx';
import { newStep } from './components/StepsEditor.jsx';
import { BugIcon, BackgroundShapes, CardCornerShapes, SuccessCircleIcon, ErrorCircleIcon, Spinner } from './components/Icons.jsx';
import { generateBug, approveBug } from './api.js';

// App ka naam sirf yahan aur index.html <title> mein hai
const APP_NAME = 'Bug Pilot';

// AI response ko editable state mein badlo (steps ko stable id chahiye)
function toEditableBug(data) {
  return {
    title: data?.title || '',
    steps: (data?.steps_to_reproduce || []).map((s) => newStep(s)),
    expected_result: data?.expected_result || '',
    actual_result: data?.actual_result || '',
    needs_clarification: Array.isArray(data?.needs_clarification) ? data.needs_clarification : [],
  };
}

const emptyInput = () => ({ description: '', images: [] }); // images: [{ id, file, url }]

export default function App() {
  const [screen, setScreen] = useState('submit'); // 'submit' | 'review'
  const [input, setInput] = useState(emptyInput);
  const [bug, setBug] = useState(null);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState('');

  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [savedId, setSavedId] = useState('');
  const [bugVersion, setBugVersion] = useState(0); // naya bug aaye to Review screen ke jawab reset hon
  const lastExtraRef = useRef(null); // Retry pe clarification ke jawab gum na hon

  // Generate aur Regenerate dono yahi use karte hain (original input state mein rehta hai)
  // extra: { clarifications: [{ question, answer }], currentBug } — sirf jab user ne jawab diye hon
  async function runGenerate(extra) {
    const answers = extra && Array.isArray(extra.clarifications) ? extra : null;
    lastExtraRef.current = answers;
    setGenerating(true);
    setGenerateError('');
    setSaveStatus('idle');
    try {
      const data = await generateBug(
        input.description.trim(),
        input.images.map((img) => img.file),
        answers
      );
      setBug(toEditableBug(data));
      setBugVersion((v) => v + 1);
      setScreen('review');
    } catch (err) {
      setGenerateError(err.message || 'Could not generate the bug.');
    } finally {
      setGenerating(false);
    }
  }

  async function runApprove() {
    const payload = {
      title: bug.title.trim(),
      steps_to_reproduce: bug.steps.map((s) => s.text.trim()).filter(Boolean),
      expected_result: bug.expected_result.trim(),
      actual_result: bug.actual_result.trim(),
    };

    setSaveStatus('saving');
    try {
      const res = await approveBug(payload);
      setSavedId(res.id);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error'); // data screen pe hi rehta hai
    }
  }

  function resetAll() {
    input.images.forEach((img) => URL.revokeObjectURL(img.url));
    setInput(emptyInput());
    setBug(null);
    setGenerateError('');
    setSaveStatus('idle');
    setSavedId('');
    setScreen('submit');
  }

  // Review screen pe ek waqt mein sirf ek banner
  function renderReviewBanner() {
    if (saveStatus === 'saved') {
      return (
        <div className="banner banner-success" role="status">
          <SuccessCircleIcon />
          <span className="banner-text">Bug saved. ID: {savedId}</span>
          <button type="button" className="btn btn-primary btn-banner" onClick={resetAll}>
            Log another bug
          </button>
        </div>
      );
    }
    if (saveStatus === 'error') {
      return (
        <div className="banner banner-error" role="alert">
          <ErrorCircleIcon />
          <span className="banner-text">Could not save to Google Sheets</span>
          <button type="button" className="btn btn-outline btn-banner" onClick={runApprove}>
            Save again
          </button>
        </div>
      );
    }
    if (generateError) {
      return (
        <div className="banner banner-error" role="alert">
          <ErrorCircleIcon />
          <span className="banner-text">{generateError}</span>
          <button
            type="button"
            className="btn btn-outline btn-banner"
            onClick={() => runGenerate(lastExtraRef.current)}
            disabled={generating}
          >
            {generating ? <Spinner /> : null}
            Retry
          </button>
        </div>
      );
    }
    return null;
  }

  return (
    <div className="page">
      <BackgroundShapes />

      <div className="container">
        <main className={`card ${screen === 'review' ? 'card-review' : ''}`}>
          <span className="dots" aria-hidden="true" />

          <header className="app-header">
            <BugIcon size={58} />
            <div className="app-header-title">
              <span>{APP_NAME}</span>
            </div>
          </header>

          {screen === 'submit' ? (
            <SubmitForm
              input={input}
              setInput={setInput}
              onGenerate={runGenerate}
              generating={generating}
              generateError={generateError}
            />
          ) : (
            <ReviewScreen
              key={bugVersion}
              bug={bug}
              setBug={setBug}
              onRegenerate={runGenerate}
              regenerating={generating}
              onApprove={runApprove}
              saveStatus={saveStatus}
            />
          )}
        </main>
        <CardCornerShapes />

        {screen === 'review' && renderReviewBanner()}
      </div>
    </div>
  );
}
