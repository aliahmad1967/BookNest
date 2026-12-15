import { describe, expect, it } from 'vitest';

import {
  countsAsFinished,
  DEFAULT_LIBRARY_STATUS,
  isLibraryStatus,
  LIBRARY_STATUSES,
  parseLibraryStatus,
} from '@/lib/library/status';

describe('library statuses', () => {
  it('defines exactly the four supported shelves', () => {
    expect(LIBRARY_STATUSES).toEqual(['wantToRead', 'reading', 'completed', 'abandoned']);
    expect(new Set(LIBRARY_STATUSES).size).toBe(LIBRARY_STATUSES.length);
  });

  it('recognises only known statuses', () => {
    expect(isLibraryStatus('reading')).toBe(true);
    expect(isLibraryStatus('completed')).toBe(true);
    expect(isLibraryStatus('paused')).toBe(false);
    expect(isLibraryStatus(null)).toBe(false);
    expect(isLibraryStatus(1)).toBe(false);
  });

  it('falls back to the default shelf for unknown values', () => {
    expect(DEFAULT_LIBRARY_STATUS).toBe('wantToRead');
    expect(parseLibraryStatus('abandoned')).toBe('abandoned');
    expect(parseLibraryStatus('nonsense')).toBe('wantToRead');
    expect(parseLibraryStatus(undefined, 'reading')).toBe('reading');
  });

  it('counts only completed books as finished', () => {
    expect(countsAsFinished('completed')).toBe(true);
    expect(countsAsFinished('reading')).toBe(false);
    expect(countsAsFinished('abandoned')).toBe(false);
    expect(countsAsFinished('wantToRead')).toBe(false);
  });
});
