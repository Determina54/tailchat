import { createPluginRequest } from '@capital/common';
import type { Announcement } from './logic';

const request = createPluginRequest('com.msgbyte.announce');

export function fetchAnnouncements(): Promise<Announcement[]> {
  return request.get('list').then((res) => {
    const list = res.data?.list;
    return Array.isArray(list) ? list : [];
  });
}
