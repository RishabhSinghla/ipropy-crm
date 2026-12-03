import { describe, expect, it } from 'vitest';
import { mergeTargetFor } from '../src/core/entity/contactMerge.js';

const of = (...modules: string[]) => modules.map((module) => ({ module }));

describe('where a group of duplicates is merged into', () => {
  it('a contact keeps the group', () => expect(mergeTargetFor(of('associates', 'leads'))).toBe('leads'));
  it('the one inventory keeps the group', () => expect(mergeTargetFor(of('associates', 'properties', 'associates'))).toBe('properties'));
  it('associates only stay associates', () => expect(mergeTargetFor(of('associates', 'associates'))).toBe('associates'));
  it('two inventories merge into one inventory', () => expect(mergeTargetFor(of('properties', 'properties', 'associates'))).toBe('properties'));
});
