import React, { useCallback, useEffect, useMemo } from 'react';
import { Markdown } from '@capital/component';
import { showToasts } from '@capital/common';
import { fetchAnnouncements } from './api';
import { formatAnnouncementDate, pickSelectedAnnouncement } from './logic';
import { announcementStore, useAnnouncementStore } from './store';
import { Translate } from './translate';
import './style.less';

interface AnnouncementPanelProps {
  onClose: () => void;
  onUnmount?: () => void;
}

/**
 * 公告浮动面板
 *
 * 左侧为历史公告列表，右侧为 Markdown 正文。
 */
export const AnnouncementPanel: React.FC<AnnouncementPanelProps> = React.memo(
  (props) => {
    const announcements = useAnnouncementStore((state) => state.announcements);
    const selectedId = useAnnouncementStore((state) => state.selectedId);
    const loading = useAnnouncementStore((state) => state.loading);
    const error = useAnnouncementStore((state) => state.error);

    const load = useCallback(async () => {
      announcementStore.setLoading(true);
      announcementStore.setError('');
      try {
        const list = await fetchAnnouncements();
        announcementStore.setAnnouncements(list);
      } catch (err) {
        console.error('[announce] load failed', err);
        announcementStore.setError(Translate.loadFailed);
        showToasts(Translate.loadFailed, 'error');
      } finally {
        announcementStore.setLoading(false);
      }
    }, []);

    useEffect(() => {
      void load();
    }, [load]);

    useEffect(() => {
      return () => {
        props.onUnmount?.();
      };
      // 仅在卸载时回调
    }, []);

    const selected = useMemo(
      () => pickSelectedAnnouncement(announcements, selectedId),
      [announcements, selectedId]
    );

    return (
      <div className="announce-panel" role="dialog" aria-modal="false">
        <div className="announce-panel__header">
          <div className="announce-panel__title">{Translate.title}</div>
          <div className="announce-panel__actions">
            <button type="button" onClick={() => void load()}>
              {Translate.refresh}
            </button>
            <button type="button" onClick={props.onClose}>
              {Translate.close}
            </button>
          </div>
        </div>

        <div className="announce-panel__body">
          <aside className="announce-panel__sidebar">
            {announcements.map((item) => (
              <button
                type="button"
                key={item._id}
                className={
                  item._id === (selected?._id ?? '')
                    ? 'announce-panel__history-item is-active'
                    : 'announce-panel__history-item'
                }
                onClick={() => announcementStore.select(item._id)}
              >
                <div className="announce-panel__history-title">
                  {item.title}
                </div>
                <div className="announce-panel__history-date">
                  {formatAnnouncementDate(item.createdAt)}
                </div>
              </button>
            ))}

            {!loading && announcements.length === 0 && (
              <div className="announce-panel__empty">{Translate.empty}</div>
            )}
          </aside>

          <section className="announce-panel__content">
            {loading && !selected ? (
              <div className="announce-panel__empty">...</div>
            ) : error ? (
              <div className="announce-panel__empty">{error}</div>
            ) : selected ? (
              <>
                <h2 className="announce-panel__content-title">
                  {selected.title}
                </h2>
                <div className="announce-panel__content-date">
                  {formatAnnouncementDate(selected.createdAt)}
                </div>
                <Markdown raw={selected.content} />
              </>
            ) : (
              <div className="announce-panel__empty">{Translate.empty}</div>
            )}
          </section>
        </div>
      </div>
    );
  }
);
AnnouncementPanel.displayName = 'AnnouncementPanel';

export default AnnouncementPanel;
