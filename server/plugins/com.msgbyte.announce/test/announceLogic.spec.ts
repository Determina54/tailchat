import {
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  normalizeAnnouncementInput,
  validateAnnouncementInput,
} from '../services/announceLogic';

describe('announceLogic', () => {
  test('normalize trims title and content', () => {
    expect(
      normalizeAnnouncementInput({ title: '  hello ', content: '\n body \n' })
    ).toEqual({ title: 'hello', content: 'body' });
  });

  test('normalize tolerates non string input', () => {
    expect(normalizeAnnouncementInput({ title: 1, content: null })).toEqual({
      title: '',
      content: '',
    });
  });

  test('validate rejects empty fields', () => {
    expect(validateAnnouncementInput({ title: '', content: 'x' })).toBeTruthy();
    expect(validateAnnouncementInput({ title: 'x', content: '' })).toBeTruthy();
  });

  test('validate enforces maximum lengths', () => {
    expect(
      validateAnnouncementInput({
        title: 'a'.repeat(MAX_TITLE_LENGTH + 1),
        content: 'x',
      })
    ).toBeTruthy();
    expect(
      validateAnnouncementInput({
        title: 'x',
        content: 'a'.repeat(MAX_CONTENT_LENGTH + 1),
      })
    ).toBeTruthy();
  });

  test('validate accepts valid input', () => {
    expect(
      validateAnnouncementInput({ title: 'hi', content: '# hello' })
    ).toBeNull();
  });
});
