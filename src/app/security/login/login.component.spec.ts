import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { APP_BASE_HREF, LocationStrategy, PathLocationStrategy } from '@angular/common';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../testing/test-helpers';

import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  function setup(baseHref: string) {
    TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: [
        ...TEST_PROVIDERS,
        // Como en la app: PathLocationStrategy añade la base (<base href>) a los enlaces
        { provide: LocationStrategy, useClass: PathLocationStrategy },
        { provide: APP_BASE_HREF, useValue: baseHref },
      ],
      schemas: TEST_SCHEMAS,
      declarations: [ LoginComponent ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  const link = (text: string) =>
    Array.from(fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>)
      .find(a => a.textContent?.includes(text))!.getAttribute('href');

  it('should create', waitForAsync(() => {
    setup('/');
    expect(component).toBeTruthy();
  }));

  it('en local, los enlaces de registro y contraseña van a /register y /pass-request', waitForAsync(() => {
    setup('/');
    expect(link('Register here')).toBe('/register');
    expect(link('You forgot your pass?')).toBe('/pass-request');
  }));

  it('en producción (base /exome-web/) llevan el prefijo de la app', waitForAsync(() => {
    setup('/exome-web/');
    expect(link('Register here')).toBe('/exome-web/register');
    expect(link('You forgot your pass?')).toBe('/exome-web/pass-request');
  }));
});
