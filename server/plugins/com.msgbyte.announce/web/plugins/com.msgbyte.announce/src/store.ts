import { useSyncExternalStore } from 'react';
import { mergeAnnouncements } from './logic';
import type { Announcement } from './logic';

interface AnnouncementState {
  announcements: Announcement[];
  selectedId: string;
  loading: boolean;
  error: string;
}

let state: AnnouncementState = {
  announcements: [],
  selectedId: '',
  loading: false,
  error: '',
};

const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setState(partial: Partial<AnnouncementState>): void {
  state = { ...state, ...partial };
  emit();
}

/**
 * 公告全局状态
 */
export function useAnnouncementStore<T>(
  selector: (state: AnnouncementState) => T
): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state)
  );
}

export const announcementStore = {
  getState: (): AnnouncementState => state,
  setLoading: (loading: boolean): void => setState({ loading }),
  setError: (error: string): void => setState({ error }),
  setAnnouncements: (list: Announcement[]): void =>
    setState({
      announcements: mergeAnnouncements([], list),
    }),
  mergeAnnouncement: (item: Announcement): void =>
    setState({
      announcements: mergeAnnouncements(state.announcements, [item]),
    }),
  removeAnnouncement: (id: string): void =>
    setState({
      announcements: state.announcements.filter((item) => item._id !== id),
      selectedId: state.selectedId === id ? '' : state.selectedId,
    }),
  select: (selectedId: string): void => setState({ selectedId }),
};
