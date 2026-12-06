/**
 * 公告相关的纯逻辑
 */

export const MAX_TITLE_LENGTH = 120;
export const MAX_CONTENT_LENGTH = 100 * 1024;
export const MAX_LIST_SIZE = 100;

export interface AnnouncementInput {
  title: string;
  content: string;
}

/**
 * 归一化公告输入
 */
export function normalizeAnnouncementInput(input: {
  title?: unknown;
  content?: unknown;
}): AnnouncementInput {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const content = typeof input.content === 'string' ? input.content.trim() : '';

  return { title, content };
}

/**
 * 校验公告输入，返回错误信息
 */
export function validateAnnouncementInput(
  input: AnnouncementInput
): string | null {
  if (!input.title) {
    return '公告标题不能为空';
  }

  if (input.title.length > MAX_TITLE_LENGTH) {
    return `公告标题不能超过 ${MAX_TITLE_LENGTH} 个字符`;
  }

  if (!input.content) {
    return '公告内容不能为空';
  }

  if (input.content.length > MAX_CONTENT_LENGTH) {
    return `公告内容不能超过 ${MAX_CONTENT_LENGTH} 个字符`;
  }

  return null;
}
