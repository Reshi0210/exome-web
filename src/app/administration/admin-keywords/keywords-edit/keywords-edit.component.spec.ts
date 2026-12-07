import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TEST_IMPORTS, TEST_PROVIDERS, TEST_SCHEMAS } from '../../../../testing/test-helpers';

import { KeywordsEditComponent } from './keywords-edit.component';

describe('KeywordsEditComponent', () => {
  let component: KeywordsEditComponent;
  let fixture: ComponentFixture<KeywordsEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: TEST_IMPORTS,
      providers: TEST_PROVIDERS,
      schemas: TEST_SCHEMAS,
      declarations: [ KeywordsEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KeywordsEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
