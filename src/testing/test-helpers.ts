import { EnvironmentProviders, NO_ERRORS_SCHEMA, Provider, SchemaMetadata } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DatePipe } from '@angular/common';
import { NgbActiveModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { httpInterceptorProviders } from '../app/services/interceptors/interceptors.barrel';

/**
 * Configuración común de los specs de componentes y servicios.
 * Se ignoran los elementos desconocidos de las plantillas (NO_ERRORS_SCHEMA) y las
 * llamadas HTTP van a HttpTestingController, pasando por los interceptores de la app
 * (cabecera Authorization, 401, errores legibles) como en producción.
 */

export const TEST_IMPORTS = [
  RouterTestingModule,
  FormsModule,
  ReactiveFormsModule,
  // Las plantillas usan referencias como #t="ngbTooltip"
  NgbModule,
];

export const TEST_PROVIDERS: (Provider | EnvironmentProviders)[] = [
  NgbActiveModal,
  DatePipe, // CommonsModule lo provee en la app
  httpInterceptorProviders,
  provideHttpClient(withXhr(), withInterceptorsFromDi()),
  provideHttpClientTesting(),
];

export const TEST_SCHEMAS: SchemaMetadata[] = [NO_ERRORS_SCHEMA];
