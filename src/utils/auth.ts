/**
 * Authentication utilities using Web Crypto API for Cloudflare Workers.
 */

const encoder = new TextEncoder();

/**
 * Hash a password using SHA-256 (simple implementation).
 * For production, consider using a proper PBKDF2 if more security is needed.
 */
export async function hashPassword(password: string): Promise<string> {
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Verify a password against a stored hash.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const currentHash = await hashPassword(password);
  return currentHash === hash;
}

/**
 * Simple JWT signing/verification for Cloudflare Workers.
 * Using HMAC-SHA256.
 */

function base64UrlEncode(data: string | Uint8Array): string {
  const bin = typeof data === 'string' ? encoder.encode(data) : data;
  let base64 = btoa(String.fromCharCode(...bin));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(data: string): Uint8Array {
  const base64 = data.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(base64);
  const uint8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    uint8[i] = bin.charCodeAt(i);
  }
  return uint8;
}

export async function signJWT(payload: object, secret: string): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) })); // 24h exp
  
  const tokenData = `${encodedHeader}.${encodedPayload}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(tokenData));
  const encodedSignature = base64UrlEncode(new Uint8Array(signature));
  
  return `${tokenData}.${encodedSignature}`;
}

export async function verifyJWT(token: string, secret: string): Promise<any | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  
  const [header, payload, signature] = parts;
  const tokenData = `${header}.${payload}`;
  
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
  
  const isValid = await crypto.subtle.verify(
    'HMAC',
    key,
    base64UrlDecode(signature).slice(),
    encoder.encode(tokenData)
  );
  
  if (!isValid) return null;
  
  const decodedPayload = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload)));
  if (decodedPayload.exp && Date.now() / 1000 > decodedPayload.exp) {
    return null; // Expired
  }
  
  return decodedPayload;
}
