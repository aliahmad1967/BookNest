import { describe, expect, it } from 'vitest';

import { buildStatusUpdate, initialEntryState } from '@/lib/library/transitions';

const now = new Date('2026-06-15T12:00:00.000Z');

describe('initialEntryState', () => {
  it('starts a want-to-read entry with no dates', () => {
    expect(initialEntryState('wantToRead', 300, now)).toEqual({
      currentPage: 0,
      startedAt: null,
      finishedAt: null,
    });
  });

  it('starts a reading entry today', () => {
    expect(initialEntryState('reading', 300, now)).toEqual({
      currentPage: 0,
      startedAt: now,
      finishedAt: null,
    });
  });

  it('marks a completed entry at the last page', () => {
    expect(initialEntryState('completed', 300, now)).toEqual({
      currentPage: 300,
      startedAt: now,
      finishedAt: now,
    });
  });

  it('tolerates an unknown page count', () => {
    expect(initialEntryState('completed', null, now)).toEqual({
      currentPage: 0,
      startedAt: now,
      finishedAt: now,
    });
  });
});

describe('buildStatusUpdate', () => {
  const reading = {
    currentPage: 214,
    pageCount: 680,
    startedAt: new Date('2026-05-01T12:00:00.000Z'),
    finishedAt: null,
  };

  it('completes a book at its last page without losing the start date', () => {
    expect(buildStatusUpdate(reading, 'completed', now)).toEqual({
      status: 'completed',
      currentPage: 680,
      startedAt: reading.startedAt,
      finishedAt: now,
    });
  });

  it('returns a completed book to reading and clears the finish date', () => {
    const completed = { ...reading, currentPage: 680, finishedAt: now };

    expect(buildStatusUpdate(completed, 'reading', now)).toEqual({
      status: 'reading',
      currentPage: 680,
      startedAt: reading.startedAt,
      finishedAt: null,
    });
  });

  it('moves a reading book back to the wishlist without dates', () => {
    expect(buildStatusUpdate(reading, 'wantToRead', now)).toEqual({
      status: 'wantToRead',
      currentPage: 214,
      startedAt: null,
      finishedAt: null,
    });
  });

  it('keeps page progress when a book is set aside', () => {
    expect(buildStatusUpdate(reading, 'abandoned', now)).toEqual({
      status: 'abandoned',
      currentPage: 214,
      startedAt: reading.startedAt,
      finishedAt: null,
    });
  });
});
