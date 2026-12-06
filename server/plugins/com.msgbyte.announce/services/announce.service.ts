import {
  NoPermissionError,
  SYSTEM_USERID,
  TcContext,
  TcDbService,
  TcService,
} from 'tailchat-server-sdk';
import type {
  AnnouncementDocument,
  AnnouncementModel,
} from '../models/announcement';
import {
  MAX_LIST_SIZE,
  normalizeAnnouncementInput,
  validateAnnouncementInput,
} from './announceLogic';

/**
 * 公告板
 *
 * 与系统公告(客户端配置)并行、互不干涉。
 */
interface AnnounceService
  extends TcService,
    TcDbService<AnnouncementDocument, AnnouncementModel> {}
class AnnounceService extends TcService {
  get serviceName(): string {
    return 'plugin:com.msgbyte.announce';
  }

  onInit(): void {
    this.registerLocalDb(require('../models/announcement').default);

    this.registerAction('list', this.list);
    this.registerAction('publish', this.publish, {
      params: {
        title: 'string',
        content: 'string',
      },
    });
    this.registerAction('update', this.update, {
      params: {
        id: 'string',
        title: 'string',
        content: 'string',
      },
    });
    this.registerAction('remove', this.remove, {
      params: {
        id: 'string',
      },
    });
  }

  private assertAdmin(ctx: TcContext): void {
    if (ctx.meta.userId !== SYSTEM_USERID) {
      throw new NoPermissionError(ctx.meta.t('没有操作权限'));
    }
  }

  /**
   * 获取公告列表（按时间倒序）
   */
  async list() {
    const docs = await this.adapter.model
      .find({})
      .sort({ createdAt: -1 })
      .limit(MAX_LIST_SIZE)
      .exec();

    return { list: docs.map((doc) => this.toDto(doc)) };
  }

  private toDto(doc: {
    _id: unknown;
    title: string;
    content: string;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    return {
      _id: String(doc._id),
      title: doc.title,
      content: doc.content,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }

  /**
   * 发布公告并广播
   */
  async publish(ctx: TcContext<{ title: string; content: string }>) {
    this.assertAdmin(ctx);

    const input = normalizeAnnouncementInput(ctx.params);
    const error = validateAnnouncementInput(input);
    if (error) {
      throw new Error(error);
    }

    const doc = await this.adapter.model.create({
      title: input.title,
      content: input.content,
      createdBy: ctx.meta.userId,
    });
    const json = this.toDto(doc);

    await this.broadcastNotify(ctx, 'published', {
      id: String(doc._id),
      title: doc.title,
      createdAt: doc.createdAt,
    });

    return json;
  }

  /**
   * 更新公告
   */
  async update(ctx: TcContext<{ id: string; title: string; content: string }>) {
    this.assertAdmin(ctx);

    const input = normalizeAnnouncementInput(ctx.params);
    const error = validateAnnouncementInput(input);
    if (error) {
      throw new Error(error);
    }

    const doc = await this.adapter.model.findByIdAndUpdate(
      ctx.params.id,
      {
        $set: {
          title: input.title,
          content: input.content,
        },
      },
      { new: true }
    );

    if (!doc) {
      throw new Error('公告不存在');
    }

    await this.broadcastNotify(ctx, 'updated', {
      id: String(doc._id),
      title: doc.title,
    });

    return this.toDto(doc);
  }

  /**
   * 删除公告
   */
  async remove(ctx: TcContext<{ id: string }>) {
    this.assertAdmin(ctx);

    const doc = await this.adapter.model.findByIdAndDelete(ctx.params.id);
    if (!doc) {
      throw new Error('公告不存在');
    }

    await this.broadcastNotify(ctx, 'removed', {
      id: String(ctx.params.id),
    });

    return { id: String(ctx.params.id) };
  }
}

export default AnnounceService;
