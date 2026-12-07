import {
  NoPermissionError,
  SYSTEM_USERID,
  TcContext,
  TcDbService,
  TcService,
} from 'tailchat-server-sdk';
import type {
  AgreementConfigDocument,
  AgreementConfigModel,
} from '../models/agreement';
import { AGREEMENT_CONFIG_KEY } from '../models/agreement';
import acceptanceModel from '../models/acceptance';
import {
  normalizeLocales,
  normalizeMinReadSeconds,
  shouldBumpVersion,
} from './agreementLogic';
import type { AgreementLocales } from './agreementLogic';

interface AgreementConfigDto {
  enabled: boolean;
  version: number;
  minReadSeconds: number;
  locales: AgreementLocales;
}

/**
 * 用户协议
 *
 * 提供登录前协议内容读取、登录后接受记录与版本校验。
 */
interface AgreementService
  extends TcService,
    TcDbService<AgreementConfigDocument, AgreementConfigModel> {}
class AgreementService extends TcService {
  get serviceName(): string {
    return 'plugin:com.msgbyte.agreement';
  }

  onInit(): void {
    this.registerLocalDb(require('../models/agreement').default);
    // get 需要在登录前匿名读取。
    // 注意: 不能使用 optionalAuth，网关在请求携带了(可能过期的) token 时
    // 仍会校验 token 并返回 401；改为白名单路径后无论是否带 token 都放行。
    this.registerAction('get', this.get);
    this.registerAuthWhitelist(['/get']);
    this.registerAction('set', this.set, {
      params: {
        enabled: { type: 'boolean', optional: true },
        minReadSeconds: { type: 'number', optional: true },
        locales: { type: 'object', optional: true },
      },
    });
    this.registerAction('accept', this.accept, {
      params: {
        version: 'number',
        locale: { type: 'string', optional: true },
      },
    });
    this.registerAction('status', this.status);
  }

  /**
   * 读取当前协议配置
   */
  async get(): Promise<AgreementConfigDto> {
    const config = await this.adapter.model.findOne({
      key: AGREEMENT_CONFIG_KEY,
    });

    if (!config) {
      return {
        enabled: false,
        version: 0,
        minReadSeconds: 15,
        locales: {},
      };
    }

    return {
      enabled: config.enabled === true,
      version: Number(config.version) || 0,
      minReadSeconds: normalizeMinReadSeconds(config.minReadSeconds),
      locales: normalizeLocales(config.locales),
    };
  }

  /**
   * 更新协议配置（仅管理后台）
   */
  async set(
    ctx: TcContext<{
      enabled?: boolean;
      minReadSeconds?: number;
      locales?: Record<string, unknown>;
    }>
  ): Promise<AgreementConfigDto> {
    if (ctx.meta.userId !== SYSTEM_USERID) {
      throw new NoPermissionError(ctx.meta.t('没有操作权限'));
    }

    const current = await this.adapter.model.findOne({
      key: AGREEMENT_CONFIG_KEY,
    });
    const nextLocales = normalizeLocales(
      ctx.params.locales ?? current?.locales
    );
    const nextMinReadSeconds = normalizeMinReadSeconds(
      ctx.params.minReadSeconds ?? current?.minReadSeconds
    );
    const nextEnabled =
      typeof ctx.params.enabled === 'boolean'
        ? ctx.params.enabled
        : current?.enabled === true;
    const bump = shouldBumpVersion(current?.locales, nextLocales);
    const nextVersion = (Number(current?.version) || 0) + (bump ? 1 : 0);

    const updated = await this.adapter.model.findOneAndUpdate(
      { key: AGREEMENT_CONFIG_KEY },
      {
        $set: {
          enabled: nextEnabled,
          version: nextVersion,
          minReadSeconds: nextMinReadSeconds,
          locales: nextLocales,
        },
      },
      { upsert: true, new: true }
    );

    return {
      enabled: updated?.enabled === true,
      version: Number(updated?.version) || 0,
      minReadSeconds: normalizeMinReadSeconds(updated?.minReadSeconds),
      locales: normalizeLocales(updated?.locales),
    };
  }

  /**
   * 记录当前用户已接受协议
   */
  async accept(
    ctx: TcContext<{ version: number; locale?: string }>
  ): Promise<{ accepted: boolean; version: number }> {
    const current = await this.get();

    if (!current.enabled) {
      return { accepted: false, version: current.version };
    }

    if (Number(ctx.params.version) !== current.version) {
      return { accepted: false, version: current.version };
    }

    const userId = ctx.meta.userId;
    if (!userId) {
      throw new NoPermissionError(ctx.meta.t('没有操作权限'));
    }

    await acceptanceModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          version: current.version,
          locale: String(ctx.params.locale ?? ''),
          acceptedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    return { accepted: true, version: current.version };
  }

  /**
   * 查询当前用户接受的协议版本
   */
  async status(
    ctx: TcContext
  ): Promise<{ enabled: boolean; version: number; acceptedVersion: number }> {
    const current = await this.get();
    const userId = ctx.meta.userId;

    if (!current.enabled || !userId) {
      return {
        enabled: current.enabled,
        version: current.version,
        acceptedVersion: 0,
      };
    }

    const acceptance = await acceptanceModel.findOne({ userId });

    return {
      enabled: current.enabled,
      version: current.version,
      acceptedVersion: Number(acceptance?.version) || 0,
    };
  }
}

export default AgreementService;
