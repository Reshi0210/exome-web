import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { WhiteListEditComponent } from './white-list-edit.component';

describe('WhiteListEditComponent', () => {
  let component: WhiteListEditComponent;
  let fixture: ComponentFixture<WhiteListEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ WhiteListEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhiteListEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
