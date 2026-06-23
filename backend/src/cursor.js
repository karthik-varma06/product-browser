const CURSOR_PREFIX = 'c1';

export function encodeCursor(payload) {
  const json = JSON.stringify(payload);
  return Buffer.from(`${CURSOR_PREFIX}:${json}`).toString('base64url');
}

export function decodeCursor(cursor) {
  if (!cursor) return null;

  const raw = Buffer.from(cursor, 'base64url').toString('utf8');
  const colonIndex = raw.indexOf(':');
  if (colonIndex === -1) {
    throw new Error('Invalid cursor');
  }
  const prefix = raw.slice(0, colonIndex);
  const json = raw.slice(colonIndex + 1);

  if (prefix !== CURSOR_PREFIX) {
    throw new Error('Invalid cursor');
  }

  const parsed = JSON.parse(json);

  if (
    !parsed ||
    typeof parsed.snapshot !== 'string' ||
    typeof parsed.updatedAt !== 'string' ||
    typeof parsed.id !== 'number'
  ) {
    throw new Error('Invalid cursor payload');
  }

  return parsed;
}
