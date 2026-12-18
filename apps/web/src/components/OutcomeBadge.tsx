import React from 'react';

/*
 * Shared status language. Every outcome has three channels: a glyph (set in CSS),
 * a plain-text label and a tint. Colour is never the only signal.
 * Wording follows AGENTS.md: "potential non-compliance", never a legal verdict.
 */

export type OutcomeKey = 'PASS' | 'POTENTIAL_NON_COMPLIANCE' | 'NEEDS_VERIFICATION' | 'NOT_APPLICABLE' | null | undefined;

const OUTCOME_META: Record<string, { label: string; badge: string; tone: 'is-clear' | 'is-issue' | 'is-review' | 'is-neutral' }> = {
  PASS: { label: 'No issue found', badge: 'badge-pass', tone: 'is-clear' },
  POTENTIAL_NON_COMPLIANCE: { label: 'Potential non-compliance', badge: 'badge-potential', tone: 'is-issue' },
  NEEDS_VERIFICATION: { label: 'Needs review', badge: 'badge-needs-verification', tone: 'is-review' },
  NOT_APPLICABLE: { label: 'Not applicable', badge: 'badge-na', tone: 'is-neutral' },
};

const PENDING = { label: 'Pending', badge: 'badge-na', tone: 'is-neutral' as const };

export function outcomeTone(outcome: OutcomeKey): 'is-clear' | 'is-issue' | 'is-review' | 'is-neutral' {
  return (outcome && OUTCOME_META[outcome]?.tone) || PENDING.tone;
}

export function outcomeLabel(outcome: OutcomeKey): string {
  return (outcome && OUTCOME_META[outcome]?.label) || PENDING.label;
}

export function OutcomeBadge({ outcome, className = '' }: { outcome: OutcomeKey; className?: string }) {
  const meta = (outcome && OUTCOME_META[outcome]) || PENDING;
  return <span className={`badge ${meta.badge} ${className}`.trim()}>{meta.label}</span>;
}
