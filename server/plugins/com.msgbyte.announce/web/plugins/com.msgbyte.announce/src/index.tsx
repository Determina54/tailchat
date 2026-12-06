import {
  Loadable,
  regCustomPanel,
  regSocketEventListener,
  showNotification,
} from '@capital/common';
import React from 'react';
import { fetchAnnouncements } from './api';
import { openAnnouncementPanel } from './panelManager';
import { announcementStore } from './store';
import { Translate } from './translate';

const PLUGIN_ID = 'com.msgbyte.announce';

console.log(`Plugin ${PLUGIN_ID} is loaded`);

const AnnounceNavbarEntry = Loadable(() => import('./navbar'), {
  componentName: `${PLUGIN_ID}:AnnounceNavbarEntry`,
});

regCustomPanel({
  position: 'navbar-more',
  icon: 'mdi:bullhorn',
  name: `${PLUGIN_ID}/entry`,
  label: Translate.announcement,
  render: AnnounceNavbarEntry,
  useIsShow: () => true,
});

interface PublishedPayload {
  id: string;
  title: string;
  createdAt?: string;
}

/**
 * 拉取最新公告并合并进本地状态
 */
async function refreshAnnouncements(): Promise<void> {
  try {
    const list = await fetchAnnouncements();
    announcementStore.setAnnouncements(list);
  } catch (err) {
    console.warn('[announce] refresh failed', err);
  }
}

regSocketEventListener({
  eventName: `plugin:${PLUGIN_ID}.published`,
  eventFn: (data: PublishedPayload) => {
    if (!data || !data.title) {
      return;
    }

    void refreshAnnouncements();

    const close = showNotification(
      <div>
        <div style={{ fontWeight: 600 }}>
          {Translate.newAnnouncement}: {data.title}
        </div>
        <button
          type="button"
          style={{ marginTop: 8 }}
          onClick={() => {
            openAnnouncementPanel();
            void refreshAnnouncements();
            close();
          }}
        >
          {Translate.view}
        </button>
      </div>,
      0
    );
  },
});

regSocketEventListener({
  eventName: `plugin:${PLUGIN_ID}.updated`,
  eventFn: () => {
    void refreshAnnouncements();
  },
});

regSocketEventListener({
  eventName: `plugin:${PLUGIN_ID}.removed`,
  eventFn: (data: { id: string }) => {
    if (data?.id) {
      announcementStore.removeAnnouncement(String(data.id));
    }
  },
});
