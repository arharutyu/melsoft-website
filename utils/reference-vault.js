const { scrypt, createDecipheriv } = require('crypto');
const { promisify } = require('util');
const vault = require('./reference-vault-data.json');

const derive = promisify(scrypt);
const production = process.env.NODE_ENV === 'production';
const cookieName = production ? '__Host-melsoft-reference' : 'melsoft-reference';

function readDocuments(token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  try {
    const key = Buffer.from(token, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(vault.iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(vault.tag, 'base64url'));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(vault.ciphertext, 'base64url')),
      decipher.final(),
    ]);
    return JSON.parse(plaintext.toString('utf8'));
  } catch {
    return null;
  }
}

async function unlock(password) {
  if (typeof password !== 'string' || password.length < 16 || password.length > 128) return null;
  const key = await derive(password, Buffer.from(vault.salt, 'base64url'), 32, { N: 65536, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
  const token = key.toString('base64url');
  return readDocuments(token) ? token : null;
}

function sessionCookie(token) {
  return `${cookieName}=${token || ''}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${token ? 28800 : 0}${production ? '; Secure' : ''}`;
}

function privateHeaders(res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0, must-revalidate');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Referrer-Policy', 'same-origin');
}

function referencePath(value) {
  return typeof value === 'string' && /^\/reference\/(?:[a-z0-9-]+\/)*$/.test(value)
    ? value : '/reference/';
}

module.exports = { cookieName, readDocuments, unlock, sessionCookie, privateHeaders, referencePath };

