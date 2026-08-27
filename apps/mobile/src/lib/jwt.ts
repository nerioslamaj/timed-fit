export interface JwtPayload {
  exp?: number;
}

function decodeBase64Url(part: string): string {
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  if (typeof atob === 'function') {
    return atob(padded);
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  if (!token?.trim()) return null;
  try {
    const parts = token.trim().split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(decodeBase64Url(parts[1]!)) as JwtPayload;
  } catch {
    return null;
  }
}

export function isAccessTokenExpired(token: string | null, bufferSeconds = 300): boolean {
  if (!token?.trim()) return true;
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return true;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds + bufferSeconds;
}
