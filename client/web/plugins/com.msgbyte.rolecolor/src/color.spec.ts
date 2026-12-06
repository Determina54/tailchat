import {
  ROLE_COLOR_CONFIG_KEY,
  isValidRoleColor,
  readRoleColorMap,
  resolveRoleColor,
  sanitizeRoleColorMap,
} from './color';
import type { RoleColorGroupInfo } from './color';

const groupInfo: RoleColorGroupInfo = {
  roles: [
    { _id: 'r1', name: 'first' },
    { _id: 'r2', name: 'second', color: '#00ff00' },
    { _id: 'r3', name: 'third', color: '#0000ff' },
  ],
  members: [
    { userId: 'u1', roles: ['r2', 'r3'] },
    { userId: 'u2', roles: ['r3'] },
    { userId: 'u3', roles: [] },
  ],
  config: {
    [ROLE_COLOR_CONFIG_KEY]: {
      r1: '#ff0000',
      r2: '#00ff00',
      r3: 'not-a-color',
    },
  },
};

describe('rolecolor', () => {
  test('isValidRoleColor only accepts hex', () => {
    expect(isValidRoleColor('#00ff00')).toBe(true);
    expect(isValidRoleColor('#FFF')).toBe(false);
    expect(isValidRoleColor('red')).toBe(false);
    expect(isValidRoleColor(undefined)).toBe(false);
  });

  test('readRoleColorMap filters invalid entries', () => {
    expect(readRoleColorMap(groupInfo)).toEqual({
      r1: '#ff0000',
      r2: '#00ff00',
    });
  });

  test('resolveRoleColor follows role order priority', () => {
    // u1 拥有 r2 与 r3，按 roles 顺序 r2 在前
    expect(resolveRoleColor(groupInfo, 'u1')).toBe('#00ff00');
    // u2 仅拥有 r3，但 r3 颜色非法
    expect(resolveRoleColor(groupInfo, 'u2')).toBeUndefined();
    // u3 没有任何角色
    expect(resolveRoleColor(groupInfo, 'u3')).toBeUndefined();
    // 不存在的成员
    expect(resolveRoleColor(groupInfo, 'missing')).toBeUndefined();
  });

  test('earlier role wins even when later member role order differs', () => {
    const info: RoleColorGroupInfo = {
      roles: [
        { _id: 'a', name: 'a' },
        { _id: 'b', name: 'b' },
      ],
      members: [{ userId: 'u', roles: ['b', 'a'] }],
      config: {
        [ROLE_COLOR_CONFIG_KEY]: { a: '#111111', b: '#222222' },
      },
    };

    expect(resolveRoleColor(info, 'u')).toBe('#111111');
  });

  test('sanitizeRoleColorMap drops removed roles', () => {
    expect(
      sanitizeRoleColorMap([{ _id: 'r1', name: 'first' }], {
        r1: '#ff0000',
        removed: '#00ff00',
      })
    ).toEqual({ r1: '#ff0000' });
  });
});
