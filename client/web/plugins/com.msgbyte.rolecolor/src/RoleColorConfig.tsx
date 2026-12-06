import { useGroupInfo, showToasts } from '@capital/common';
import { Button } from '@capital/component';
import React, { useEffect, useMemo, useState } from 'react';
import {
  isValidRoleColor,
  readRoleColorMap,
  sanitizeRoleColorMap,
} from './color';
import type { RoleColorMap } from './color';
import { Translate } from './translate';
import './style.less';

interface RoleColorConfigProps {
  groupId: string;
  value: unknown;
  onChange: (val: unknown) => void;
  loading: boolean;
}

/**
 * 群组配置中的身份组颜色编辑器
 */
export const RoleColorConfig: React.FC<RoleColorConfigProps> = React.memo(
  (props) => {
    const { groupId, loading } = props;
    const groupInfo = useGroupInfo(groupId);
    const roles = useMemo(() => groupInfo?.roles ?? [], [groupInfo]);

    const [draft, setDraft] = useState<RoleColorMap>(() =>
      readRoleColorMap({
        config: { 'plugin:com.msgbyte.rolecolor/colors': props.value },
      })
    );

    useEffect(() => {
      setDraft(
        readRoleColorMap({
          config: { 'plugin:com.msgbyte.rolecolor/colors': props.value },
        })
      );
    }, [props.value]);

    const handleChange = (roleId: string, color: string) => {
      setDraft((previous) => {
        const next = { ...previous };
        if (isValidRoleColor(color)) {
          next[roleId] = color;
        } else {
          delete next[roleId];
        }
        return next;
      });
    };

    const handleSave = () => {
      props.onChange(sanitizeRoleColorMap(roles, draft));
      showToasts(Translate.saved, 'success');
    };

    if (roles.length === 0) {
      return <div className="rolecolor-empty">{Translate.empty}</div>;
    }

    return (
      <div className="rolecolor-config">
        {roles.map((role) => {
          const color = draft[role._id] ?? '';
          return (
            <div className="rolecolor-row" key={role._id}>
              <span className="rolecolor-name">{role.name}</span>
              <input
                type="color"
                value={color || '#808080'}
                onChange={(event) => handleChange(role._id, event.target.value)}
              />
              <input
                type="text"
                className="rolecolor-text"
                value={color}
                placeholder="#RRGGBB"
                onChange={(event) => {
                  const value = event.target.value.trim();
                  if (value === '') {
                    handleChange(role._id, '');
                  } else {
                    handleChange(role._id, value);
                  }
                }}
              />
              <button
                type="button"
                className="rolecolor-clear"
                onClick={() => handleChange(role._id, '')}
              >
                {Translate.clear}
              </button>
            </div>
          );
        })}

        <div className="rolecolor-actions">
          <Button type="primary" loading={loading} onClick={handleSave}>
            {Translate.save}
          </Button>
        </div>
      </div>
    );
  }
);
RoleColorConfig.displayName = 'RoleColorConfig';

export default RoleColorConfig;
