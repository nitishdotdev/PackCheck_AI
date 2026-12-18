import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { errorMessage, apiCreateInspection, apiUploadImage, apiRunExtraction } from '../lib/api';

const SAMPLE_PRESETS = [
  {
    id: 'cookies',
    title: 'NutriDelight Almond Cookies (400g)',
    desc: 'Triggers Rule 6(1)(e) MRP inclusive statement non-compliance',
    filename: 'nutridelight-cookies-specimen.jpg',
    location: 'Supermarket Shelf Audit, Noida Sector 62',
    date: '2026-09-10',
    type: 'Snack Commodity',
  },
  {
    id: 'honey',
    title: 'Himalayan Organic Raw Honey (500g)',
    desc: 'Fully compliant packaged food commodity under LMPC 2011',
    filename: 'himalayan-honey-specimen.jpg',
    location: 'E-Commerce Marketplace Listing Audit',
    date: '2026-09-10',
    type: 'Food Commodity',
  },
  {
    id: 'gel',
    title: 'UltraClean Fabric Wash Gel (1L)',
    desc: 'Triggers Rule 6(1)(c) non-standard metric unit (1000 ml vs 1 L)',
    filename: 'ultraclean-gel-specimen.jpg',
    location: 'Retail Distribution Warehouse, Vapi',
    date: '2026-09-10',
    type: 'Non-Food Commodity',
  },
];

const STEPS = [
  { num: 1, label: 'Intake' },
  { num: 2, label: 'Upload' },
  { num: 3, label: 'Quality' },
  { num: 4, label: 'OCR' },
  { num: 5, label: 'Facts' },
  { num: 6, label: 'Rules' },
  { num: 7, label: 'Done' },
];

const STEP_MESSAGES: Record<number, string> = {
  1: 'Creating the inspection record…',
  2: 'Uploading the image…',
  3: 'Checking image quality and resolution…',
  4: 'Reading text from the principal display panel…',
  5: 'Structuring the extracted declarations…',
  6: 'Evaluating the rules…',
  7: 'Linking evidence and finishing…',
};

export function NewInspectionScreen() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [referenceDate, setReferenceDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [locationNote, setLocationNote] = useState<string>('Retail Packaged Specimen Audit');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setSelectedPreset(null);
    }
  };

  const handleSelectPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    setSelectedPreset(preset.id);
    setLocationNote(`${preset.title} • ${preset.location}`);
    setReferenceDate(preset.date);

    // Create a virtual file with specimen filename
    const dummyBlob = new Blob(['sample-specimen-bytes'], { type: 'image/jpeg' });
    const virtualFile = new File([dummyBlob], preset.filename, { type: 'image/jpeg' });
    setSelectedFile(virtualFile);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Take a photo or choose an image first, or pick a sample specimen.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setCurrentStep(1);

    try {
      // Step 1 & 2: Create inspection in PostgreSQL
      const inspection = await apiCreateInspection({ referenceDate, locationNote });
      setCurrentStep(2);

      // Step 3: Upload image file to backend object storage
      await apiUploadImage(inspection.id, selectedFile, 'Principal Display Panel (PDP)');
      setCurrentStep(3);

      // Step 4 & 5 & 6: AI/OCR Extraction + Normalization + Deterministic Rules
      await new Promise((r) => setTimeout(r, 600)); // smooth visual transition
      setCurrentStep(4);
      await new Promise((r) => setTimeout(r, 600));
      setCurrentStep(5);

      await apiRunExtraction(inspection.id);
      setCurrentStep(6);
      await new Promise((r) => setTimeout(r, 500));
      setCurrentStep(7);

      // Redirect to Inspection Results page
      navigate(`/inspections/${inspection.id}`);
    } catch (err: unknown) {
      setError(errorMessage(err, 'The inspection could not be completed. Check the connection and try again.'));
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">New inspection</h1>
          <p className="page-subtitle">Photograph the principal display panel, or choose an existing image.</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="notice">
          {error}
        </div>
      )}

      {isProcessing ? (
        <section className="card processing reveal" aria-live="polite" aria-busy="true">
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Checking the label</h2>
          <p className="muted" style={{ color: 'var(--color-ink-2)', marginTop: 'var(--space-1)' }}>
            Each step is recorded with the inspection.
          </p>

          <ol className="stepper" style={{ listStyle: 'none', padding: 0 }}>
            {STEPS.map((step) => (
              <li
                key={step.num}
                className={`step-item ${currentStep === step.num ? 'active' : currentStep > step.num ? 'complete' : ''}`}
                aria-current={currentStep === step.num ? 'step' : undefined}
              >
                <span className="step-bubble">{currentStep > step.num ? '✓' : step.num}</span>
                <span className="step-label">
                  {step.label}
                  {currentStep > step.num && <span className="visually-hidden"> (done)</span>}
                </span>
              </li>
            ))}
          </ol>

          <div className="processing-line">
            <span className="badge badge-review status-pulse">Working</span>
            <span>{STEP_MESSAGES[currentStep] ?? 'Starting…'}</span>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit}>
          {/* Camera and upload: the primary action on phones */}
          <section className="card" aria-labelledby="capture-title">
            <div className="card-title">
              <h2 id="capture-title" style={{ fontSize: 'var(--text-lg)' }}>
                Label photo
              </h2>
            </div>

            <div className="capture-actions">
              <label className="capture-card is-primary">
                <span className="capture-card-title">Take a photo</span>
                <span className="capture-card-text">Opens the rear camera on a phone.</span>
                <input
                  id="capture-camera"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                />
              </label>

              <label className="capture-card">
                <span className="capture-card-title">Choose an existing image</span>
                <span className="capture-card-text">JPEG, PNG or WebP from your files or gallery.</span>
                <input id="capture-gallery" type="file" accept="image/*" onChange={handleFileChange} />
              </label>
            </div>

            {selectedFile && (
              <div className="file-status" role="status">
                <span className="badge badge-pass">Image ready</span>
                <span>
                  {selectedFile.name} · {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>
            )}

            {previewUrl && (
              <div className="specimen-preview">
                <span className="form-label">Preview</span>
                <img src={previewUrl} alt="Preview of the selected label image" />
              </div>
            )}
          </section>

          {/* Sample specimens for demonstration */}
          <section className="card" aria-labelledby="presets-title">
            <div className="card-title">
              <h2 id="presets-title" style={{ fontSize: 'var(--text-lg)' }}>
                Sample specimens
              </h2>
              <span className="badge badge-review">Demo</span>
            </div>
            <p className="muted" style={{ color: 'var(--color-ink-2)', marginBottom: 'var(--space-3)' }}>
              Pick a sample to fill the form with a demonstration specimen.
            </p>
            <div className="preset-grid">
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="specimen-chip"
                  aria-pressed={selectedPreset === preset.id}
                  onClick={() => handleSelectPreset(preset)}
                >
                  <span className="specimen-chip-title">{preset.title}</span>
                  <span className="specimen-chip-desc">{preset.desc}</span>
                  <span className="specimen-chip-file">{preset.filename}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Inspection parameters */}
          <section className="card" aria-labelledby="params-title">
            <div className="card-title">
              <h2 id="params-title" style={{ fontSize: 'var(--text-lg)' }}>
                Details
              </h2>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reference-date">
                  Reference date
                </label>
                <input
                  id="reference-date"
                  type="date"
                  className="form-input"
                  value={referenceDate}
                  onChange={(e) => setReferenceDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="location-note">
                  Location or description
                </label>
                <input
                  id="location-note"
                  type="text"
                  className="form-input"
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  placeholder="For example: Shelf audit, Connaught Place"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block" style={{ minHeight: '52px', fontSize: 'var(--text-lg)' }}>
              Run inspection
            </button>
          </section>
        </form>
      )}
    </div>
  );
}
