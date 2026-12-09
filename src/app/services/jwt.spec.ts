import { decodeJwt } from './jwt';

/** Construye un JWT sin firma válida con el payload dado (base64url, UTF-8). */
function makeToken(payload: object): string {
  const b64url = (s: string) => {
    const bytes = new TextEncoder().encode(s);
    const binary = Array.from(bytes, b => String.fromCharCode(b)).join('');
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  return `${b64url('{"alg":"HS256","typ":"JWT"}')}.${b64url(JSON.stringify(payload))}.firma`;
}

describe('decodeJwt', () => {

  it('devuelve el payload del token del login', () => {
    const payload = { subject: 'admin@prueba.local', sub: 'admin@prueba.local', roles: ['ROLE_ADMIN', 'ROLE_USER'], exp: 1765400000 };
    expect(decodeJwt(makeToken(payload))).toEqual(payload);
  });

  it('respeta tildes y eñes', () => {
    expect(decodeJwt(makeToken({ name: 'Peña Ñúñez' })).name).toBe('Peña Ñúñez');
  });

  it('acepta payloads que en base64url llevan - y _', () => {
    const payload = { s: '>>>???~~~' };
    const token = makeToken(payload);
    expect(token.split('.')[1]).toMatch(/[-_]/);
    expect(decodeJwt(token)).toEqual(payload);
  });

  it('devuelve null si no hay token', () => {
    expect(decodeJwt(null)).toBeNull();
    expect(decodeJwt(undefined)).toBeNull();
    expect(decodeJwt('')).toBeNull();
  });

  it('da error si no tiene forma de JWT', () => {
    expect(() => decodeJwt('no-es-un-jwt')).toThrowError(/doesn't appear to be a JWT/);
  });
});
