import { describe, expect, it } from 'vitest';
import { MemoryRuleVersionRepository } from './memory.js';
import { PostgresRuleVersionRepository } from './postgres.js';
import type { RuleVersionRecord } from './types.js';

const RULE_ID = '00000000-0000-4000-8000-000000000001';
const SOURCE_ID = '00000000-0000-4000-8000-000000000002';

function version(overrides: Partial<RuleVersionRecord>): RuleVersionRecord {
  return {
    id: overrides.id ?? '00000000-0000-4000-8000-0000000000a1',
    ruleId: RULE_ID,
    versionNumber: 1,
    sourceId: SOURCE_ID,
    clauseReference: 'Rule 6(1)',
    requirementText: 'Test requirement',
    status: 'active',
    effectiveFrom: '2024-01-01',
    effectiveTo: '2024-12-31',
    ...overrides,
  };
}

const beforeEffective = version({ id: '00000000-0000-4000-8000-0000000000b1', versionNumber: 1, effectiveFrom: '2025-01-01', effectiveTo: null });
const withinWindow = version({ id: '00000000-0000-4000-8000-0000000000b2', versionNumber: 2 });
const supersededAfter = version({ id: '00000000-0000-4000-8000-0000000000b3', versionNumber: 3, effectiveFrom: '2023-01-01', effectiveTo: '2023-12-31' });
const missingFrom = version({ id: '00000000-0000-4000-8000-0000000000b4', versionNumber: 4, effectiveFrom: '' });
const draftInWindow = version({ id: '00000000-0000-4000-8000-0000000000b5', versionNumber: 5, status: 'draft' });

describe('MemoryRuleVersionRepository.listActiveVersions effective window', () => {
  const repo = new MemoryRuleVersionRepository([beforeEffective, withinWindow, supersededAfter, missingFrom, draftInWindow]);

  it('returns only the version whose window contains the inspection date', async () => {
    const active = await repo.listActiveVersions('2024-06-15');
    expect(active.map((row) => row.id)).toEqual([withinWindow.id]);
  });

  it('excludes a version before its effective date', async () => {
    const active = await repo.listActiveVersions('2024-06-15');
    expect(active.find((row) => row.id === beforeEffective.id)).toBeUndefined();
    const later = await repo.listActiveVersions('2025-02-01');
    expect(later.map((row) => row.id)).toEqual([beforeEffective.id]);
  });

  it('excludes a version after it was superseded by its end date', async () => {
    const active = await repo.listActiveVersions('2024-07-01');
    expect(active.find((row) => row.id === supersededAfter.id)).toBeUndefined();
  });

  it('excludes a version with a missing effective-from date', async () => {
    const active = await repo.listActiveVersions('2024-06-15');
    expect(active.find((row) => row.id === missingFrom.id)).toBeUndefined();
  });

  it('returns nothing when the inspection date is missing', async () => {
    expect(await repo.listActiveVersions(undefined)).toEqual([]);
  });

  it('keeps the existing activation rule: non-active status is never returned', async () => {
    const active = await repo.listActiveVersions('2024-06-15');
    expect(active.find((row) => row.id === draftInWindow.id)).toBeUndefined();
  });
});

describe('PostgresRuleVersionRepository.listActiveVersions effective window', () => {
  // The database applies status = 'active' in SQL; this fake returns the rows that query would return.
  function fakeDb(rows: unknown[]) {
    const chain = {
      select: () => chain,
      from: () => chain,
      innerJoin: () => chain,
      where: () => Promise.resolve(rows),
    };
    return chain as unknown as ConstructorParameters<typeof PostgresRuleVersionRepository>[0];
  }

  function row(overrides: Record<string, unknown>) {
    return {
      id: '00000000-0000-4000-8000-0000000000c1',
      ruleId: RULE_ID,
      ruleCode: 'R01',
      versionNumber: 1,
      sourceId: SOURCE_ID,
      clauseReference: 'Rule 6(1)',
      requirementText: 'Test requirement',
      applicability: {},
      conditions: {},
      exceptions: {},
      validationType: 'FIELD_REQUIRED',
      validationConfig: {},
      severity: 'high',
      effectiveFrom: '2024-01-01',
      effectiveTo: '2024-12-31',
      status: 'active',
      ...overrides,
    };
  }

  const rows = [
    row({ id: '00000000-0000-4000-8000-0000000000d1', effectiveFrom: '2025-01-01', effectiveTo: null }),
    row({ id: '00000000-0000-4000-8000-0000000000d2' }),
    row({ id: '00000000-0000-4000-8000-0000000000d3', effectiveFrom: '2023-01-01', effectiveTo: '2023-12-31' }),
    row({ id: '00000000-0000-4000-8000-0000000000d4', effectiveFrom: null }),
    row({ id: '00000000-0000-4000-8000-0000000000d5', effectiveFrom: new Date('2024-01-01T00:00:00Z'), effectiveTo: new Date('2024-12-31T00:00:00Z') }),
  ];

  const repo = new PostgresRuleVersionRepository(fakeDb(rows));

  it('keeps only versions whose window contains the inspection date (date objects are normalised)', async () => {
    const active = await repo.listActiveVersions('2024-06-15');
    expect(active.map((r) => r.id)).toEqual(['00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-0000000000d5']);
  });

  it('excludes before-effective, after-superseded and missing-date versions', async () => {
    const active = await repo.listActiveVersions('2024-07-01').then((r) => r.map((x) => x.id));
    expect(active).not.toContain('00000000-0000-4000-8000-0000000000d1');
    expect(active).not.toContain('00000000-0000-4000-8000-0000000000d3');
    expect(active).not.toContain('00000000-0000-4000-8000-0000000000d4');
    expect(active).toContain('00000000-0000-4000-8000-0000000000d2');
  });

  it('returns nothing when the inspection date is missing', async () => {
    expect(await repo.listActiveVersions(undefined)).toEqual([]);
  });
});
