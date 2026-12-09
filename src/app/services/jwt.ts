/**
 * Lee el payload de un JWT (sin verificar la firma: eso lo hace el back).
 * Sustituye a JwtHelperService.decodeToken de @auth0/angular-jwt con el mismo
 * comportamiento: null si no hay token, error si no tiene forma de JWT.
 */
export function decodeJwt(token: string | null | undefined): any {
  if (!token) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('The inspected token doesn\'t appear to be a JWT.');
  }

  return JSON.parse(base64UrlDecodeUnicode(parts[1]));
}

function base64UrlDecodeUnicode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  switch (base64.length % 4) {
    case 0: break;
    case 2: base64 += '=='; break;
    case 3: base64 += '='; break;
    default: throw new Error('Illegal base64url string!');
  }

  // atob devuelve bytes; se pasan a UTF-8 para no romper tildes y eñes
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
