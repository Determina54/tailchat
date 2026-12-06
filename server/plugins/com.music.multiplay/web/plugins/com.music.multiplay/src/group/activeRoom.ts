import { useSyncExternalStore } from 'react';

export interface ActiveMusicRoom {
  cacheId: string;
  groupId: string;
  panelId: string;
}

const emptyRoom: ActiveMusicRoom = {
  cacheId: '',
  groupId: '',
  panelId: '',
};

let state: ActiveMusicRoom = emptyRoom;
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

/**
 * 当前正在播放的音乐房间
 *
 * 用于在离开面板后继续播放，并在导航栏提供返回入口。
 */
export function useActiveMusicRoomStore<T>(
  selector: (state: ActiveMusicRoom) => T
): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state)
  );
}

export const activeMusicRoomStore = {
  getState: (): ActiveMusicRoom => state,
  setActive: (room: ActiveMusicRoom): void => {
    state = { ...room };
    emit();
  },
  clear: (): void => {
    state = { ...emptyRoom };
    emit();
  },
};
