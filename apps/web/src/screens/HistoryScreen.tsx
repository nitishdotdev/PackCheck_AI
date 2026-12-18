import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage, apiListInspections, type Inspection } from '../lib/api';
import { OutcomeBadge, outcomeTone } from '../components/OutcomeBadge';

const FILTERS: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'PASS', label: 'No issue found' },
  { value: 'POTENTIAL_NON_COMPLIANCE', label: 'Potential non-compliance' },
  { value: 'NEEDS_VERIFICATION', label: 'Needs review' },
];

export function HistoryScreen() {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, [filterStatus]);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiListInspections({
        pageSize: 50,
        status: filterStatus === 'ALL' ? undefined : filterStatus,
      });
      setInspections(res.items || []);
    } catch (err: unknown) {
      setError(errorMessage(err, 'Failed to load inspection history'));
    } finally {
      setLoading(false);
    }
  };

  const filtered = inspections.filter((item) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      item.id.toLowerCase().includes(term) ||
      (item.locationNote || '').toLowerCase().includes(term) ||
      (item.referenceDate || '').includes(term)
    );
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inspections</h1>
          <p className="page-subtitle">Saved inspections, newest first. Tap one to see its findings.</p>
        </div>
        <Link to="/inspections/new" className="btn btn-primary">
          New inspection
        </Link>
      </div>

      <section className="card filter-bar" aria-label="Filter inspections">
        <div className="chip-row" role="group" aria-label="Filter by outcome">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className="chip"
              aria-pressed={filterStatus === f.value}
              onClick={() => setFilterStatus(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="history-search">
            Search by reference or description
          </label>
          <input
            id="history-search"
            type="search"
            className="form-input"
            placeholder="Reference, description or date"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </section>

      <section className="card" aria-live="polite">
        {loading ? (
          <p className="empty-state">Loading inspections…</p>
        ) : error ? (
          <p role="alert" className="notice">
            {error}
          </p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No inspections match this filter.</p>
            <Link to="/inspections/new" className="btn btn-secondary btn-sm">
              New inspection
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table reveal">
              <caption className="visually-hidden">Inspections with outcome and status</caption>
              <thead>
                <tr>
                  <th scope="col">Reference</th>
                  <th scope="col">Description</th>
                  <th scope="col">Date</th>
                  <th scope="col">Status</th>
                  <th scope="col">Outcome</th>
                  <th scope="col">
                    <span className="visually-hidden">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className={`row-${outcomeTone(item.overallOutcome)}`}>
                    <td className="cell-primary mono" data-label="Reference">
                      {item.id.slice(0, 13)}…
                    </td>
                    <td className="cell-wrap" data-label="Description">
                      <span>{item.locationNote || 'Packaged commodity'}</span>
                      <span className="cell-sub">Created {new Date(item.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td data-label="Reference date">{item.referenceDate}</td>
                    <td data-label="Status">
                      <span className="badge badge-na">{item.status.replace(/_/g, ' ')}</span>
                    </td>
                    <td data-label="Outcome">
                      <OutcomeBadge outcome={item.overallOutcome} />
                    </td>
                    <td className="cell-action">
                      <Link to={`/inspections/${item.id}`} className="btn btn-secondary btn-sm">
                        Open<span className="visually-hidden"> inspection {item.id.slice(0, 8)}</span>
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
