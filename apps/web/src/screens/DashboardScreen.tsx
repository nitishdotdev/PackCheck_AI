import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage, apiListInspections, getStoredUser, type Inspection } from '../lib/api';
import { OutcomeBadge } from '../components/OutcomeBadge';

export function DashboardScreen() {
  const user = getStoredUser();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiListInspections({ pageSize: 20 });
      setInspections(res.items || []);
    } catch (err: unknown) {
      setError(errorMessage(err, 'Failed to load inspections'));
    } finally {
      setLoading(false);
    }
  };

  const total = inspections.length;
  const clearCount = inspections.filter((i) => i.overallOutcome === 'PASS').length;
  const issueCount = inspections.filter((i) => i.overallOutcome === 'POTENTIAL_NON_COMPLIANCE').length;
  const reviewCount = inspections.filter((i) => i.overallOutcome === 'NEEDS_VERIFICATION' || i.status === 'review_pending').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Signed in as {user?.displayName || 'Officer'}. Start an inspection or review recent results.</p>
        </div>
      </div>

      <section className="hero-card reveal" aria-labelledby="pipeline-title">
        <p className="card-kicker">Legal Metrology (LMPC Rules, 2011)</p>
        <h2 id="pipeline-title" style={{ fontSize: 'var(--text-xl)', marginTop: 'var(--space-1)' }}>
          Photograph a package label and check it against the rules
        </h2>
        <p className="muted" style={{ marginTop: 'var(--space-2)', color: 'var(--color-ink-2)' }}>
          Findings are shown as potential non-compliance, needs review, or no issue found, each with its evidence and rule version. A finding is not a legal verdict.
        </p>
        <div style={{ marginTop: 'var(--space-4)' }}>
          <Link to="/inspections/new" className="btn btn-primary">
            Start a new inspection
          </Link>
        </div>
      </section>

      <div className="grid-4 reveal" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="stat-card">
          <span className="stat-label">Inspections shown</span>
          <span className="stat-value">{total}</span>
        </div>
        <div className="stat-card is-clear">
          <span className="stat-label">No issue found</span>
          <span className="stat-value">{clearCount}</span>
        </div>
        <div className="stat-card is-issue">
          <span className="stat-label">Potential non-compliance</span>
          <span className="stat-value">{issueCount}</span>
        </div>
        <div className="stat-card is-review">
          <span className="stat-label">Needs review</span>
          <span className="stat-value">{reviewCount}</span>
        </div>
      </div>

      <section className="card" aria-labelledby="recent-title">
        <div className="card-title">
          <h2 id="recent-title" style={{ fontSize: 'var(--text-lg)' }}>
            Recent inspections
          </h2>
          <Link to="/history">All inspections</Link>
        </div>

        {loading ? (
          <p className="empty-state">Loading inspections…</p>
        ) : error ? (
          <p role="alert" className="notice">
            {error}
          </p>
        ) : inspections.length === 0 ? (
          <div className="empty-state">
            <p>No inspections yet.</p>
            <Link to="/inspections/new" className="btn btn-secondary btn-sm">
              Start the first inspection
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table reveal">
              <caption className="visually-hidden">Eight most recent inspections</caption>
              <thead>
                <tr>
                  <th scope="col">Reference</th>
                  <th scope="col">Description</th>
                  <th scope="col">Date</th>
                  <th scope="col">Outcome</th>
                  <th scope="col">
                    <span className="visually-hidden">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {inspections.slice(0, 8).map((item) => (
                  <tr key={item.id}>
                    <td className="cell-primary mono" data-label="Reference">
                      {item.id.slice(0, 8)}…
                    </td>
                    <td className="cell-wrap" data-label="Description">{item.locationNote || 'Package specimen'}</td>
                    <td data-label="Date">{item.referenceDate}</td>
                    <td data-label="Outcome">
                      <OutcomeBadge outcome={item.overallOutcome} />
                    </td>
                    <td className="cell-action">
                      <Link to={`/inspections/${item.id}`} className="btn btn-secondary btn-sm">
                        View results<span className="visually-hidden"> for {item.id.slice(0, 8)}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
