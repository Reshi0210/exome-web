import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KeywordsEditComponent } from './keywords-edit.component';

describe('KeywordsEditComponent', () => {
  let component: KeywordsEditComponent;
  let fixture: ComponentFixture<KeywordsEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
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
