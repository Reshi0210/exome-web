/* "Barrel" of Http Interceptors */
import { HTTP_INTERCEPTORS } from '@angular/common/http';

import { AuthorizationInterceptorService } from './authorization/authorization-interceptor.service';
import { ErrorMessageInterceptor } from './errors/error-message.interceptor';

/**
 * Http interceptor providers in outside-in order.
 * ErrorMessageInterceptor va dentro: AuthorizationInterceptorService ya recibe el error con el texto legible.
 */
export const httpInterceptorProviders = [
    { provide: HTTP_INTERCEPTORS, useClass: AuthorizationInterceptorService, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorMessageInterceptor, multi: true },
];
