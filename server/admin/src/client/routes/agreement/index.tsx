import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Input,
  Message,
  Spin,
  Switch,
  useTranslation,
} from 'tushan';
import { MarkdownEditor } from '../../components/MarkdownEditor';
import { callAction } from '../../request';

interface AgreementLocaleContent {
  title: string;
  content: string;
}

interface AgreementConfig {
  enabled: boolean;
  version: number;
  minReadSeconds: number;
  locales: Record<string, AgreementLocaleContent>;
}

/**
 * 用户协议配置
 */
export const AgreementConfigPage: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const [config, setConfig] = useState<AgreementConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [minReadSeconds, setMinReadSeconds] = useState(15);
  const [locales, setLocales] = useState<
    Record<string, AgreementLocaleContent>
  >({});
  const [newLanguage, setNewLanguage] = useState('zh-CN');

  const load = async () => {
    setLoading(true);
    try {
      const next = await callAction('plugin:com.msgbyte.agreement.get', {});
      setConfig(next);
      // 首次配置(version 为 0)默认启用，避免保存内容后仍不生效
      setEnabled(Number(next?.version) > 0 ? Boolean(next?.enabled) : true);
      setMinReadSeconds(Number(next?.minReadSeconds) || 15);
      setLocales(next?.locales ?? {});
    } catch (err) {
      Message.error(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const updateLocale = (
    code: string,
    key: keyof AgreementLocaleContent,
    value: string
  ) => {
    setLocales((previous) => ({
      ...previous,
      [code]: {
        title: previous[code]?.title ?? code,
        content: previous[code]?.content ?? '',
        [key]: value,
      },
    }));
  };

  const addLanguage = () => {
    const code = newLanguage.trim();
    if (!code || locales[code]) {
      return;
    }

    setLocales((previous) => ({
      ...previous,
      [code]: { title: code, content: '' },
    }));
    setNewLanguage('');
  };

  const removeLanguage = (code: string) => {
    setLocales((previous) => {
      const next = { ...previous };
      delete next[code];
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      const next = await callAction('plugin:com.msgbyte.agreement.set', {
        enabled,
        minReadSeconds: Number(minReadSeconds) || 0,
        locales,
      });
      setConfig(next);
      Message.success(t('custom.agreement.saved'));
    } catch (err) {
      Message.error(String(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spin />;
  }

  return (
    <Card>
      <h2 style={{ marginTop: 0 }}>
        {t('custom.agreement.title')} (v{config?.version ?? 0})
      </h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span>{t('custom.agreement.enabled')}</span>
        <Switch checked={enabled} onChange={setEnabled} />
      </div>

      <div style={{ marginTop: 12 }}>
        <div>{t('custom.agreement.minReadSeconds')}</div>
        <Input
          type="number"
          value={String(minReadSeconds)}
          onChange={(value) => setMinReadSeconds(Number(value) || 0)}
        />
      </div>

      <p style={{ opacity: 0.7, fontSize: 12 }}>
        {t('custom.agreement.versionTip')}
      </p>

      {Object.entries(locales).map(([code, item]) => (
        <div
          key={code}
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTop: '1px solid rgba(255,255,255,0.15)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <strong>{code}</strong>
            <Button status="danger" onClick={() => removeLanguage(code)}>
              {t('custom.agreement.removeLanguage')}
            </Button>
          </div>
          <div style={{ marginTop: 8 }}>
            <div>{t('custom.agreement.titleLabel')}</div>
            <Input
              value={item.title}
              onChange={(value) => updateLocale(code, 'title', value)}
            />
          </div>
          <div style={{ marginTop: 8 }}>
            <MarkdownEditor
              value={item.content}
              onChange={(value) => updateLocale(code, 'content', value)}
            />
          </div>
        </div>
      ))}

      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <Input
          value={newLanguage}
          placeholder="zh-CN / en-US"
          onChange={setNewLanguage}
        />
        <Button onClick={addLanguage}>
          {t('custom.agreement.addLanguage')}
        </Button>
      </div>

      <div style={{ marginTop: 16 }}>
        <Button type="primary" loading={saving} onClick={() => void save()}>
          {t('tushan.common.submit')}
        </Button>
      </div>
    </Card>
  );
});
AgreementConfigPage.displayName = 'AgreementConfigPage';

export default AgreementConfigPage;
