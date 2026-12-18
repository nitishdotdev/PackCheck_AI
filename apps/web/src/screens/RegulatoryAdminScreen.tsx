import React, { useEffect, useState } from 'react';
import { errorMessage, apiListRules, type RegulatoryRule } from '../lib/api';

export function RegulatoryAdminScreen() {
  const [rules, setRules] = useState<RegulatoryRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    setLoading(true);
    try {
      const res = await apiListRules();
      setRules(res.items || []);
    } catch (err: unknown) {
      setError(errorMessage(err, 'Failed to load the rule catalog'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rules</h1>
          <p className="page-subtitle">Rule catalog for Legal Metrology (Packaged Commodities) Rules, 2011.</p>
        </div>
      </div>

      <section className="card" aria-labelledby="catalog-title">
        <div className="card-title">
          <h2 id="catalog-title" style={{ fontSize: 'var(--text-lg)' }}>
            Catalog entries
          </h2>
          <span className="card-kicker">Status as stored</span>
        </div>

        <p className="muted" style={{ color: 'var(--color-ink-2)', marginBottom: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
          Each entry shows the version status recorded in the catalog. Historical versions are kept.
        </p>

        {loading ? (
          <p className="empty-state">Loading rules…</p>
        ) : error ? (
          <p role="alert" className="notice">
            {error}
          </p>
        ) : rules.length === 0 ? (
          <p className="empty-state">No rules are in the catalog.</p>
        ) : (
          <div className="table-container">
            <table className="data-table reveal">
              <caption className="visually-hidden">Rules in the catalog</caption>
              <thead>
                <tr>
                  <th scope="col">Rule</th>
                  <th scope="col">Requirement</th>
                  <th scope="col">Clause</th>
                  <th scope="col">Evaluation</th>
                  <th scope="col">Version status</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="cell-primary mono" data-label="Rule" style={{ fontWeight: 700 }}>
                      {rule.ruleCode}
                    </td>
                    <td data-label="Requirement" style={{ fontWeight: 600 }}>
                      {rule.title}
                    </td>
                    <td data-label="Clause">{rule.clauseReference || 'LMPC Rules 2011'}</td>
                    <td data-label="Evaluation">
                      <span className="badge badge-na">Rule engine</span>
                    </td>
                    <td data-label="Version status">
                      <span className="badge badge-na">{rule.latestVersionStatus ?? 'Not returned'}</span>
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
