import { NO_ERRORS_SCHEMA, Provider, SchemaMetadata } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DatePipe } from '@angular/common';
import { NgbActiveModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { JwtHelperService } from '@auth0/angular-jwt';
import { NotifierService } from 'angular-notifier';

/**
 * Configuración común para los specs "should create".
 * Su objetivo es detectar roturas en cada salto de versión de Angular,
 * no probar el comportamiento: por eso se ignoran los elementos
 * desconocidos de las plantillas (NO_ERRORS_SCHEMA) y las llamadas HTTP
 * van a HttpClientTestingModule.
 */

/** Sustituto de NotifierService (angular-notifier se quita en F1.3). */
export const notifierServiceStub: Partial<NotifierService> = {
  show: () => {},
  notify: () => {},
  hide: () => {},
  hideAll: () => {},
  hideNewest: () => {},
  hideOldest: () => {},
};

export const TEST_IMPORTS = [
  HttpClientTestingModule,
  RouterTestingModule,
  FormsModule,
  ReactiveFormsModule,
  // Las plantillas usan referencias como #t="ngbTooltip"
  NgbModule,
];

export const TEST_PROVIDERS: Provider[] = [
  NgbActiveModal,
  DatePipe, // CommonsModule lo provee en la app
  { provide: NotifierService, useValue: notifierServiceStub },
  // @auth0/angular-jwt se quita en F1.4
  { provide: JwtHelperService, useValue: new JwtHelperService() },
];

export const TEST_SCHEMAS: SchemaMetadata[] = [NO_ERRORS_SCHEMA];
