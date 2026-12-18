import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  apiGetInspection,
  apiGetExtractions,
  apiGetFindings,
  apiReviewFinding,
  apiGenerateReport,
  apiGetReportDownloadUrl,
  apiGetImageOriginalUrl,
  getStoredUser,
  type Inspection,
  type InspectionImage,
  type ExtractionSnapshot,
  type Finding,
} from '../lib/api';
import { errorMessage } from '../lib/api';
import { OutcomeBadge, outcomeLabel, outcomeTone } from '../components/OutcomeBadge';

export function InspectionDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const user = getStoredUser();

  const [inspection, setInspection] = useState<(Inspection & { images: InspectionImage[] }) | null>(null);
  const [extractions, setExtractions] = useState<ExtractionSnapshot | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review modal state
  const [reviewingFinding, setReviewingFinding] = useState<Finding | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'confirm' | 'reject' | 'edit'>('confirm');
  const [reviewNote, setReviewNote] = useState('');
  const [editedOutcome, setEditedOutcome] = useState('PASS');
  const [reviewLoading, setReviewLoading] = useState(false);

  // Report state
  const [generatingReport, setGeneratingReport] = useState(false);

  useEffect(() => {
    if (id) {
      loadInspectionData(id);
    }
  }, [id]);

  const loadInspectionData = async (inspectionId: string) => {
    setLoading(true);
    setError(null);
    try {
      const [insp, ext, find] = await Promise.all([
        apiGetInspection(inspectionId),
        apiGetExtractions(inspectionId).catch(() => null),
        apiGetFindings(inspectionId).catch(() => []),
      ]);

      setInspection(insp);
      setExtractions(ext);
      setFindings(find);
      if (find.length > 0 && find[0]) {
        setSelectedFinding(find[0]);
      }
    } catch (err: unknown) {
      setError(errorMessage(err, 'Failed to load inspection details'));
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingFinding) return;

    setReviewLoading(true);
    try {
      await apiReviewFinding(reviewingFinding.id, {
        decision: reviewDecision,
        note: reviewNote,
        editedOutcome: reviewDecision === 'edit' ? editedOutcome : undefined,
      });

      setReviewingFinding(null);
      setReviewNote('');
      if (id) await loadInspectionData(id);
    } catch (err: unknown) {
      alert(`Review action failed: ${errorMessage(err, 'Unknown error')}`);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!id) return;
    setGeneratingReport(true);
    try {
      const res = await apiGenerateReport(id);
      window.open(apiGetReportDownloadUrl(res.id), '_blank');
    } catch (err: unknown) {
      alert(`Report generation failed: ${errorMessage(err, 'Unknown error')}`);
    } finally {
      setGeneratingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="empty-state" role="status">
        <p>Loading inspection…</p>
      </div>
    );
  }

  if (error || !inspection) {
    return (
      <div className="card" style={{ maxWidth: '560px', margin: 'var(--space-6) auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: 'var(--text-xl)' }}>Inspection could not be loaded</h1>
        <p className="muted" style={{ color: 'var(--color-ink-2)', margin: 'var(--space-3) 0' }}>
          {error || 'Inspection not found'}
        </p>
        <Link to="/history" className="btn btn-secondary">
          Back to inspections
        </Link>
      </div>
    );
  }

  const primaryImage = inspection.images?.[0];
  const passedFindings = findings.filter((f) => f.outcome === 'PASS');
  const issueFindings = findings.filter((f) => f.outcome === 'POTENTIAL_NON_COMPLIANCE');
  const reviewFindings = findings.filter((f) => f.outcome === 'NEEDS_VERIFICATION' || f.outcome === 'NOT_APPLICABLE');
  const canReview = user?.role === 'reviewer' || user?.role === 'administrator';

  return (
    <div>
      {/* Breadcrumb and primary action */}
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/history">Inspections</Link>
        <span className="muted" aria-hidden="true">
          /
        </span>
        <span className="mono">{inspection.id.slice(0, 13)}</span>
      </nav>

      {/* Outcome summary */}
      <section className="hero-card reveal" aria-labelledby="outcome-title">
        {extractions?.run?.provider === 'demo-specimen' && (
          <div role="status" className="mode-banner mode-banner-demo">
            <strong>Demo data.</strong> The text shown here is simulated for demonstration. It is not an analysis of this package.
          </div>
        )}
        {extractions?.run?.provider === 'unconfigured' && (
          <div role="status" className="mode-banner mode-banner-unconfigured">
            <strong>AI text reading is not configured.</strong> No text was extracted and no analysis was performed. Manual review is required.
          </div>
        )}

        <div className={`outcome ${outcomeTone(inspection.overallOutcome)}`}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', alignItems: 'center' }}>
            <h1 id="outcome-title" style={{ fontSize: 'var(--text-xl)' }}>
              {inspection.locationNote || 'Packaged commodity specimen'}
            </h1>
          </div>
          <div>
            {inspection.overallOutcome ? (
              <OutcomeBadge outcome={inspection.overallOutcome} />
            ) : (
              <span className="badge badge-na">Evaluation pending</span>
            )}
          </div>
          <p className="muted" style={{ color: 'var(--color-ink-2)', fontSize: 'var(--text-sm)' }}>
            Reference date <strong style={{ color: 'var(--color-ink)' }}>{inspection.referenceDate}</strong>
            <br />
            ID <span className="mono">{inspection.id}</span>
          </p>
          <p style={{ fontWeight: 700 }}>
            {findings.length > 0
              ? `${passedFindings.length} of ${findings.length} rules show no issue found`
              : 'No rule results yet'}
          </p>
        </div>
      </section>

      {/* Report */}
      <section className="card reveal" aria-labelledby="report-title">
        <div className="card-title">
          <h2 id="report-title" style={{ fontSize: 'var(--text-lg)' }}>
            Report
          </h2>
          <span className="card-kicker">Current findings</span>
        </div>
        <dl className="report-counts">
          <div className="report-count is-issue">
            <dt className="report-count-label">Potential non-compliance</dt>
            <dd className="report-count-value">{issueFindings.length}</dd>
          </div>
          <div className="report-count is-review">
            <dt className="report-count-label">Needs review or not applicable</dt>
            <dd className="report-count-value">{reviewFindings.length}</dd>
          </div>
          <div className="report-count is-clear">
            <dt className="report-count-label">No issue found</dt>
            <dd className="report-count-value">{passedFindings.length}</dd>
          </div>
        </dl>
        <p className="muted" style={{ color: 'var(--color-ink-2)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>
          Outcome: {outcomeLabel(inspection.overallOutcome)}. Each finding is a potential non-compliance or a point for review, not a legal verdict.
        </p>
        <button type="button" className="btn btn-primary btn-block" onClick={handleGenerateReport} disabled={generatingReport}>
          {generatingReport ? 'Preparing report…' : 'Download report'}
        </button>
      </section>

      {/* Evidence and findings */}
      <div className="detail-layout">
        {/* Evidence */}
        <div>
          <section className="card" aria-labelledby="evidence-title">
            <div className="card-title">
              <h2 id="evidence-title" style={{ fontSize: 'var(--text-lg)' }}>
                Evidence
              </h2>
              {primaryImage && <span className="badge badge-pass">Image received</span>}
            </div>

            <div className="image-preview-container">
              {primaryImage ? (
                <>
                  <img
                    src={apiGetImageOriginalUrl(primaryImage.id)}
                    alt="Photo of the principal display panel"
                    className="preview-img"
                    onError={(e) => {
                      // Fallback placeholder image if local file isn't directly on disk
                      (e.target as HTMLImageElement).src =
                        'https://placehold.co/600x400/111111/f3f2ee?text=Image+unavailable';
                    }}
                  />
                  {selectedFinding?.evidence?.[0]?.boundingBox && (
                    <div
                      className="bbox-overlay"
                      style={{
                        top: `${(selectedFinding.evidence[0].boundingBox.y / 500) * 100}%`,
                        left: `${(selectedFinding.evidence[0].boundingBox.x / 600) * 100}%`,
                        width: `${Math.max((selectedFinding.evidence[0].boundingBox.width / 600) * 100, 15)}%`,
                        height: `${Math.max((selectedFinding.evidence[0].boundingBox.height / 500) * 100, 8)}%`,
                      }}
                    >
                      <span className="bbox-tag">{selectedFinding.rule?.ruleCode || 'Evidence'}</span>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ padding: 'var(--space-6)', textAlign: 'center', color: '#e6e6e6' }}>
                  No image is attached to this inspection.
                </div>
              )}
            </div>

            {/* Selected finding evidence details */}
            {selectedFinding && (
              <div className="evidence-detail" aria-live="polite">
                <div className="evidence-meta">
                  <span className="evidence-kicker">
                    {selectedFinding.rule?.ruleCode} · {selectedFinding.ruleVersion?.clauseReference || 'LMPC 2011'}
                  </span>
                  <OutcomeBadge outcome={selectedFinding.outcome} />
                </div>

                <dl className="kv">
                  <div>
                    <dt>Detected value</dt>
                    <dd>{selectedFinding.detectedValue || 'None or missing'}</dd>
                  </div>
                  <div>
                    <dt>Requirement</dt>
                    <dd style={{ fontWeight: 400 }}>{selectedFinding.expectedRequirement}</dd>
                  </div>
                </dl>

                {selectedFinding.evidence?.[0]?.ocrSnippet && (
                  <div className="ocr-snippet">
                    <span className="visually-hidden">Text read from the label: </span>
                    “{selectedFinding.evidence[0].ocrSnippet}”
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Extracted declarations */}
          <section className="card" aria-labelledby="declarations-title">
            <div className="card-title">
              <h2 id="declarations-title" style={{ fontSize: 'var(--text-lg)' }}>
                Extracted declarations
              </h2>
            </div>

            {extractions?.fields && extractions.fields.length > 0 ? (
              <div className="table-container">
                <table className="data-table">
                  <caption className="visually-hidden">Declarations read from the label, with confidence and review state</caption>
                  <thead>
                    <tr>
                      <th scope="col">Declaration</th>
                      <th scope="col">Value</th>
                      <th scope="col">Confidence</th>
                      <th scope="col">State</th>
                    </tr>
                  </thead>
                  <tbody>
                    {extractions.fields.map((field, idx) => (
                      <tr key={idx}>
                        <td className="cell-primary" data-label="Declaration" style={{ fontWeight: 600 }}>
                          {field.fieldKey.replace(/_/g, ' ')}
                        </td>
                        <td data-label="Value">{field.normalizedValue || field.rawValue || '—'}</td>
                        <td data-label="Confidence">{(field.confidence * 100).toFixed(0)}%</td>
                        <td data-label="State">
                          {field.needsReview ? (
                            <span className="badge badge-needs-verification">Needs review</span>
                          ) : (
                            <span className="badge badge-pass">Not flagged</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="muted" style={{ color: 'var(--color-ink-2)' }}>
                No declarations were extracted.
              </p>
            )}
          </section>
        </div>

        {/* Findings */}
        <div>
          {issueFindings.length > 0 && (
            <section className="card finding-group" aria-labelledby="issues-title">
              <div className="card-title">
                <h2 id="issues-title" style={{ fontSize: 'var(--text-lg)' }}>
                  Potential non-compliance ({issueFindings.length})
                </h2>
              </div>

              {issueFindings.map((finding) => (
                <div key={finding.id} className="finding-card is-issue">
                  <button
                    type="button"
                    className="finding-select"
                    aria-pressed={selectedFinding?.id === finding.id}
                    onClick={() => setSelectedFinding(finding)}
                  >
                    <span className="finding-header">
                      <span>
                        <span className="finding-title">{finding.rule?.title || 'Mandatory declaration check'}</span>
                        <span className="finding-rule" style={{ display: 'block' }}>
                          {finding.rule?.ruleCode} · {finding.ruleVersion?.clauseReference || 'LMPC 2011'}
                        </span>
                      </span>
                      <OutcomeBadge outcome={finding.outcome} />
                    </span>
                    <span className="finding-desc" style={{ display: 'block' }}>
                      {finding.explanation}
                    </span>
                  </button>

                  <div className="finding-footer">
                    <span>
                      Review status: <strong style={{ color: 'var(--color-ink)' }}>{finding.reviewerState}</strong>
                    </span>
                    {canReview && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReviewingFinding(finding)}>
                        Review finding<span className="visually-hidden"> {finding.rule?.ruleCode}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {reviewFindings.length > 0 && (
            <section className="card finding-group" aria-labelledby="review-title">
              <div className="card-title">
                <h2 id="review-title" style={{ fontSize: 'var(--text-lg)' }}>
                  Needs review ({reviewFindings.length})
                </h2>
              </div>

              {reviewFindings.map((finding) => (
                <div key={finding.id} className="finding-card is-review">
                  <button
                    type="button"
                    className="finding-select"
                    aria-pressed={selectedFinding?.id === finding.id}
                    onClick={() => setSelectedFinding(finding)}
                  >
                    <span className="finding-header">
                      <span>
                        <span className="finding-title">{finding.rule?.title || 'Context verification'}</span>
                        <span className="finding-rule" style={{ display: 'block' }}>
                          {finding.rule?.ruleCode} · {finding.ruleVersion?.clauseReference || 'LMPC 2011'}
                        </span>
                      </span>
                      <OutcomeBadge outcome={finding.outcome} />
                    </span>
                    <span className="finding-desc" style={{ display: 'block' }}>
                      {finding.explanation}
                    </span>
                  </button>
                </div>
              ))}
            </section>
          )}

          <section className="card finding-group" aria-labelledby="clear-title">
            <div className="card-title">
              <h2 id="clear-title" style={{ fontSize: 'var(--text-lg)' }}>
                No issue found ({passedFindings.length})
              </h2>
            </div>

            {passedFindings.map((finding) => (
              <div key={finding.id} className="finding-card is-clear">
                <button
                  type="button"
                  className="finding-select"
                  aria-pressed={selectedFinding?.id === finding.id}
                  onClick={() => setSelectedFinding(finding)}
                >
                  <span className="finding-header">
                    <span>
                      <span className="finding-title">{finding.rule?.title}</span>
                      <span className="finding-rule" style={{ display: 'block' }}>
                        {finding.rule?.ruleCode} · {finding.ruleVersion?.clauseReference}
                      </span>
                    </span>
                    <OutcomeBadge outcome={finding.outcome} />
                  </span>
                </button>
              </div>
            ))}
          </section>
        </div>
      </div>

      {/* Reviewer action dialog */}
      {reviewingFinding && (
        <div className="modal-backdrop">
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="review-dialog-title">
            <div className="card-title" style={{ marginBottom: 'var(--space-3)' }}>
              <h2 id="review-dialog-title" className="modal-title">
                Review finding
              </h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReviewingFinding(null)}>
                Close
              </button>
            </div>

            <p style={{ color: 'var(--color-ink-2)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
              Finding <strong style={{ color: 'var(--color-ink)' }}>{reviewingFinding.rule?.ruleCode}</strong> ({reviewingFinding.ruleVersion?.clauseReference})
            </p>

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="review-decision">
                  Decision
                </label>
                <select
                  id="review-decision"
                  className="form-input"
                  value={reviewDecision}
                  onChange={(e) => setReviewDecision(e.target.value === 'reject' ? 'reject' : e.target.value === 'edit' ? 'edit' : 'confirm')}
                >
                  <option value="confirm">Confirm as potential non-compliance</option>
                  <option value="reject">Reject (not actionable)</option>
                  <option value="edit">Change the outcome</option>
                </select>
              </div>

              {reviewDecision === 'edit' && (
                <div className="form-group">
                  <label className="form-label" htmlFor="review-outcome">
                    New outcome
                  </label>
                  <select id="review-outcome" className="form-input" value={editedOutcome} onChange={(e) => setEditedOutcome(e.target.value)}>
                    <option value="PASS">No issue found</option>
                    <option value="POTENTIAL_NON_COMPLIANCE">Potential non-compliance</option>
                    <option value="NEEDS_VERIFICATION">Needs review</option>
                    <option value="NOT_APPLICABLE">Not applicable</option>
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="review-note">
                  Reason for this decision
                </label>
                <textarea
                  id="review-note"
                  className="form-input"
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Write the reason for this decision"
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 'var(--space-2)', marginTop: 'var(--space-5)' }}>
                <button type="submit" className="btn btn-primary btn-block" disabled={reviewLoading}>
                  {reviewLoading ? 'Saving…' : 'Save review'}
                </button>
                <button type="button" className="btn btn-secondary btn-block" onClick={() => setReviewingFinding(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
