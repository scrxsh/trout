/**
 * Read a cookie value by name from a raw `Cookie` header or `document.cookie` string.
 */
export function readCookieValue(
  cookieHeader: string | null | undefined,
  cookieName: string,
): string {
  if (!cookieHeader) {
    return '';
  }

  const encodedName = encodeURIComponent(cookieName);
  const targetPrefix = `${encodedName}=`;

  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(targetPrefix)) {
      const rawValue = trimmed.substring(targetPrefix.length);
      try {
        return decodeURIComponent(rawValue);
      } catch {
        return rawValue;
      }
    }
  }

  return '';
}
