import { mergeGroupConfig } from '../groupConfig';

describe('mergeGroupConfig', () => {
  test('keeps dotted plugin key as a flat key', () => {
    const merged = mergeGroupConfig(
      { groupBackgroundImage: 'a.png' },
      'plugin:com.msgbyte.rolecolor/colors',
      { role1: '#ff0000' }
    );

    expect(merged).toEqual({
      groupBackgroundImage: 'a.png',
      'plugin:com.msgbyte.rolecolor/colors': { role1: '#ff0000' },
    });
    // 不应产生嵌套结构
    expect((merged as Record<string, unknown>)['plugin:com']).toBeUndefined();
  });

  test('overwrites existing key without dropping others', () => {
    const merged = mergeGroupConfig(
      {
        hideGroupMemberDiscriminator: true,
        'plugin:com.msgbyte.rolecolor/colors': { old: '#000000' },
      },
      'plugin:com.msgbyte.rolecolor/colors',
      { next: '#ffffff' }
    );

    expect(merged).toEqual({
      hideGroupMemberDiscriminator: true,
      'plugin:com.msgbyte.rolecolor/colors': { next: '#ffffff' },
    });
  });

  test('tolerates invalid current config', () => {
    expect(mergeGroupConfig(undefined, 'a', 1)).toEqual({ a: 1 });
    expect(mergeGroupConfig(null, 'a', 1)).toEqual({ a: 1 });
    expect(mergeGroupConfig('bad', 'a', 1)).toEqual({ a: 1 });
    expect(mergeGroupConfig([], 'a', 1)).toEqual({ a: 1 });
  });
});
