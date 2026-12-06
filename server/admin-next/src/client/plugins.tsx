import React, { useEffect, useMemo, useState } from 'react';
import { Input, Popconfirm, Switch, Tag } from '@arco-design/web-react';
import { Editor } from '@bytemd/react';
import gfm from '@bytemd/plugin-gfm';
import 'bytemd/dist/index.css';
import { callAction } from './api';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  useToast,
} from './components';
import { useI18n } from './i18n';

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

const DEFAULT_NEW_LANGUAGE = 'zh-CN';

export function AgreementAdminPage() {
  const { t } = useI18n();
  const notify = useToast();
  const [config, setConfig] = useState<AgreementConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [minReadSeconds, setMinReadSeconds] = useState(15);
  const [locales, setLocales] = useState<
    Record<string, AgreementLocaleContent>
  >({});
  const [newLanguage, setNewLanguage] = useState(DEFAULT_NEW_LANGUAGE);
  const plugins = useMemo(() => [gfm()], []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const next = await callAction<AgreementConfig>(
        'plugin:com.msgbyte.agreement.get',
        {}
      );
      setConfig(next);
      // 首次配置(version 为 0)默认启用，避免保存内容后仍不生效
      setEnabled(Number(next?.version) > 0 ? Boolean(next?.enabled) : true);
      setMinReadSeconds(Number(next?.minReadSeconds) || 15);
      setLocales(next?.locales ?? {});
    } catch (err) {
      setError(String(err));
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
      const next = await callAction<AgreementConfig>(
        'plugin:com.msgbyte.agreement.set',
        {
          enabled,
          minReadSeconds: Number(minReadSeconds) || 0,
          locales,
        }
      );
      setConfig(next);
      notify(t('agreement.saved'));
    } catch (err) {
      notify(String(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState retry={load} message={error} />;

  return (
    <>
      <PageHeader
        title={t('route.agreement')}
        description={t('description.agreement')}
        actions={
          <Button icon="refresh" onClick={() => void load()}>
            {t('common.refresh')}
          </Button>
        }
      />
      <div className="settings-grid">
        <Card className="form-card">
          <div className="section-heading">
            <h2>{t('agreement.config')}</h2>
            <Tag color="blue">v{config?.version ?? 0}</Tag>
          </div>
          <label className="switch-row">
            <span>{t('agreement.enabled')}</span>
            <Switch checked={enabled} onChange={setEnabled} />
          </label>
          <label>
            <span>{t('agreement.minReadSeconds')}</span>
            <Input
              type="number"
              value={String(minReadSeconds)}
              onChange={(value) => setMinReadSeconds(Number(value) || 0)}
            />
          </label>
          <p className="notice">{t('agreement.versionTip')}</p>
        </Card>

        <Card className="form-card">
          <div className="section-heading">
            <h2>{t('agreement.locales')}</h2>
          </div>
          {Object.keys(locales).length === 0 && (
            <EmptyState message={t('agreement.emptyLocales')} />
          )}
          {Object.entries(locales).map(([code, item]) => (
            <div key={code} className="agreement-locale">
              <div className="section-heading">
                <h3>{code}</h3>
                <Popconfirm
                  title={t('agreement.removeLanguage')}
                  onOk={() => removeLanguage(code)}
                >
                  <Button variant="danger" icon="trash">
                    {t('common.delete')}
                  </Button>
                </Popconfirm>
              </div>
              <label>
                <span>{t('agreement.title')}</span>
                <Input
                  value={item.title}
                  onChange={(value) => updateLocale(code, 'title', value)}
                />
              </label>
              <div className="markdown-editor">
                <Editor
                  value={item.content}
                  plugins={plugins}
                  onChange={(value) => updateLocale(code, 'content', value)}
                />
              </div>
            </div>
          ))}
          <div className="inline-form">
            <Input
              value={newLanguage}
              placeholder="zh-CN / en-US"
              onChange={setNewLanguage}
            />
            <Button icon="plus" onClick={addLanguage}>
              {t('agreement.addLanguage')}
            </Button>
          </div>
          <div className="form-actions">
            <Button
              variant="primary"
              icon="check"
              disabled={saving}
              onClick={() => void save()}
            >
              {saving ? t('common.loading') : t('common.save')}
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}

interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
}

export function AnnounceAdminPage() {
  const { t } = useI18n();
  const notify = useToast();
  const [list, setList] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const plugins = useMemo(() => [gfm()], []);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await callAction<{ list: Announcement[] }>(
        'plugin:com.msgbyte.announce.list',
        {}
      );
      setList(Array.isArray(result?.list) ? result.list : []);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId('');
    setTitle('');
    setContent('');
  };

  const save = async () => {
    if (!title.trim() || !content.trim()) {
      notify(t('announce.required'), 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await callAction('plugin:com.msgbyte.announce.update', {
          id: editingId,
          title,
          content,
        });
        notify(t('common.success'));
      } else {
        await callAction('plugin:com.msgbyte.announce.publish', {
          title,
          content,
        });
        notify(t('announce.published'));
      }
      resetForm();
      await load();
    } catch (err) {
      notify(String(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const edit = (item: Announcement) => {
    setEditingId(item._id);
    setTitle(item.title);
    setContent(item.content);
  };

  const remove = async (id: string) => {
    try {
      await callAction('plugin:com.msgbyte.announce.remove', { id });
      notify(t('common.success'));
      await load();
    } catch (err) {
      notify(String(err), 'error');
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState retry={load} message={error} />;

  return (
    <>
      <PageHeader
        title={t('route.announce')}
        description={t('description.announce')}
        actions={
          <Button icon="refresh" onClick={() => void load()}>
            {t('common.refresh')}
          </Button>
        }
      />
      <div className="settings-grid">
        <Card className="form-card">
          <div className="section-heading">
            <h2>{editingId ? t('announce.edit') : t('announce.publish')}</h2>
            {editingId && (
              <Button onClick={resetForm}>{t('common.cancel')}</Button>
            )}
          </div>
          <label>
            <span>{t('announce.title')}</span>
            <Input value={title} onChange={setTitle} />
          </label>
          <div className="markdown-editor">
            <Editor value={content} plugins={plugins} onChange={setContent} />
          </div>
          <div className="form-actions">
            <Button
              variant="primary"
              icon="notify"
              disabled={saving}
              onClick={() => void save()}
            >
              {saving
                ? t('common.loading')
                : editingId
                ? t('common.save')
                : t('announce.publish')}
            </Button>
          </div>
        </Card>

        <Card className="form-card">
          <div className="section-heading">
            <h2>{t('announce.history')}</h2>
          </div>
          {list.length === 0 ? (
            <EmptyState message={t('common.empty')} />
          ) : (
            <div className="announce-admin-list">
              {list.map((item) => (
                <div key={item._id} className="announce-admin-item">
                  <div>
                    <div className="announce-admin-title">{item.title}</div>
                    <div className="announce-admin-date">
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="inline-form">
                    <Button icon="edit" onClick={() => edit(item)}>
                      {t('common.edit')}
                    </Button>
                    <Popconfirm
                      title={t('announce.confirmRemove')}
                      onOk={() => void remove(item._id)}
                    >
                      <Button variant="danger" icon="trash">
                        {t('common.delete')}
                      </Button>
                    </Popconfirm>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
