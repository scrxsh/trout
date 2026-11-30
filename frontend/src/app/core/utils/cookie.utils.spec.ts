import { readCookieValue } from './cookie.utils';

describe('readCookieValue', () => {
  it('returns empty string for null, undefined, or missing cookie', () => {
    expect(readCookieValue(null, 'jwt_token')).toBe('');
    expect(readCookieValue(undefined, 'jwt_token')).toBe('');
    expect(readCookieValue('theme=dark; other=1', 'jwt_token')).toBe('');
  });

  it('extracts cookie values containing equals padding and decodes URI encoding', () => {
    const header = 'health-theme=dark; jwt_token=abc.def.ghi%3D%3D; extra=1';
    expect(readCookieValue(header, 'health-theme')).toBe('dark');
    expect(readCookieValue(header, 'jwt_token')).toBe('abc.def.ghi==');
  });
});
