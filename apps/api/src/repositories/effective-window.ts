// Effective-date window for rule versions.
//
// A rule version is in force for an inspection only when the inspection's reference date
// falls inside [effectiveFrom, effectiveTo]. Both bounds are inclusive; effectiveTo is the
// last day the version applies. A null effectiveTo means the version is open-ended.
//
// Fail closed: a missing or malformed inspection date, a missing or malformed effectiveFrom,
// or a malformed effectiveTo all mean the version is NOT selected. Unknown applicability must
// not silently apply a rule (AGENTS.md rules 6 and 7).

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export type EffectiveWindow = {
  effectiveFrom: string | null | undefined;
  effectiveTo: string | null | undefined;
};

export function isWithinEffectiveWindow(window: EffectiveWindow, referenceDate: unknown): boolean {
  if (!isValidIsoDate(referenceDate)) {
    return false;
  }
  if (!isValidIsoDate(window.effectiveFrom)) {
    return false;
  }
  if (referenceDate < window.effectiveFrom) {
    return false;
  }
  if (window.effectiveTo === null || window.effectiveTo === undefined) {
    return true;
  }
  if (!isValidIsoDate(window.effectiveTo)) {
    return false;
  }
  return referenceDate <= window.effectiveTo;
}
