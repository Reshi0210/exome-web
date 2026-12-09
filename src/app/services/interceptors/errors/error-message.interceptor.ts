import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { from, Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

export const FORBIDDEN_MESSAGE = 'No tienes permiso para realizar esta operación.';
export const CONNECTION_MESSAGE = 'No se puede conectar con el servidor.';

/**
 * Deja en `error.error` un texto legible, venga como venga el error del back
 * (FRONTEND_INTEGRACION.md §3): texto plano, JSON (`message`, `backendMessage` o `error`)
 * o Blob (descargas). 403 → aviso de permisos; sin conexión → aviso de conexión.
 * El resto de la respuesta (status, url...) no cambia. El 401 lo trata AuthorizationInterceptorService.
 */
@Injectable()
export class ErrorMessageInterceptor implements HttpInterceptor {

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((err: unknown) => {
        if (!(err instanceof HttpErrorResponse)) {
          return throwError(() => err);
        }
        return from(readableMessage(err)).pipe(
          switchMap(message => throwError(() => new HttpErrorResponse({
            error: message,
            headers: err.headers,
            status: err.status,
            statusText: err.statusText,
            url: err.url ?? undefined,
          })))
        );
      })
    );
  }
}

export async function readableMessage(err: HttpErrorResponse): Promise<string> {
  if (err.status === 0) {
    return CONNECTION_MESSAGE;
  }
  if (err.status === 403) {
    return FORBIDDEN_MESSAGE;
  }

  let body: any = err.error;
  if (body instanceof Blob) {
    try {
      body = await body.text();
    } catch {
      body = null;
    }
  }
  if (typeof body === 'string') {
    body = parseJsonOrText(body);
  }

  return messageFromBody(body) ?? `Error ${err.status}${err.statusText ? ' ' + err.statusText : ''}`;
}

function parseJsonOrText(text: string): any {
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // no era JSON: se usa como texto
    }
  }
  return trimmed;
}

function messageFromBody(body: any): string | null {
  if (typeof body === 'string') {
    return body || null;
  }
  if (body && typeof body === 'object') {
    const msg = body.message || body.backendMessage || body.error;
    return typeof msg === 'string' && msg ? msg : null;
  }
  return null;
}
