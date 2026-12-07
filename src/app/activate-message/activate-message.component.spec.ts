import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../testing/test-helpers';

import { ActivateMessageComponent } from './activate-message.component';

describe('ActivateMessageComponent', () => {
  let component: ActivateMessageComponent;
  let fixture: ComponentFixture<ActivateMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ ActivateMessageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActivateMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
