import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Input,
  Message,
  Popconfirm,
  Spin,
  useTranslation,
} from 'tushan';
import { MarkdownEditor } from '../../components/MarkdownEditor';
import { callAction } from '../../request';

interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
}

/**
 * 公告栏管理
 */
export const AnnouncePage: React.FC = React.memo(() => {
  const { t } = useTranslation();
  const [list, setList] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const result = await callAction('plugin:com.msgbyte.announce.list', {});
      setList(Array.isArray(result?.list) ? result.list : []);
    } catch (err) {
      Message.error(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const reset = () => {
    setEditingId('');
    setTitle('');
    setContent('');
  };

  const save = async () => {
    if (!title.trim() || !content.trim()) {
      Message.error(t('custom.announce.required'));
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
        Message.success(t('tushan.common.success'));
      } else {
        await callAction('plugin:com.msgbyte.announce.publish', {
          title,
          content,
        });
        Message.success(t('custom.announce.published'));
      }
      reset();
      await load();
    } catch (err) {
      Message.error(String(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await callAction('plugin:com.msgbyte.announce.remove', { id });
      Message.success(t('tushan.common.success'));
      await load();
    } catch (err) {
      Message.error(String(err));
    }
  };

  if (loading) {
    return <Spin />;
  }

  return (
    <Card>
      <h2 style={{ marginTop: 0 }}>
        {editingId ? t('custom.announce.edit') : t('custom.announce.publish')}
      </h2>

      <div>{t('custom.announce.titleLabel')}</div>
      <Input value={title} onChange={setTitle} />

      <div style={{ marginTop: 12 }}>
        <MarkdownEditor value={content} onChange={setContent} />
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <Button type="primary" loading={saving} onClick={() => void save()}>
          {editingId ? t('tushan.common.submit') : t('custom.announce.publish')}
        </Button>
        {editingId && (
          <Button onClick={reset}>{t('tushan.common.cancel')}</Button>
        )}
      </div>

      <h3 style={{ marginTop: 24 }}>{t('custom.announce.history')}</h3>
      {list.length === 0 ? (
        <div style={{ opacity: 0.7 }}>{t('custom.announce.empty')}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {list.map((item) => (
            <div
              key={item._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: 12,
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{item.title}</div>
                <div style={{ opacity: 0.7, fontSize: 12 }}>
                  {new Date(item.createdAt).toLocaleString()}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  onClick={() => {
                    setEditingId(item._id);
                    setTitle(item.title);
                    setContent(item.content);
                  }}
                >
                  {t('custom.announce.editButton')}
                </Button>
                <Popconfirm
                  title={t('custom.announce.confirmRemove')}
                  onOk={() => void remove(item._id)}
                >
                  <Button status="danger">{t('custom.announce.delete')}</Button>
                </Popconfirm>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
});
AnnouncePage.displayName = 'AnnouncePage';

export default AnnouncePage;
