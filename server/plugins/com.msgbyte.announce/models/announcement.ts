import { db } from 'tailchat-server-sdk';

const { getModelForClass, prop, modelOptions, TimeStamps } = db;

/**
 * 公告
 *
 * 与系统公告(客户端配置)完全独立。
 */
@modelOptions({
  options: {
    customName: 'p_announcement',
  },
})
export class Announcement extends TimeStamps implements db.Base {
  _id: db.Types.ObjectId;
  id: string;

  @prop()
  title: string;

  @prop()
  content: string;

  @prop()
  createdBy?: string;
}

export type AnnouncementDocument = db.DocumentType<Announcement>;

const model = getModelForClass(Announcement);

export type AnnouncementModel = typeof model;

export default model;
