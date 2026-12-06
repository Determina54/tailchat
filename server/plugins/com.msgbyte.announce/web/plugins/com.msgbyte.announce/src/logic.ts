/**
 * 公告前端纯逻辑
 */

export interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export function sortAnnouncements(list: Announcement[]): Announcement[] {
  return [...list].sort((left, right) => {
    return (
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    );
  });
}

/**
 * 合并公告列表：去重、按时间倒序、限制上限
 */
export function mergeAnnouncements(
  current: Announcement[],
  incoming: Announcement[],
  limit = 100
): Announcement[] {
  const map = new Map<string, Announcement>();
  for (const item of [...incoming, ...current]) {
    if (item && item._id) {
      map.set(item._id, item);
    }
  }

  return sortAnnouncements(Array.from(map.values())).slice(0, limit);
}

export function formatAnnouncementDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (num: number) => String(num).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function pickSelectedAnnouncement(
  announcements: Announcement[],
  selectedId: string
): Announcement | undefined {
  return (
    announcements.find((item) => item._id === selectedId) ?? announcements[0]
  );
}
