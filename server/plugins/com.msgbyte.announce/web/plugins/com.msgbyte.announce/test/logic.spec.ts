import {
  formatAnnouncementDate,
  mergeAnnouncements,
  pickSelectedAnnouncement,
  sortAnnouncements,
} from '../src/logic';
import type { Announcement } from '../src/logic';

function build(id: string, createdAt: string, title = id): Announcement {
  return {
    _id: id,
    title,
    content: `content-${id}`,
    createdAt,
  };
}

describe('announce web logic', () => {
  test('sortAnnouncements is descending by createdAt', () => {
    const list = [
      build('a', '2024-01-01T00:00:00.000Z'),
      build('b', '2024-01-03T00:00:00.000Z'),
      build('c', '2024-01-02T00:00:00.000Z'),
    ];

    expect(sortAnnouncements(list).map((item) => item._id)).toEqual([
      'b',
      'c',
      'a',
    ]);
  });

  test('mergeAnnouncements deduplicates and limits', () => {
    const merged = mergeAnnouncements(
      [build('a', '2024-01-01T00:00:00.000Z')],
      [
        build('a', '2024-01-02T00:00:00.000Z', 'new-a'),
        build('b', '2024-01-03T00:00:00.000Z'),
        build('c', '2024-01-04T00:00:00.000Z'),
      ],
      2
    );

    expect(merged.map((item) => item._id)).toEqual(['c', 'b']);
    expect(merged[0].title).toBe('c');
  });

  test('pickSelectedAnnouncement falls back to first item', () => {
    const list = [
      build('a', '2024-01-02T00:00:00.000Z'),
      build('b', '2024-01-01T00:00:00.000Z'),
    ];

    expect(pickSelectedAnnouncement(list, 'b')?._id).toBe('b');
    expect(pickSelectedAnnouncement(list, 'missing')?._id).toBe('a');
    expect(pickSelectedAnnouncement([], 'x')).toBeUndefined();
  });

  test('formatAnnouncementDate returns empty for invalid date', () => {
    expect(formatAnnouncementDate('not-a-date')).toBe('');
    expect(formatAnnouncementDate('2024-01-02T03:04:05.000Z')).toMatch(
      /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/
    );
  });
});
